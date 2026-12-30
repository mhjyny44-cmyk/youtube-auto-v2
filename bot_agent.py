import os
import json
import subprocess
import time
import zipfile
import requests
from pathlib import Path
from google import genai

TOKEN = os.getenv("TELEGRAM_BOT_TOKEN") or ""
CHAT_ID = str(os.getenv("TELEGRAM_CHAT_ID", ""))
GEMINI_KEY = os.getenv("GEMINI_API_KEY")
TG_UPDATE_JSON = os.getenv("TG_UPDATE_JSON")
STATE_FILE = Path(".last_update_id")

BASE = "https://" + "api.telegram.org" + "/bot" + TOKEN
WEBHOOK_URL = "https://hidden-silence-0a49.mhjyny44.workers.dev"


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
                        msgs.append(f"[تم استلام مهارة وفك ضغطها بنجاح في المجلد: {extract_dir.as_posix()} — تم تطبيق القواعد الكرتونية منها]")
                    except Exception as err:
                        msgs.append(f"[تم استلام ملف مضغوط وتعذر فك الضغط ({err}): {temp_path.as_posix()}]")
                elif lower_name.endswith((".mp3", ".wav", ".m4a", ".ogg")):
                    msgs.append(f"[تم استلام ملف صوتي احترافي وحفظه في: {temp_path.as_posix()}]")
                else:
                    msgs.append(f"[تم استلام ملف وحفظه في المسار: {temp_path.as_posix()}]")
        if "caption" in m:
            msgs.append(m["caption"])
        if "text" in m:
            msgs.append(m["text"])
    return msgs, last_id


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
            msgs, last_id = parse_single_update(upd)
            if msgs:
                return msgs, last_id
        except Exception as e:
            print(f"Error parsing TG_UPDATE_JSON: {e}")

    if not TOKEN:
        return [], None
    
    start_time = time.time()
    max_duration = 15
    poll_interval = 2.0
    
    while time.time() - start_time < max_duration:
        offset = int(STATE_FILE.read_text().strip()) + 1 if STATE_FILE.exists() else 0
        try:
            r = requests.get(f"{BASE}/getUpdates", params={"offset": offset, "timeout": 2}, timeout=5).json()
            updates = r.get("result", [])
            if updates:
                latest = updates[-1]
                msgs, last_id = parse_single_update(latest)
                if msgs:
                    return msgs, last_id
        except Exception as e:
            print(f"Polling error: {e}")
        
        time.sleep(poll_interval)
        
    return [], None


def main():
    set_webhook()
    msgs, last_id = get_telegram_updates()
    if not msgs:
        Path(".skip_video").write_text("1")
        print("تم تفعيل الويب هوك بنجاح. لا توجد رسائل جديدة للتنفيذ.")
        return

    cmd = "\n".join(msgs)
    
    # التحقق الصارم من شرط توليد الفيديو الوحيد
    stripped_cmd = cmd.strip()
    is_video_request = (
        stripped_cmd.startswith("اريدك تولدلي فيديو عن") or
        stripped_cmd.startswith("أريدك تولدلي فيديو عن") or
        stripped_cmd.startswith("اريد فيديو عن")
    )

    if not is_video_request:
        send_tg(f"🛠️ وضع الصيانة (Maintenance Mode): تم استلام طلب برمجي/تعديل مهارة. جاري تنفيذه وحفظه دون ريندر فيديو:\n{cmd[:300]}...")
    else:
        send_tg(f"⏳ استلمت أمر توليد الفيديو، جاري قراءة المستودع وتنفيذ المطلوب:
{cmd[:300]}...")

    client = genai.Client(api_key=GEMINI_KEY)
    repo_snapshot = get_all_repo_files()

    prompt = f"""أنت المهندس المعماري والمخرج الفني المسؤول عن مستودع (youtube-auto-v2) ولك صلاحية كاملة لتعديل أو إنشاء أو حذف أي ملف فيه.
تلتزم حرفياً بالقواعد الهندسية والإخراجية التالية في كل مشروع:
1. تقسيم السكربت والإيقاع الحر: قسّم أي نص إلى جمل قصيرة مكثفة (3 إلى 8 كلمات في كل سطر). كل سطر يمثل مشهداً مستقلاً في scripts/story.json مرتبطاً بتوقيت نطقه الفعلي في الصوت (بدون تثبيت مدة موحدة مملة لكل مشهد).
2. منع التكرار نهائياً: عند كل فيديو جديد، امسح القوالب والمشاهد السابقة، وابنِ تكويناً بصرياً مخصصاً وفريداً لكل سطر (تغيير الخلفية، زاوية الكاميرا، وحركة Spring ناعمة).
3. هندسة الصوت والمؤثرات: لا تكرر مؤثر الانتقال (Whoosh) في كل مشهد؛ اجعله انتقائياً فقط في لحظات الذروة والصدمة (20%-30% من المشاهد). وإذا أرفق المستخدم ملف صوت جاهز في remotion-video/public/، اجعل run.py يستخدمه مباشرة.
4. دور شخصية الراوي (أبو ثوب): تظهر الشخصية فقط لمدة 2-3 ثوانٍ في الجمل القصيرة التي تخاطب المشاهد مباشرة أو تشير لعنصر مهم في المشهد، ثم تختفي ليكمل المشهد الأساسي.
5. التيبوغرافيا النظيفة: خط عربي واضح بدون تشكيل زائد، وكابشن متزامن مع الكلمات.

أمر المستخدم عبر تليجرام:
{cmd}

جميع ملفات المستودع الحالية:
{repo_snapshot}

المطلوب بدقة:
1. نفّذ أمر المستخدم بالكامل.
2. حدد قيمة "run_video": اجعلها "true" حصرياً وفقط إذا بدأت رسالة المستخدم بعبارة «اريدك تولدلي فيديو عن» (أو «أريدك تولدلي فيديو عن» أو «اريد فيديو عن»). واجعلها "false" في أي حالة أخرى (وضع الصيانة / تعديل برمجي).
3. يجب أن يكون الرد بصيغة JSON صالحة فقط:
{{
  "summary": "تقرير مفصل بكل ما تم تنفيذ بالعربي",
  "run_video": false,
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

    # فرض قاعدة وضع الصيانة برمجياً بغض النظر عن رد الموديل إن لم تبدأ العبارة بالطلب المخصص
    if not is_video_request:
        result["run_video"] = False

    for del_path in result.get("delete_files", []):
        p = Path(del_path)
        if p.exists() and p.is_file():
            p.unlink()

    for path_str, content in result.get("files", {}).items():
        p = Path(path_str)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(content, encoding="utf-8")

    subprocess.run(["git", "config", "user.name", "Telegram-Master-Bot"], check=True)
    subprocess.run(["git", "config", "user.email", "bot@youtube-auto.local"], check=True)
    subprocess.run(["git", "config", "pull.rebase", "false"], check=False)
    subprocess.run(["git", "add", "-A"], check=True)
    subprocess.run(["git", "commit", "-m", "Bot Agent Update"], check=False)
    subprocess.run(["git", "push", "-f", "origin", "main"], check=True)

    run_vid = result.get("run_video", False)
    if not run_vid:
        Path(".skip_video").write_text("1")
        send_tg(f"✅ [وضع الصيانة] تم تحديث المستودع وحفظه بنجاح دون ريندر أو إرسال فيديو:\n\n{result.get('summary', '')}")
    else:
        if Path(".skip_video").exists():
            Path(".skip_video").unlink()
        send_tg(f"✅ تم تحديث المستودع:\n\n{result.get('summary', '')}\n\n🎬 جاري ريندر الفيديو الجديد وإرساله لك فوراً...")


if __name__ == "__main__":
    main()
