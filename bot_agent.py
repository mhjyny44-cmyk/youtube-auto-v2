import os
import json
import subprocess
import time
import shutil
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
AUDIO_STATE_FILE = Path(".pending_audio_path")
BASE = "https://" + "api.telegram.org" + "/bot" + TOKEN

def send_tg(text):
    if TOKEN and CHAT_ID:
        for i in range(0, len(text), 4000):
            try:
                requests.post(f"{BASE}/sendMessage", data={"chat_id": CHAT_ID, "text": text[i:i+4000]}, timeout=15)
            except Exception as e:
                print(f"Send TG Error: {e}")

def send_video_tg(video_path, caption=""):
    if TOKEN and CHAT_ID and Path(video_path).exists():
        try:
            with open(video_path, "rb") as vf:
                requests.post(
                    f"{BASE}/sendVideo",
                    data={"chat_id": CHAT_ID, "caption": caption[:1000], "supports_streaming": True},
                    files={"video": vf},
                    timeout=120
                )
            return True
        except Exception as e:
            send_tg(f"⚠️ تم توليد الفيديو لكن تعذر رفعه لتليجرام ({e})، يمكنك تحميله من Artifacts في GitHub.")
    return False

def download_tg_file(file_id, save_path):
    try:
        info = requests.get(f"{BASE}/getFile", params={"file_id": file_id}, timeout=15).json()
        file_path = info.get("result", {}).get("file_path")
        if file_path:
            url = "https://" + "api.telegram.org" + "/file/bot" + TOKEN + "/" + file_path
            data = requests.get(url, timeout=60).content
            p = Path(save_path)
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(data)
            return True
    except Exception as e:
        print(f"Download Error: {e}")
    return False

def is_authorized(m):
    if not CHAT_ID:
        return True
    c_id = str(m.get("chat", {}).get("id", ""))
    f_id = str(m.get("from", {}).get("id", ""))
    return c_id == CHAT_ID or f_id == CHAT_ID

def ensure_yalla_story_installed():
    """يتأكد من نقل ملفات yalla-story من uploaded_skills إلى جذر المستودع وتثبيتها"""
    if not Path("engine/render.js").exists():
        for skill_md in Path("uploaded_skills").rglob("SKILL.md"):
            skill_root = skill_md.parent
            for item_name in ["engine", "library", "scripts", "assets", "references", "package.json", "requirements.txt", "SKILL.md"]:
                src = skill_root / item_name
                dst = Path(item_name)
                if src.exists():
                    if src.is_dir():
                        shutil.copytree(src, dst, dirs_exist_ok=True)
                    else:
                        shutil.copy2(src, dst)
            break
    if Path("package.json").exists() and not Path("node_modules/@napi-rs").exists():
        subprocess.run(["bash", "scripts/setup.sh", "light"], check=False)

def get_skill_rules():
    """يقرأ كافة تعليمات وقواعد yalla-story لإلزام جمناي بها حرفياً"""
    rules = []
    for p in [Path("SKILL.md"), Path("references/library.md"), Path("references/pace.md"), Path("references/sound.md"), Path("references/animation.md")]:
        if p.exists():
            rules.append(f"\n--- {p.as_posix()} ---\n{p.read_text(encoding='utf-8')}\n")
    return "".join(rules)

def get_repo_code_snapshot():
    ignore_dirs = {".git", "node_modules", "__pycache__", ".gemini", "out", "build", "dist", "uploaded_skills", "remotion-video"}
    allowed_exts = {".py", ".js", ".json", ".yml", ".yaml", ".md", ".sh", ".txt"}
    context = []
    for p in sorted(Path(".").rglob("*")):
        if any(part in ignore_dirs for part in p.parts):
            continue
        if p.is_file() and p.suffix.lower() in allowed_exts and p.stat().st_size < 60_000:
            try:
                context.append(f"\n=== FILE: {p.as_posix()} ===\n{p.read_text(encoding='utf-8')}\n")
            except Exception:
                pass
    return "".join(context)

def git_push(msg="Autonomous Bot Update"):
    subprocess.run(["git", "config", "user.name", "Telegram-Master-Bot"], check=True)
    subprocess.run(["git", "config", "user.email", "bot@youtube-auto.local"], check=True)
    subprocess.run(["git", "config", "pull.rebase", "false"], check=False)
    subprocess.run(["git", "add", "-A"], check=True)
    subprocess.run(["git", "commit", "-m", msg], check=False)
    subprocess.run(["git", "push", "-f", "origin", "main"], check=True)

def get_latest_telegram_message():
    if TOKEN:
        try:
            requests.get(f"{BASE}/deleteWebhook", timeout=5)
        except Exception:
            pass

    updates = []
    if TG_UPDATE_JSON:
        try:
            updates = [json.loads(TG_UPDATE_JSON)]
        except Exception:
            pass
    elif TOKEN:
        offset = int(STATE_FILE.read_text().strip()) + 1 if STATE_FILE.exists() else 0
        try:
            r = requests.get(f"{BASE}/getUpdates", params={"offset": offset, "timeout": 5}, timeout=10).json()
            updates = r.get("result", [])
        except Exception as e:
            print(f"Polling error: {e}")

    for upd in reversed(updates):
        last_id = str(upd.get("update_id", ""))
        m = upd.get("message", {}) or upd.get("channel_post", {})
        if m and is_authorized(m):
            if last_id:
                STATE_FILE.write_text(last_id)
            return m
    return None
def ask_gemini_json(client, prompt):
    available = [m.name.replace("models/", "") for m in client.models.list() if "gemini" in m.name and ("flash" in m.name or "pro" in m.name) and "2.5" not in m.name]
    candidates = [m for m in reversed(available) if "flash" in m and "lite" not in m] + [m for m in reversed(available) if "lite" in m] + list(reversed(available))
    for m_name in dict.fromkeys(candidates):
        try:
            resp = client.models.generate_content(
                model=m_name,
                contents=prompt,
                config={"response_mime_type": "application/json"}
            )
            raw = resp.text.strip()
            if raw.startswith("```"):
                raw = raw.split("\n", 1).rsplit("```", 1)[0].strip()
            res = json.loads(raw, strict=False)
            return res[0] if isinstance(res, list) and res else res
        except Exception as e:
            print(f"Model {m_name} error: {e}")
    raise RuntimeError("تعذر الاتصال بنماذج جمناي.")

def build_and_self_heal_video(client, script_text, audio_file_path):
    proj_dir = Path("projects/current_video")
    proj_dir.mkdir(parents=True, exist_ok=True)
    (proj_dir / "script.txt").write_text(script_text, encoding="utf-8")

    # 1. محاذاة الصوت وتوليد env.json و timings.json
    send_tg("⏳ جاري تحليل الصوت ومطابقة التوقيت وحركة الشفاه...")
    subprocess.run(["python3", "scripts/align.py", str(proj_dir), audio_file_path, "ar"], check=True)

    timings = (proj_dir / "timings.json").read_text(encoding="utf-8")
    cast_history = Path("projects/cast.md").read_text(encoding="utf-8") if Path("projects/cast.md").exists() else "لا يوجد جزء سابق."
    skill_rules = get_skill_rules()

    base_prompt = f"""أنت مخرج أنيميشن ومبرمج خبير في نظام (yalla-story).
المطلوب منك توليد ملفات الفيديو للمشروع في المسار `projects/current_video/` بناءً على الصوت والسكربت المرفقين، مع الالتزام بحذافير القواعد التالية:

{skill_rules}

قواعد إلزامية لا تقبل التهاون:
1. مدة الفيديو `DUR` في `story.js` و `duration` في `cues.json` يجب أن تطابق `duration` في `timings.json` بالضبط (عدد صحيح من الفريمات على 30fps).
2. ثبت شكل البطل (الشعر، لون البشرة، الملابس) في جميع المشاهد. وإذا كان الطلب استكمالاً لجزء سابق، التزم بقائمة الشخصيات والأماكن المحفوظة هنا:
{cast_history}
3. شخصية القناة الرسمية (`abu_shas` بالشماغ الأحمر والثوب والشاص): يجب أن تظهر مرة واحدة على الأقل في الفيديو كراوٍ/معلّق في لقطة خاطفة (2 إلى 4 ثوانٍ) عند جملة مشوقة أو تخاطب المشاهد، في موقف غريب ومثير للجدل ومبتكر تماماً لم يتكرر من قبل (مثل جلوسه في حوض الشاص يشرب الشاي وسط حدث خطير، أو بجانبه ديناصور صغير أو صندوق غامض).
4. الصوت: الموسيقى `music_level: 0.20` والمؤثرات `sfx_level: 0.30`، وقطع الموسيقى عند نقطة التحول (55-60%) مع مؤثر صدمة، وعدم وضع أي كابشن/ترجمة نصية على الشاشة إلا لافتات داخل المشهد نفسه.
5. حدّث ملف `projects/cast.md` بوصف تفصيلي لشخصيات وأماكن هذا الفيديو لاستخدامها في الأجزاء القادمة.

توقيت الصوت الفعلي (`timings.json`):
{timings}

نص السكربت (`script.txt`):
{script_text}

أعد النتيجة بصيغة JSON صالحة فقط تحتوي على:
{{
  "story_js": "الكود الكامل لملف projects/current_video/story.js",
  "cues_json": "المحتوى الكامل لملف projects/current_video/cues.json",
  "cast_md": "ملخص الشخصيات والأماكن لحفظه في projects/cast.md",
  "summary": "ملخص المشاهد التي تم بناؤها ومشهد ظهور أبو شاص بالعربي"
}}"""

    current_prompt = base_prompt
    for attempt in range(1, 4):
        send_tg(f"🎨 جاري كتابة المشاهد وتصميم الحركة والصوتيات (المحاولة {attempt}/3)...")
        data = ask_gemini_json(client, current_prompt)
        (proj_dir / "story.js").write_text(data["story_js"], encoding="utf-8")
        (proj_dir / "cues.json").write_text(data["cues_json"], encoding="utf-8")
        if data.get("cast_md"):
            Path("projects/cast.md").write_text(data["cast_md"], encoding="utf-8")

        # 2. الرندرة والفحص الذاتي
        send_tg("🎬 جاري رندرة الفيديو ومكساج الصوت وفحص الجودة...")
        proc = subprocess.run(["bash", "scripts/build.sh", str(proj_dir), "final"], capture_output=True, text=True)
        if proc.returncode == 0 and (proj_dir / "out/final.mp4").exists():
            git_push("Rendered new yalla-story video")
            send_video_tg(str(proj_dir / "out/final.mp4"), f"✅ اكتمل الفيديو بنجاح!\n\n{data.get('summary', '')}")
            return
        else:
            err_log = (proc.stderr or proc.stdout)[-1500:]
            send_tg(f"🔧 اكتشفت خطأ أثناء البناء، جاري الإصلاح الذاتي وإعادة المحاولة ({attempt}/3)...")
            current_prompt = f"{base_prompt}\n\nتنبيه إصلاح ذاتي: فشل البناء السابق بالخطأ التالي:\n{err_log}\nأصلح السبب في story.js أو cues.json بدقة وأعد الإرسال."

    raise RuntimeError("تعذر إتمام رندرة الفيديو بعد 3 محاولات إصلاح ذاتي.")

def main():
    ensure_yalla_story_installed()
    m = get_latest_telegram_message()
    if not m:
        print("لا توجد رسائل جديدة.")
        return

    has_audio = False
    audio_path = ""
    text_parts = []

    if "audio" in m or "voice" in m:
        aud = m.get("audio") or m.get("voice")
        ext = Path(aud.get("file_name", "voice.mp3")).suffix or ".mp3"
        dest = f"projects/current_video/input_audio{ext}"
        if download_tg_file(aud["file_id"], dest):
            has_audio = True
            audio_path = dest

    if "document" in m:
        doc = m["document"]
        fname = doc.get("file_name", "file")
        lower = fname.lower()
        if lower.endswith((".mp3", ".wav", ".m4a", ".ogg")):
            dest = f"projects/current_video/input_audio{Path(fname).suffix}"
            if download_tg_file(doc["file_id"], dest):
                has_audio = True
                audio_path = dest
        elif lower.endswith(".txt"):
            dest = "projects/current_video/uploaded_script.txt"
            if download_tg_file(doc["file_id"], dest):
                text_parts.append(Path(dest).read_text(encoding="utf-8"))

    if "caption" in m and m["caption"].strip():
        text_parts.append(m["caption"].strip())
    if "text" in m and m["text"].strip():
        text_parts.append(m["text"].strip())

    full_text = "\n".join(text_parts).strip()

    # الحالة 1: استلام الصوت أولاً -> نحفظه وننتظر السكربت
    if has_audio and not full_text:
        AUDIO_STATE_FILE.write_text(audio_path, encoding="utf-8")
        git_push("Saved voiceover, waiting for script")
        send_tg("🎙️ تم استلام ملف الصوت وحفظه بنجاح!\n\n✍️ أرسل لي الآن **نص السكربت** (كتابة أو ملف نصي .txt) لأبدأ ببناء الفيديو فوراً.")
        return

    client = genai.Client(api_key=GEMINI_KEY)

    # الحالة 2: اكتمال الصوت (المسبق أو المرفق) + السكربت -> بناء الفيديو
    if full_text and (has_audio or AUDIO_STATE_FILE.exists()):
        final_audio = audio_path if has_audio else AUDIO_STATE_FILE.read_text(encoding="utf-8").strip()
        if AUDIO_STATE_FILE.exists():
            AUDIO_STATE_FILE.unlink()
        try:
            build_and_self_heal_video(client, full_text, final_audio)
        except Exception as e:
            send_tg(f"⚠️ حدث خطأ أثناء إنتاج الفيديو:\n{e}")
        return

    # الحالة 3: أمر تعديل برمجي بالكلام العادي -> صلاحيات مطلقة + إصلاح ذاتي
    if full_text:
        send_tg(f"🛠️ استلمت أمر التعديل البرمجي، جاري التنفيذ بصلاحيات مطلقة:\n{full_text[:250]}...")
        try:
            repo_code = get_repo_code_snapshot()
            mod_prompt = f"""أنت المهندس المعماري المسؤول عن المستودع وتمتلك صلاحيات مطلقة لتعديل أو إنشاء أو حذف أي ملف فيه (بما في ذلك bot_agent.py و .github/workflows/auto-video.yml).
أمر المستخدم:
{full_text}

ملفات المستودع الحالية:
{repo_code}

أعد JSON صالح فقط:
{{
  "summary": "تقرير مفصل بالعربي بما تم تعديله",
  "files": {{"path/to/file": "المحتوى الكامل"}},
  "delete_files": []
}}"""
            res = ask_gemini_json(client, mod_prompt)
            for d in res.get("delete_files", []):
                p = Path(d)
                if p.exists() and p.is_file():
                    p.unlink()
            for path_str, content in res.get("files", {}).items():
                if path_str.endswith(".py"):
                    ast.parse(content)
                p = Path(path_str)
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_text(content, encoding="utf-8")

            git_push("Autonomous self-modification")
            send_tg(f"✅ تم التعديل والحفظ بنجاح:\n\n{res.get('summary', '')}")
        except Exception as e:
            send_tg(f"⚠️ تعذر تنفيذ التعديل البرمجي بسبب:\n{e}")

if __name__ == "__main__":
    main()
