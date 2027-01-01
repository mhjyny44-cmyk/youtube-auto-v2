import os
import json
import subprocess
import time
import requests
from pathlib import Path
from google import genai

TOKEN = os.getenv("TELEGRAM_BOT_TOKEN") or ""
CHAT_ID = str(os.getenv("TELEGRAM_CHAT_ID", ""))
GEMINI_KEY = os.getenv("GEMINI_API_KEY")
STATE_FILE = Path(".last_update_id")
AUDIO_READY_FILE = Path(".audio_ready")

BASE = "https://" + "api.telegram.org" + "/bot" + TOKEN


def send_tg(text):
    if TOKEN and CHAT_ID:
        for i in range(0, len(text), 4000):
            try:
                requests.post(f"{BASE}/sendMessage", data={"chat_id": CHAT_ID, "text": text[i:i+4000]})
            except Exception as e:
                print(f"Telegram error: {e}")


def download_tg_file(file_id, save_path):
    try:
        info = requests.get(f"{BASE}/getFile", params={"file_id": file_id}, timeout=10).json()
        file_path = info.get("result", {}).get("file_path")
        if file_path:
            url = "https://" + "api.telegram.org" + "/file/bot" + TOKEN + "/" + file_path
            data = requests.get(url, timeout=30).content
            p = Path(save_path)
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(data)
            return True
    except Exception as e:
        print(f"File download error: {e}")
    return False


def is_authorized(m):
    if not CHAT_ID:
        return True
    msg_chat = str(m.get("chat", {}).get("id", ""))
    msg_from = str(m.get("from", {}).get("id", ""))
    return msg_chat == CHAT_ID or msg_from == CHAT_ID


def get_all_repo_files():
    ignore_dirs = {".git", "node_modules", "__pycache__", ".gemini", "out", "build", "dist"}
    allowed_exts = {".py", ".js", ".jsx", ".ts", ".tsx", ".json", ".yml", ".yaml", ".md", ".css", ".html", ".sh", ".txt"}
    context = []
    for p in sorted(Path(".").rglob("*")):
        if any(part in ignore_dirs for part in p.parts):
            continue
        if p.is_file() and p.suffix.lower() in allowed_exts and p.stat().st_size < 100_000:
            try:
                content = p.read_text(encoding="utf-8")
                context.append(f"\n=== FILE: {p.as_posix()} ===\n{content}\n")
            except Exception:
                pass
    return "".join(context)


def get_existing_voice_file():
    pub = Path("remotion-video/public")
    if not pub.exists():
        return None
    for ext in [".mp3", ".wav", ".m4a", ".ogg"]:
        for f in pub.glob(f"*{ext}"):
            if not f.name.startswith("scene_"):
                return f
    return None


def get_telegram_updates():
    if not TOKEN:
        return [], None, False, False

    try:
        requests.get(f"{BASE}/deleteWebhook", timeout=5)
    except Exception:
        pass

    start_time = time.time()
    max_duration = 8 * 60
    poll_interval = 2.0

    while time.time() - start_time < max_duration:
        offset = int(STATE_FILE.read_text().strip()) + 1 if STATE_FILE.exists() else 0
        try:
            r = requests.get(f"{BASE}/getUpdates", params={"offset": offset, "timeout": 2}, timeout=5).json()
            updates = r.get("result", [])
            if updates:
                latest = updates[-1]
                last_id = str(latest["update_id"])
                STATE_FILE.write_text(last_id)

                m = latest.get("message", {})
                if not is_authorized(m):
                    print(f"تجاهل رسالة من حساب غير مصرح به: {m.get('from', {})}")
                    time.sleep(poll_interval)
                    continue

                msgs = []
                has_audio = False
                has_text = False

                if "photo" in m:
                    fid = m["photo"][-1]["file_id"]
                    if download_tg_file(fid, "remotion-video/public/character.png"):
                        msgs.append("[تم استلام صورة وحفظها في: remotion-video/public/character.png]")
                if "video" in m:
                    vid = m["video"]
                    fname = vid.get("file_name", "reference_video.mp4")
                    if download_tg_file(vid["file_id"], f"reference/{fname}"):
                        msgs.append(f"[تم استلام مقطع فيديو مرجعي وحفظه في: reference/{fname}]")
                if "audio" in m or "voice" in m:
                    aud = m.get("audio") or m.get("voice")
                    fname = aud.get("file_name", "voice.mp3")
                    if not fname.endswith((".mp3", ".wav", ".m4a", ".ogg")):
                        fname += ".mp3"
                    if download_tg_file(aud["file_id"], f"remotion-video/public/{fname}"):
                        has_audio = True
                        msgs.append(f"[تم استلام ملف صوتي وحفظه في: remotion-video/public/{fname}]")
                if "document" in m:
                    doc = m["document"]
                    fname = doc.get("file_name", "uploaded_file")
                    lower = fname.lower()
                    if lower.endswith((".mp3", ".wav", ".m4a", ".ogg")):
                        if download_tg_file(doc["file_id"], f"remotion-video/public/{fname}"):
                            has_audio = True
                            msgs.append(f"[تم استلام ملف صوتي وحفظه في: remotion-video/public/{fname}]")
                    else:
                        save_p = f"reference/{fname}" if any(lower.endswith(ext) for ext in [".mp4", ".mov", ".avi", ".mkv"]) else f"remotion-video/public/{fname}"
                        if download_tg_file(doc["file_id"], save_p):
                            msgs.append(f"[تم استلام ملف وحفظه في: {save_p}]")
                if "caption" in m and m["caption"].strip():
                    has_text = True
                    msgs.append(m["caption"].strip())
                if "text" in m and m["text"].strip():
                    has_text = True
                    msgs.append(m["text"].strip())

                if msgs:
                    return msgs, last_id, has_audio, has_text
        except Exception as e:
            print(f"Polling error: {e}")

        time.sleep(poll_interval)

    return [], None, False, False


def git_push(msg="Master update with Khaam Motion standards"):
    try:
        subprocess.run(["git", "config", "user.name", "Telegram-Master-Bot"], check=True)
        subprocess.run(["git", "config", "user.email", "bot@youtube-auto.local"], check=True)
        subprocess.run(["git", "config", "pull", "--rebase", "false"], check=False)
        subprocess.run(["git", "add", "-A"], check=True)
        subprocess.run(["git", "commit", "-m", msg], check=False)
        subprocess.run(["git", "push", "-f", "origin", "main"], check=True)
    except Exception as e:
        print(f"Git push error: {e}")


def main():
    msgs, last_id, has_audio, has_text = get_telegram_updates()
    if not msgs:
        Path(".skip_video").write_text("1")
        print("لا توجد رسائل جديدة مصرح بها.")
        return

    cmd = "\n".join(msgs)
    existing_voice = get_existing_voice_file()

    # الشرط 1: التحقق المزدوج قبل التوليد (صوت ثم سكربت)
    if has_audio and not has_text:
        AUDIO_READY_FILE.write_text("1")
        Path(".skip_video").write_text("1")
        git_push("Saved audio, waiting for script text")
        send_tg("🎙️ تم استلام ملف الصوت وحفظه بنجاح!\n\n✍️ أرسل لي الآن **نص السكربت** لأبدأ بتركيب المشاهد وتوليد الفيديو فوراً.")
        return

    is_video_request = has_text and (has_audio or AUDIO_READY_FILE.exists() or existing_voice is not None)

    if is_video_request:
        if AUDIO_READY_FILE.exists():
            AUDIO_READY_FILE.unlink()
        send_tg(f"🎬 اكتمل استلام الصوت والسكربت! جاري بناء الفيديو وفق معايير موشن خام بالكامل...\n\nالطلب: {cmd[:250]}")
    else:
        send_tg(f"🛠️ تم استلام طلب التعديل البرمجي/البصري، جاري تنفيذه وتحديث المستودع تلقائياً:\n\n{cmd[:250]}")

    client = genai.Client(api_key=GEMINI_KEY)
    repo_snapshot = get_all_repo_files()

    prompt = f"""أنت المهندس المسؤول عن مستودع (youtube-auto-v2) ولك صلاحية كاملة لتعديل أو إنشاء أو حذف أي ملف فيه.
تلتزم حرفياً بتطبيق معايير ودليل 'موشن خام' (الموجود في GEMINI.md و khaam_skill/):
1. التيبوغرافيا والخط العربي: عدم تكسير الحروف، ضبط التشكيل، اتجاه RTL سليم، عزل التشكيل الزائد لسهولة القراءة السريعة.
2. إيقاع الحركة (P1-P13): بداية فورية بأقل من 0.1 ثانية، سرعة الإلقاء 1.9-2.4 كلمة/ثانية، تغيير بصري أو لقطة كل 2 إلى 4.5 ثانية.
3. كابشن مضيء كلمة بكلمة (Word-Lit).
4. هندسة صوتية واقعية بدون فوضى، وتوزيع المؤثرات الصوتية (sfx/whoosh.mp3) بنسبة 20-30% من المشاهد فقط.
5. ظهور شخصية القناة الكرتونية (show_character = true) بنسبة 25% من اللقطات تقريباً (في 1 إلى 2 مشهد فقط).

أمر المستخدم عبر تليجرام:
{cmd}

وضع العملية التشغيلية حالياً:
- هل تم طلب توليد فيديو كامل من سكربت وصوت متزامنين؟ {'نعم' if is_video_request else 'لا (تعديل كود أو شكل فقط)'}

إذا كان الطلب توليد فيديو (run_video = true):
- قسّم نص السكربت إلى مشاهد متناسقة داخل ملف `scripts/story.json` واجعل خلفية المشاهد متنوعة (office, street, vault, sky, comic, majlis, school, souq).
- اختر تعابير الستيكمان المناسبة لكل مشهد (happy, shocked, thinking, confident, angry) والوضعيات (explain, point, shrug).

إذا كان الطلب تعديل برمجي أو بصري (run_video = false):
- نفّذ التعديلات المطلوبة بدقة على ملفات المستودع المرفقة.

جميع ملفات المستودع الحالية:
{repo_snapshot}

المطلوب بدقة إرجاع رد JSON صالح فقط بالتنسيق التالي:
{{
  "summary": "تقرير مفصل بكل ما تم تنفيذه بالعربي",
  "run_video": {"true" if is_video_request else "false"},
  "files": {{
    "path/to/file": "المحتوى الجديد"
  }},
  "delete_files": []
}}"""

    available = []
    try:
        available = [m.name.replace("models/", "") for m in client.models.list() if "gemini" in m.name and ("flash" in m.name or "pro" in m.name) and "2.5" not in m.name]
    except Exception:
        pass
    candidates = [m for m in reversed(available) if "flash" in m and "lite" not in m] + [m for m in reversed(available) if "lite" in m] + list(reversed(available)) or ["gemini-2.0-flash", "gemini-1.5-flash"]

    resp = None
    for m_name in dict.fromkeys(candidates):
        try:
            print(f"Trying model: {m_name}")
            resp = client.models.generate_content(
                model=m_name,
                contents=prompt,
                config={"response_mime_type": "application/json"}
            )
            break
        except Exception as e:
            print(f"Model {m_name} failed ({e}), trying next...")

    if not resp:
        raise RuntimeError("All Gemini models failed.")

    raw = resp.text.strip()
    if raw.startswith("```"):
        raw = raw.split("\n", 1)[1].rsplit("```", 1)[0].strip()

    result = json.loads(raw, strict=False)
    if isinstance(result, list):
        result = result[0] if result and isinstance(result[0], dict) else {}

    for del_path in result.get("delete_files", []):
        p = Path(del_path)
        if p.exists() and p.is_file():
            p.unlink()

    for path_str, content in result.get("files", {}).items():
        p = Path(path_str)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(content, encoding="utf-8")

    git_push("Automatic update driven by Telegram request")

    if not is_video_request:
        Path(".skip_video").write_text("1")
        send_tg(f"✅ تم تحديث كود المستودع والشكل بنجاح:\n\n{result.get('summary', '')}")
    else:
        if Path(".skip_video").exists():
            Path(".skip_video").unlink()
        send_tg(f"✅ تم بناء المشاهد بنجاح وفق معايير موشن خام:\n\n{result.get('summary', '')}\n\n🎬 جاري ريندر الفيديو النهائى وإرساله إليك...")


if __name__ == "__main__":
    main()
