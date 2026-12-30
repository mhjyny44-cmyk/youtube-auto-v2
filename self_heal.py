import os
import json
import subprocess
import requests
from pathlib import Path
from google import genai

TOKEN = os.getenv("TELEGRAM_BOT_TOKEN") or ""
CHAT_ID = str(os.getenv("TELEGRAM_CHAT_ID", ""))
GEMINI_KEY = os.getenv("GEMINI_API_KEY")
BASE = "https://" + "api.telegram.org" + "/bot" + TOKEN

def send_tg(text):
    if TOKEN and CHAT_ID:
        for i in range(0, len(text), 4000):
            try:
                requests.post(f"{BASE}/sendMessage", data={"chat_id": CHAT_ID, "text": text[i:i+4000]})
            except Exception as e:
                print(f"Telegram notification error: {e}")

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

def main():
    log_file = Path("pipeline.log")
    if not log_file.exists():
        print("لم يتم العثور على ملف pipeline.log.")
        return

    log_content = log_file.read_text(encoding="utf-8", errors="ignore")[-8000:]
    if not log_content.strip():
        print("ملف pipeline.log فارغ.")
        return

    send_tg("⚠️ تم كشف خطأ أثناء تنفيذ البايبلاين، جاري التحليل والإصلاح الذاتي عبر Gemini...")

    if not GEMINI_KEY:
        send_tg("❌ لم يتم العثور على GEMINI_API_KEY لتنفيذ الإصلاح الذاتي.")
        return

    client = genai.Client(api_key=GEMINI_KEY)
    repo_snapshot = get_all_repo_files()

    prompt = f"""أنت نظام الإصلاح الذاتي لمستودع youtube-auto-v2 الملتزم بمعايير موشن خام.
حدث خطأ أثناء تشغيل البايبلاين، وهذا هو سجل الأخطاء (pipeline.log):
{log_content}

ملفات المستودع الحالية:
{repo_snapshot}

المطلوب:
1. تحليل السجل وتحديد الملف مسبب المشكلة بدقة.
2. إصلاح الخطأ كاملاً.
3. إرجاع الرد بصيغة JSON فقط بالتنسيق التالي:
{{
  "summary": "شرح مفصل للخطأ وكيف تم إصلاحه تلقائياً",
  "files": {{
    "path/to/file": "المحتوى الجديد المصلح"
  }}
}}"""

    candidates = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"]
    try:
        listed = [m.name.replace("models/", "") for m in client.models.list() if "gemini" in m.name and ("flash" in m.name or "pro" in m.name)]
        for item in listed:
            if item not in candidates:
                candidates.append(item)
    except Exception as err:
        print(f"List models error: {err}")

    resp = None
    for m_name in candidates:
        try:
            print(f"Trying model: {m_name}")
            resp = client.models.generate_content(
                model=m_name,
                contents=prompt,
                config={"response_mime_type": "application/json"}
            )
            break
        except Exception as e:
            print(f"Failed model {m_name}: {e}")

    if not resp:
        send_tg("❌ تعذر الاتصال بالذكاء الاصطناعي للإصلاح الذاتي.")
        return

    raw = resp.text.strip()
    if raw.startswith("```"):
        raw = raw.split("\n", 1)[1].rsplit("```", 1)[0].strip()

    result = json.loads(raw, strict=False)
    if isinstance(result, list):
        result = result[0] if result and isinstance(result[0], dict) else {}

    files = result.get("files", {})
    if not files:
        send_tg("⚠️ لم يتم تحديد أي تعديلات للإصلاح الذاتي.")
        return

    for path_str, content in files.items():
        p = Path(path_str)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(content, encoding="utf-8")

    subprocess.run(["git", "config", "user.name", "Self-Heal-Bot"], check=True)
    subprocess.run(["git", "config", "user.email", "selfheal@youtube-auto.local"], check=True)
    subprocess.run(["git", "add", "-A"], check=True)
    subprocess.run(["git", "commit", "-m", "Self-heal automatic fix"], check=False)
    subprocess.run(["git", "push", "-f", "origin", "main"], check=True)

    summary = result.get("summary", "تم إنجاز الإصلاح الذاتي بنجاح.")
    send_tg(f"🛠️ **تم اكتشاف الخطأ وإصلاحه تلقائياً!**\n\n{summary}\n\n🔄 جاري إعطاء فرصة ثانية للتنفيذ...")

if __name__ == "__main__":
    main()
