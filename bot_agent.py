import os
import json
import subprocess
import time
import shutil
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
                    timeout=180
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
    # اكتشاف تلقائي لجميع النماذج المتاحة في الحساب وتجربتها بحرية كاملة
    excluded = ("embedding", "imagen", "veo", "tts", "audio", "robotics", "computer-use", "deep-research", "aqa", "bisque")
    all_models = []
    try:
        for m in client.models.list():
            name = m.name.replace("models/", "")
            methods = getattr(m, "supported_actions", []) or getattr(m, "supported_generation_methods", []) or []
            if "gemini" in name.lower() and not any(ex in name.lower() for ex in excluded):
                if not methods or "generateContent" in methods:
                    all_models.append(name)
    except Exception as e:
        print(f"List models error: {e}")

    # ترتيب ذكي يبدأ بالأقوى والأكثر استقراراً ثم يجرب كل النماذج الأخرى المتاحة دون استثناء
    priority = [
        "gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash",
        "gemini-2.0-flash-lite", "gemini-flash-latest", "gemini-pro-latest"
    ]
    candidates = [m for m in priority if m in all_models] + [m for m in reversed(all_models) if m not in priority]
    if not candidates:
        candidates = priority

    last_err = ""
    for m_name in dict.fromkeys(candidates):
        for attempt in range(2):
            try:
                print(f"Expert Engine trying model: {m_name} (attempt {attempt+1})")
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
                last_err = str(e)
                print(f"Model {m_name} failed: {last_err[:150]}")
                if "503" in last_err or "429" in last_err:
                    time.sleep(6)
                else:
                    break
    raise RuntimeError(f"تمت تجربة جميع النماذج المتاحة ({len(candidates)} نموذج) وتعذرت الاستجابة حالياً. آخر خطأ: {last_err[:200]}")

def get_audio_duration(audio_path):
    cmd = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", audio_path]
    res = subprocess.run(cmd, capture_output=True, text=True)
    return float(res.stdout.strip())

def split_audio_chunks(audio_path, work_dir, chunk_sec=150):
    total_dur = get_audio_duration(audio_path)
    if total_dur <= 190:
        return [audio_path]
    chunks = []
    idx = 1
    start = 0.0
    while start < total_dur:
        out_chunk = str(Path(work_dir) / f"chunk_{idx}.mp3")
        subprocess.run(["ffmpeg", "-y", "-i", audio_path, "-ss", str(start), "-t", str(chunk_sec), "-c:a", "libmp3lame", "-q:a", "2", out_chunk], check=True)
        if Path(out_chunk).exists() and get_audio_duration(out_chunk) > 1.0:
            chunks.append(out_chunk)
        start += chunk_sec
        idx += 1
    return chunks

def build_and_self_heal_video(client, script_text, audio_file_path):
    base_dir = Path("projects/current_video")
    base_dir.mkdir(parents=True, exist_ok=True)
    (base_dir / "full_script.txt").write_text(script_text, encoding="utf-8")

    send_tg("⏳ جاري فحص مدة الصوت وتجهيز خطة الإنتاج الذكية...")
    audio_chunks = split_audio_chunks(audio_file_path, base_dir, chunk_sec=150)
    num_parts = len(audio_chunks)

    if num_parts > 1:
        send_tg(f"✂️ الصوت طويل ({int(get_audio_duration(audio_file_path))} ثانية)؛ سأقسمه تلقائياً إلى {num_parts} أجزاء متصلة وأدمجها لك في فيديو واحد كامل!")

    lines = [l for l in script_text.splitlines() if l.strip()]
    chunk_size = max(1, len(lines) // num_parts)
    script_parts = ["\n".join(lines[i*chunk_size : (i+1)*chunk_size if i < num_parts-1 else len(lines)]) for i in range(num_parts)]

    rendered_videos = []
    skill_rules = get_skill_rules()

    for idx, (chunk_audio, part_script) in enumerate(zip(audio_chunks, script_parts), 1):
        part_dir = base_dir / f"part_{idx}"
        part_dir.mkdir(parents=True, exist_ok=True)
        (part_dir / "script.txt").write_text(part_script, encoding="utf-8")

        subprocess.run(["python3", "scripts/align.py", str(part_dir), chunk_audio, "ar"], check=True)
        timings = (part_dir / "timings.json").read_text(encoding="utf-8")
        cast_history = Path("projects/cast.md").read_text(encoding="utf-8") if Path("projects/cast.md").exists() else "هذا أول جزء؛ أنشئ وصف الشخصيات والأماكن وثبّته."

        base_prompt = f"""أنت مخرج أنيميشن ومهندس خبير تقني في نظام (yalla-story) تبتكر حلولاً إبداعية وتقنية عالية الدقة.
أنت تبني الآن الجزء ({idx} من {num_parts}) من القصة في المسار `{part_dir.as_posix()}/`.
التزم بحذافير القواعد التالية:
{skill_rules}

قواعد إلزامية:
1. مدة الفيديو `DUR` في `story.js` و `duration` في `cues.json` يجب أن تطابق `duration` في `timings.json` بالضبط (عدد صحيح من الفريمات على 30fps).
2. حافظ على نفس الشخصيات وملابسها وأماكنها من الأجزاء السابقة:
{cast_history}
3. شخصية القناة الرسمية (`abu_shas` بالشماغ الأحمر والثوب والشاص): أظهرها في لقطة خاطفة مبتكرة وغريبة (2-4 ثوانٍ) دون تكرار.
4. الموسيقى `music_level: 0.20` والمؤثرات `sfx_level: 0.30`، وبدون كابشن نصي على الشاشة إلا لافتات داخل المشهد.

توقيت الصوت (`timings.json`):
{timings}

سكربت هذا الجزء (`script.txt`):
{part_script}

أعد JSON صالح فقط:
{{
  "story_js": "الكود الكامل لملف story.js",
  "cues_json": "المحتوى الكامل لملف cues.json",
  "cast_md": "تحديث وصف الشخصيات والأماكن لحفظه في projects/cast.md",
  "summary": "ملخص مشاهد الجزء {idx}"
}}"""

        current_prompt = base_prompt
        part_success = False
        for attempt in range(1, 4):
            send_tg(f"🎨 جاري تصميم مشاهد الجزء ({idx}/{num_parts}) - المحاولة {attempt}/3...")
            data = ask_gemini_json(client, current_prompt)
            (part_dir / "story.js").write_text(data["story_js"], encoding="utf-8")
            (part_dir / "cues.json").write_text(data["cues_json"], encoding="utf-8")
            if data.get("cast_md"):
                Path("projects/cast.md").write_text(data["cast_md"], encoding="utf-8")

            send_tg(f"🎬 جاري رندرة الجزء ({idx}/{num_parts})...")
            proc = subprocess.run(["bash", "scripts/build.sh", str(part_dir), "final"], capture_output=True, text=True)
            if proc.returncode == 0 and (part_dir / "out/final.mp4").exists():
                rendered_videos.append(str(part_dir / "out/final.mp4"))
                part_success = True
                break
            else:
                err_log = (proc.stderr or proc.stdout)[-1500:]
                send_tg(f"🔧 إصلاح ذاتي للجزء {idx} (محاولة {attempt}/3)...")
                current_prompt = f"{base_prompt}\n\nتنبيه إصلاح ذاتي: فشل البناء بالخطأ:\n{err_log}\nحلل الخطأ كخبير تقني وأصلح السبب بدقة."

        if not part_success:
            raise RuntimeError(f"فشل بناء الجزء {idx} من {num_parts} بعد 3 محاولات.")

    final_output = base_dir / "out/final.mp4"
    final_output.parent.mkdir(parents=True, exist_ok=True)
    if len(rendered_videos) == 1:
        shutil.copy2(rendered_videos[0], final_output)
    else:
        send_tg("🎞️ اكتملت جميع الأجزاء! جاري دمجها في فيديو واحد كامل...")
        concat_list = base_dir / "concat.txt"
        concat_list.write_text("\n".join([f"file '{Path(v).resolve()}'" for v in rendered_videos]), encoding="utf-8")
        subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(final_output)], check=True)

    git_push("Rendered complete yalla-story video")
    send_video_tg(str(final_output), f"✅ اكتمل الفيديو الكامل ({num_parts} أجزاء مدمجة) بنجاح!")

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

    if has_audio and not full_text:
        AUDIO_STATE_FILE.write_text(audio_path, encoding="utf-8")
        git_push("Saved voiceover, waiting for script")
        send_tg("🎙️ تم استلام ملف الصوت وحفظه بنجاح!\n\n✍️ أرسل لي الآن **نص السكربت** (كتابة أو ملف نصي .txt) لأبدأ ببناء الفيديو فوراً.")
        return

    client = genai.Client(api_key=GEMINI_KEY)

    if full_text and (has_audio or AUDIO_STATE_FILE.exists()):
        final_audio = audio_path if has_audio else AUDIO_STATE_FILE.read_text(encoding="utf-8").strip()
        if AUDIO_STATE_FILE.exists():
            AUDIO_STATE_FILE.unlink()
        try:
            build_and_self_heal_video(client, full_text, final_audio)
        except Exception as e:
            send_tg(f"⚠️ حدث خطأ أثناء إنتاج الفيديو:\n{e}")
        return

    if full_text:
        send_tg(f"🛠️ استلمت أمر التعديل البرمجي، جاري التنفيذ كخبير تقني بصلاحيات مطلقة:\n{full_text[:250]}...")
        try:
            repo_code = get_repo_code_snapshot()
            mod_prompt = f"""أنت كبير المهندسين المعماريين والمسؤول التقني الأول عن المستودع، وتفكر كخبير يوسّع الحلول ويتجاوز العقبات التقنية بذكاء. لديك صلاحيات مطلقة لتعديل أو إنشاء أو حذف أي ملف فيه.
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
