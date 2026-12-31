import os
import json
import subprocess
import time
import zipfile
import ast
import requests
from pathlib import Path
from google import genai

TOKEN = os.getenv("TELEGRAM_BOT_TOKEN") or ""
CHAT_ID = str(os.getenv("TELEGRAM_CHAT_ID", ""))
GEMINI_KEY = os.getenv("GEMINI_API_KEY")
TG_UPDATE_JSON = os.getenv("TG_UPDATE_JSON")
STATE_FILE = Path(".last_update_id")
AUDIO_READY_FILE = Path(".audio_ready")

BASE = "https://" + "api.telegram.org" + "/bot" + TOKEN
WEBHOOK_URL = "https://" + "hidden-silence-0a49.mhjyny44" + ".workers.dev"

def set_webhook():
    if TOKEN:
        try:
            r = requests.get(f"{BASE}/setWebhook?url={WEBHOOK_URL}", timeout=10).json()
            print(f"Webhook Status: {r}")
            return r
        except Exception as e:
            print(f"Set Webhook Error: {e}")
    return None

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
        p = Path(save_path)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data)
        return True
    return False

def is_zip_file(path):
    try:
        with open(path, "rb") as f:
            return f.read(4) == b"PK\x03\x04"
    except Exception:
        return False

def parse_single_update(update):
    msgs = []
    has_audio = False
    has_text = False
    last_id = str(update.get("update_id", ""))
    m = update.get("message", {}) or update.get("channel_post", {})

    if not CHAT_ID or str(m.get("chat", {}).get("id")) == CHAT_ID:
        if "photo" in m:
            fid = m["photo"][-1]["file_id"]
            if download_tg_file(fid, "remotion-video/public/character.png"):
                msgs.append("[تم استلام صورة الشخصية وحفظها في: remotion-video/public/character.png]")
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
            lower_name = fname.lower()
            temp_path = Path(f"remotion-video/public/{fname}")
            if download_tg_file(doc["file_id"], temp_path):
                if lower_name.endswith((".skill", ".zip")) or is_zip_file(temp_path):
                    extract_dir = Path("uploaded_skills") / Path(fname).stem
                    extract_dir.mkdir(parents=True, exist_ok=True)
                    try:
                        with zipfile.ZipFile(temp_path, 'r') as zf:
                            zf.extractall(extract_dir)
                        msgs.append(f"[تم استلام مهارة وفك ضغطها بنجاح في المجلد: {extract_dir.as_posix()}]")
                    except Exception as err:
                        msgs.append(f"[تعذر فك الضغط ({err}): {temp_path.as_posix()}]")
                elif lower_name.endswith((".mp3", ".wav", ".m4a", ".ogg")):
                    has_audio = True
                    msgs.append(f"[تم استلام ملف صوتي احترافي وحفظه في: {temp_path.as_posix()}]")
                else:
                    msgs.append(f"[تم استلام ملف وحفظه في المسار: {temp_path.as_posix()}]")
        if "caption" in m and m["caption"].strip():
            has_text = True
            msgs.append(m["caption"])
        if "text" in m and m["text"].strip():
            has_text = True
            msgs.append(m["text"])

    return msgs, last_id, has_audio, has_text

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
    if TG_UPDATE_JSON:
        try:
            upd = json.loads(TG_UPDATE_JSON)
            return parse_single_update(upd)
        except Exception as e:
            print(f"Error parsing TG_UPDATE_JSON: {e}")

    if not TOKEN:
        return [], None, False, False

    offset = int(STATE_FILE.read_text().strip()) + 1 if STATE_FILE.exists() else 0
    try:
        r = requests.get(f"{BASE}/getUpdates", params={"offset": offset, "timeout": 2}, timeout=5).json()
        updates = r.get("result", [])
        if updates:
            return parse_single_update(updates[-1])
    except Exception as e:
        print(f"Polling error: {e}")

    return [], None, False, False


def validate_generated_files(files_dict):
    errors = []
    for path_str, content in files_dict.items():
        if path_str.endswith(".py"):
            try:
                ast.parse(content)
            except SyntaxError as e:
                errors.append(f"خطأ نحوي في ملف بايثون {path_str}: {e}")
        elif path_str.endswith(".json"):
            try:
                json.loads(content)
            except json.JSONDecodeError as e:
                errors.append(f"خطأ في تنسيق JSON بملف {path_str}: {e}")
    return errors


def git_push(msg="Bot Self-Update"):
    subprocess.run(["git", "config", "user.name", "Telegram-Master-Bot"], check=True)
    subprocess.run(["git", "config", "user.email", "bot@youtube-auto.local"], check=True)
    subprocess.run(["git", "config", "pull.rebase", "false"], check=False)
    subprocess.run(["git", "add", "-A"], check=True)
    subprocess.run(["git", "commit", "-m", msg], check=False)
    subprocess.run(["git", "push", "-f", "origin", "main"], check=True)


def ask_gemini_with_self_heal(client, base_prompt):
    available = [m.name.replace("models/", "") for m in client.models.list() if "gemini" in m.name and ("flash" in m.name or "pro" in m.name) and "2.5" not in m.name]
    candidates = [m for m in reversed(available) if "flash" in m and "lite" not in m] + [m for m in reversed(available) if "lite" in m] + list(reversed(available))

    current_prompt = base_prompt
    for attempt in range(3):
        resp = None
        for m_name in dict.fromkeys(candidates):
            try:
                print(f"Attempt {attempt+1} - Trying model: {m_name}")
                resp = client.models.generate_content(
                    model=m_name,
                    contents=current_prompt,
                    config={"response_mime_type": "application/json"}
                )
                break
            except Exception as e:
                print(f"Model {m_name} failed ({e}), trying next...")

        if not resp:
            raise RuntimeError("فشلت جميع نماذج جمناي في الاستجابة.")

        raw = resp.text.strip()
        if raw.startswith("```"):
            raw = raw.split("\n", 1).rsplit("```", 1)[0].strip()

        try:
            result = json.loads(raw, strict=False)
            if isinstance(result, list):
                result = result[0] if result and isinstance(result[0], dict) else {}

            files_dict = result.get("files", {})
            val_errors = validate_generated_files(files_dict)
            if not val_errors:
                return result
            else:
                err_msg = "\n".join(val_errors)
                current_prompt = f"{base_prompt}\n\nتنبيه إصلاح ذاتي: الكود السابق يحتوي على الأخطاء التالية:\n{err_msg}\nأصلحها فوراً وأعد إرسال JSON سليم 100%."
        except Exception as parse_err:
            current_prompt = f"{base_prompt}\n\nتنبيه إصلاح ذاتي: ردك السابق لم يكن JSON صالحاً ({parse_err}). أعد كتابته بصيغة JSON صالحة."

    raise RuntimeError("تعذر إصلاح الكود ذاتياً بعد 3 محاولات.")


def main():
    msgs, last_id, has_audio, has_text = get_telegram_updates()
    set_webhook()

    if not msgs:
        Path(".skip_video").write_text("1")
        print("تم تفعيل الويب هوك بنجاح. لا توجد رسائل جديدة.")
        return

    if last_id:
        STATE_FILE.write_text(last_id)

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
        send_tg(f"🎬 اكتمل الصوت والسكربت! جاري بناء المشاهد وتوليد الفيديو:\n{cmd[:300]}...")
    else:
        send_tg(f"🛠️ جاري تنفيذ التعديل البرمجي بصلاحيات مطلقة:\n{cmd[:300]}...")

    try:
        client = genai.Client(api_key=GEMINI_KEY)
        repo_snapshot = get_all_repo_files()

        prompt = f"""أنت المهندس المعماري والمخرج الفني المسؤول عن مستودع (youtube-auto-v2) وتمتلك صلاحيات مطلقة لتعديل أو إنشاء أو حذف أو إصلاح أي ملف في المستودع.
قواعد العمل الإلزامية:
1. تقسيم السكربت والإيقاع الحر: قسّم النص إلى جمل قصيرة مكثفة (3 إلى 8 كلمات) في scripts/story.json مرتبطة بتوقيت نطقها الفعلي في الصوت.
2. منع التكرار نهائياً: امسح المشاهد السابقة وابنِ تكويناً بصرياً مخصصاً وفريداً لكل سطر.
3. هندسة الصوت: استخدم ملف الصوت المرفق في remotion-video/public/ مباشرة، ولا تكرر مؤثر Whoosh إلا في لحظات الذروة (20%-30%).
4. دور شخصية الراوي (أبو ثوب): تظهر لمدة 2-3 ثوانٍ في الجمل التي تخاطب المشاهد مباشرة ثم تختفي.
5. الإصلاح الذاتي: إذا أرسل المستخدم رسالة خطأ أو طلب إصلاح، افحص جميع الملفات وأصلح العطل جذرياً.

أمر المستخدم عبر تليجرام:
{cmd}

جميع ملفات المستودع الحالية:
{repo_snapshot}

المطلوب بصيغة JSON صالحة فقط:
{{
  "summary": "تقرير مختصر وواضح بالعربي بما تم تنفيذه",
  "run_video": {"true" if is_video_request else "false"},
  "files": {{
    "path/to/file": "المحتوى الكامل للملف"
  }},
  "delete_files": []
}}"""

        result = ask_gemini_with_self_heal(client, prompt)

        for del_path in result.get("delete_files", []):
            p = Path(del_path)
            if p.exists() and p.is_file():
                p.unlink()

        for path_str, content in result.get("files", {}).items():
            p = Path(path_str)
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(content, encoding="utf-8")

        git_push("Bot Autonomous Update")

        if not is_video_request:
            Path(".skip_video").write_text("1")
            send_tg(f"✅ تم التعديل والحفظ بنجاح:\n\n{result.get('summary', '')}")
        else:
            if Path(".skip_video").exists():
                Path(".skip_video").unlink()
            send_tg(f"✅ تم بناء المشاهد:\n\n{result.get('summary', '')}\n\n🎬 جاري ريندر الفيديو وإرساله لك الآن...")

    except Exception as fatal_err:
        Path(".skip_video").write_text("1")
        send_tg(f"⚠️ حدث خطأ أثناء التنفيذ:\n{fatal_err}\n\n💡 يمكنك الرد عليّ بكلمة «أصلح الخطأ» وسأقوم بفحص السجلات وإصلاحه فوراً.")
        raise


if __name__ == "__main__":
    main()
