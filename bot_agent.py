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
            requests.post(f"{BASE}/sendMessage", data={"chat_id": CHAT_ID, "text": text[i:i+4000]})


def download_tg_file(file_id, save_path):
    info = requests.get(f"{BASE}/getFile", params={"file_id": file_id}).json()
    file_path = info.get("result", {}).get("file_path")
    if file_path:
        url = "https://" + "api.telegram.org" + "/file/bot" + TOKEN + "/" + file_path
        data = requests.get(url).content
        Path(save_path).parent.mkdir(parents=True, exist_ok=True)
        Path(save_path).write_bytes(data)
        return True
    return False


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


def get_telegram_updates():
    if not TOKEN:
        return [], None, False, False

    try:
        requests.get(f"{BASE}/deleteWebhook", timeout=5)
    except Exception:
        pass

    start_time = time.time()
    max_duration = 9 * 60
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

                msgs = []
                has_audio = False
                has_text = False
                m = latest.get("message", {})
                if str(m.get("chat", {}).get("id")) == CHAT_ID:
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
                        fname = aud.get("file_name", "custom_voice.mp3")
                        if download_tg_file(aud["file_id"], f"remotion-video/public/{fname}"):
                            has_audio = True
                            msgs.append(f"[تم استلام ملف صوتي احترافي وحفظه في: remotion-video/public/{fname}]")
                    if "document" in m:
                        doc = m["document"]
                        fname = doc.get("file_name", "uploaded_file")
                        lower = fname.lower()
                        if lower.endswith((".mp3", ".wav", ".m4a", ".ogg")):
                            if download_tg_file(doc["file_id"], f"remotion-video/public/{fname}"):
                                has_audio = True
                                msgs.append(f"[تم استلام ملف صوتي احترافي وحفظه في: remotion-video/public/{fname}]")
                        else:
                            save_p = f"reference/{fname}" if any(lower.endswith(ext) for ext in [".mp4", ".mov", ".avi", ".mkv"]) else f"remotion-video/public/{fname}"
                            if download_tg_file(doc["file_id"], save_p):
                                msgs.append(f"[تم استلام ملف وحفظه في المسار: {save_p}]")
                    if "caption" in m and m["caption"].strip():
                        has_text = True
                        msgs.append(m["caption"])
                    if "text" in m and m["text"].strip():
                        has_text = True
                        msgs.append(m["text"])
                if msgs:
                    return msgs, last_id, has_audio, has_text
        except Exception as e:
            print(f"Polling error: {e}")

        time.sleep(poll_interval)

    return [], None, False, False
def git_push(msg="Master update with Khaam Motion standards"):
    subprocess.run(["git", "config", "user.name", "Telegram-Master-Bot"], check=True)
    subprocess.run(["git", "config", "user.email", "bot@youtube-auto.local"], check=True)
    subprocess.run(["git", "config", "pull.rebase", "false"], check=False)
    subprocess.run(["git", "add", "-A"], check=True)
    subprocess.run(["git", "commit", "-m", msg], check=False)
    subprocess.run(["git", "push", "-f", "origin", "main"], check=True)


def main():
    msgs, last_id, has_audio, has_text = get_telegram_updates()
    if not msgs:
        Path(".skip_video").write_text("1")
        print("لا توجد رسائل جديدة خلال فترة الانتظار.")
        return

    cmd = "\n".join(msgs)

    if has_audio and not has_text:
        AUDIO_READY_FILE.write_text("1")
        Path(".skip_video").write_text("1")
        git_push("Saved audio, waiting for script")
        send_tg("🎙️ تم استلام ملف الصوت وحفظه!\n\n✍️ أرسل لي الآن **نص السكربت** لأبدأ ببناء المشاهد وتوليد الفيديو فوراً.")
        return

    is_video_request = has_text and (has_audio or AUDIO_READY_FILE.exists())

    if is_video_request:
        if AUDIO_READY_FILE.exists():
            AUDIO_READY_FILE.unlink()
        send_tg(f"🎬 اكتمل الصوت والسكربت! جاري قراءة المستودع وتنفيذ معايير موشن خام بالكامل:\n{cmd[:300]}...")
    else:
        send_tg(f"🛠️ استلمت أمر التعديل البرمجي، جاري التنفيذ دون توليد فيديو:\n{cmd[:300]}...")

    client = genai.Client(api_key=GEMINI_KEY)
    repo_snapshot = get_all_repo_files()

    prompt = f"""أنت المهندس المسؤول عن مستودع (youtube-auto-v2) ولك صلاحية كاملة لتعديل أو إنشاء أو حذف أي ملف فيه.
تلتزم حرفياً بتطبيق معايير ودليل 'موشن خام' (الموجود في khaam_skill/ و GEMINI.md):
1. التيبوغرافيا والخط العربي: عدم تكسير الحروف، ضبط التشكيل، اتجاه RTL سليم.
2. إيقاع الحركة (P1-P13): بداية فورية بأقل من 0.1 ثانية، سرعة 1.9-2.4 كلمة/ثانية، تغيير بصري كل 2 إلى 4.5 ثانية.
3. كابشن مضيء كلمة بكلمة (Word-Lit).
4. هندسة صوتية واقعية بدون فوضى، واستخدام ملف الصوت المرفق في remotion-video/public/ مباشرة.
5. ظهور شخصية القناة بالشاص بنسبة 25% من اللقطات.

أمر المستخدم عبر تليجرام:
{cmd}

جميع ملفات المستودع الحالية:
{repo_snapshot}

المطلوب بدقة:
1. نفّذ أمر المستخدم بالكامل.
2. قيمة "run_video" هي: {"true" if is_video_request else "false"}.
3. يجب أن يكون الرد بصيغة JSON صالحة فقط:
{{
  "summary": "تقرير مفصل بكل ما تم تنفيذه بالعربي",
  "run_video": {"true" if is_video_request else "false"},
  "files": {{
    "path/to/file": "المحتوى الجديد"
  }},
  "delete_files": []
}}"""

    available = [m.name.replace("models/", "") for m in client.models.list() if "gemini" in m.name and ("flash" in m.name or "pro" in m.name) and "2.5" not in m.name]
    candidates = [m for m in reversed(available) if "flash" in m and "lite" not in m] + [m for m in reversed(available) if "lite" in m] + list(reversed(available))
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
        raise RuntimeError("All models failed.")

    raw = resp.text.strip()
    if raw.startswith("```"):
        raw = raw.split("\n", 1)[1].rsplit("```", 1)[0].strip()

    result = json.loads(raw, strict=False)

    if last_id:
        STATE_FILE.write_text(last_id)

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

    git_push("Master update with Khaam Motion standards")

    if not is_video_request:
        Path(".skip_video").write_text("1")
        send_tg(f"✅ تم تحديث المستودع وحفظه بنجاح:\n\n{result.get('summary', '')}")
    else:
        if Path(".skip_video").exists():
            Path(".skip_video").unlink()
        send_tg(f"✅ تم اعتماد معايير موشن خام وتحديث المستودع:\n\n{result.get('summary', '')}\n\n🎬 جاري ريندر فيديو الاختبار وإرساله لك فوراً...")


if __name__ == "__main__":
    main()
