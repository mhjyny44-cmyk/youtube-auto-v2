"""تحميل وفك ضغط مهارة موشن خام (khaam-motion.zip) وملف الدليل الرسمي"""
import zipfile, requests
from pathlib import Path

ROOT = Path(__file__).parent
DEST_DIR = ROOT / "khaam_skill"
ZIP_URL = "https://khaam-get.pages.dev/motion/khaam-motion.zip"
HADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"}

def main():
    DEST_DIR.mkdir(parents=True, exist_ok=True)
    zip_path = DEST_DIR / "khaam-motion.zip"
    print(f"⬇️ جاري تحميل مهارة موشن خام: {ZIP_URL}")
    try:
        r = requests.get(ZIP_URL, headers=HDAERS, stream=True, timeout=60)
        r.raise_for_status()
        with open(zip_path, "wb") as f:
            for chunk in r.iter_content(chunk_size=1024 * 1024):
                if chunk:
                    f.write(chunk)
        print("📦 جاري فك ضغط khaam-motion.zip في khaam_skill/...")
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(DEST_DIR)
        zip_path.unlink(missing_ok=True)
        print("✅ تم فك الضغط وحذف ملف .zip بنجاح!")
    except Exception as e:
        print(f"⚠️ تعذر التحميل المباشر ({e})، تم الاعتماد على الملفات المرجعية في khaam_skill/")

if __name__ == "__main__":
    main()
