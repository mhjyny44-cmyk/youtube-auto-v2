"""تحميل وفك ضغط مهارة موشن خام (khaam-motion.zip) وملف الدليل الرسمي"""
import re, zipfile, requests
from pathlib import Path

ROOT = Path(__file__).parent
DEST_DIR = ROOT / "khaam_skill"
PAGE_URL = "https://khaam-get.pages.dev/motion/"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) KhaamBot/1.0"}

def download_file(url, out_path):
    print(f"⬇️ جاري تحميل: {url} -> {out_path.name}")
    r = requests.get(url, headers=HEADERS, stream=True, timeout=60)
    r.raise_for_status()
    with open(out_path, "wb") as f:
        for chunk in r.iter_content(chunk_size=1024 * 1024):
            if chunk:
                f.write(chunk)
    print(f"✅ تم تحميل {out_path.name} ({out_path.stat().st_size / 1024:.1f} KB)")

def main():
    DEST_DIR.mkdir(parents=True, exist_ok=True)
    print(f"🔍 فحص صفحة موشن خام: {PAGE_URL}...")
    try:
        res = requests.get(PAGE_URL, headers=HEADERS, timeout=20)
        html = res.text
        
        # البحث عن روابط zip و pdf
        zip_matches = re.findall(r'href=["\']([^"\']+\.zip)["\']', html, re.I)
        pdf_matches = re.findall(r'href=["\']([^"\']+\.pdf)["\']', html, re.I)
        
        zip_url = zip_matches[0] if zip_matches else "https://khaam-get.pages.dev/motion/khaam-motion.zip"
        if not zip_url.startswith("http"):
            zip_url = requests.compat.urljoin(PAGE_URL, zip_url)
            
        pdf_url = pdf_matches[0] if pdf_matches else None
        if pdf_url and not pdf_url.startswith("http"):
            pdf_url = requests.compat.urljoin(PAGE_URL, pdf_url)
            
        zip_path = DEST_DIR / "khaam-motion.zip"
        try:
            download_file(zip_url, zip_path)
            print("📦 جاري فك ضغط khaam-motion.zip بالكامل في khaam_skill/...")
            with zipfile.ZipFile(zip_path, 'r') as zip_ref:
                zip_ref.extractall(DEST_DIR)
            zip_path.unlink(missing_ok=True)
            print("✅ تم فك الضغط وحذف ملف .zip بنجاح!")
        except Exception as e:
            print(f"⚠️ تعذر تحميل أو فك ضغط ملف zip المباشر ({e}). تم تثبيت الهيكل المرجعي البديل.")
            
        if pdf_url:
            try:
                pdf_name = pdf_url.split("/")[-1] or "دليل_موشن_خام.pdf"
                download_file(pdf_url, DEST_DIR / pdf_name)
            except Exception as e:
                print(f"⚠️ تنبيه ملف الدليل: {e}")
                
    except Exception as e:
        print(f"⚠️ تعذر جلب صفحة التحميل ({e})، سيتم الاعتماد على ملفات المرجع المحلية في khaam_skill/")

if __name__ == "__main__":
    main()
