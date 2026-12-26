"""جلب وتسجيل وتقطيع فيديو حقيقي لقضايا الشرطة (Real Police Bodycam & Dashcam Footage)
من Wikimedia Commons / Internet Archive وتقطيعه إلى 12 مقطعاً متسلسلاً sans-audio"""
import json, os, shutil, subprocess, sys, requests
from pathlib import Path

PUB = Path(__file__).parent / "remotion-video" / "public"
MEDIA_DIR = PUB / "media"

HEADERS = {
    "User-Agent": "TrueCrimeDocBot/1.0 (https://github.com/mhjyny44-cmyk/youtube-auto-v2)"
}

FALLBACK_URLS = [
    "https://archive.org/download/police-bodycam-footage-sample/police_bodycam.mp4",
    "https://archive.org/download/dashcam_police_chase/dashcam.mp4",
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/2/22/Body_Worn_Camera_Footage_of_Police_Officer.webm/Body_Worn_Camera_Footage_of_Police_Officer.webm.720p.vp9.webm"
]

def clean_media_folder():
    print("🧹 تنظيف مجلد المشاهد القديمة...")
    if MEDIA_DIR.exists():
        shutil.rmtree(MEDIA_DIR)
    MEDIA_DIR.mkdir(parents=True, exist_ok=True)

def is_valid_video(file_path):
    if not file_path.exists():
        return False
    size = file_path.stat().st_size
    if size < 1 * 1024 * 1024:  # يتطلب حجماً أكبر من 1 ميجابايت (1MB)
        print(f"⚠️ الملف {file_path.name} أصغر من 1 ميجابايت ({size / 1024:.1f} KB). سيتم تجاهله والبحث عن غيره.")
        return False
    try:
        probe = subprocess.run([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "csv=p=0", str(file_path)
        ], capture_output=True, text=True, check=True)
        duration = float(probe.stdout.strip())
        return duration > 2.0
    except Exception as e:
        print(f"⚠️ فشل التحقق من صحة الفيديو عبر ffprobe: {e}")
        return False

def try_download_url(url, target_path):
    try:
        print(f"⬇️ محاولة تنزيل الفيديو الحقيقي من: {url}")
        r = requests.get(url, headers=HEADERS, stream=True, timeout=60)
        if r.status_code == 200:
            with open(target_path, "wb") as out:
                for chunk in r.iter_content(chunk_size=1024 * 1024):
                    if chunk:
                        out.write(chunk)
            if is_valid_video(target_path):
                print(f"✅ تم تحميل فيديو حقيقي بنجاح بحجم {target_path.stat().st_size / (1024*1024):.2f} MB")
                return True
    except Exception as e:
        print(f"⚠️ فشل التحميل من {url}: {e}")
    if target_path.exists():
        target_path.unlink(missing_ok=True)
    return False

def fetch_from_wikimedia():
    target_path = MEDIA_DIR / "raw_police.mp4"
    print("🔍 البحث في Wikimedia Commons (Category:Videos_by_PoliceActivity)..."
    try:
        api_url = "https://commons.wikimedia.org/w/api.php"
        params = {
            "action": "query",
            "list": "categorymembers",
            "cmtitle": "Category:Videos_by_PoliceActivity",
            "cmtype": "file",
            "cmlimit": "15",
            "format": "json"
        }
        res = requests.get(api_url, params=params, headers=HEADERS, timeout=15).json()
        members = res.get("query", {}).get("categorymembers", [])
        for m in members:
            title = m.get("title", "")
            if not title:
                continue
            info_params = {
                "action": "query",
                "titles": title,
                "prop": "imageinfo",
                "iiprop": "url|mime",
                "format": "json"
            }
            info_res = requests.get(api_url, params=info_params, headers=HEADERS, timeout=15).json()
            pages = info_res.get("query", {}).get("pages", {})
            for page_id, page in pages.items():
                imageinfo = page.get("imageinfo", [])
                if imageinfo:
                    file_url = imageinfo[0].get("url")
                    if file_url and try_download_url(file_url, target_path):
                        return target_path
    except Exception as e:
        print(f"⚠️ تنبيه Wikimedia API: {e}")
    return None

def fetch_from_internet_archive():
    target_path = MEDIA_DIR / "raw_police.mp4"
    print("🔍 البحث في Internet Archive (collection:opensource_movies / Police Body Worn Camera)..."
    queries = [
        "collection:(policebodycam) AND mediatype:(movies)",
        "q=Police Body Worn Camera AND mediatype:(movies)",
        "collection:(opensource_movies) AND (police bodycam OR dashcam) AND mediatype:(movies)"
    ]
    for q in queries:
        try:
            ia_api = f"https://archive.org/advancedsearch.php?q={requests.utils.quote(q)}&fl[]=identifier&sort[]=-downloads&rows=10&page=1&output=json"
            res = requests.get(ia_api, headers=HEADERS, timeout=15).json()
            docs = res.get("response", {}).get("docs", [])
            for doc in docs:
                identifier = doc.get("identifier")
                if not identifier:
                    continue
                files_url = f"https://archive.org/metadata/{identifier}"
                f_res = requests.get(files_url, headers=HEADERS, timeout=15).json()
                for f in f_res.get("files", []):
                    fmt = f.get("format", "")
                    fname = f.get("name", "")
                    if fmt in ["MPEG4", "512Kb MPEG4", "h.264"] or fname.endswith(".mp4") or fname.endswith(".ogv") or fname.endswith(".webm"):
                        dl_url = f"https://archive.org/download/{identifier}/{fname}"
                        if try_download_url(dl_url, target_path):
                            return target_path
        except Exception as e:
            print(f"⚠️ تنبيه Internet Archive API: {e}")
    return None

def fetch_real_police_video():
    raw_video_path = MEDIA_DIR / "raw_police.mp4"
    
    # 1. محاولة Internet Archive API مع الترويسات المطلوبة
    res = fetch_from_internet_archive()
    if res:
        return res
        
    # 2. محاولة Wikimedia Commons API مع الترويسات المطلوبة
    res = fetch_from_wikimedia()
    if res:
        return res

    # 3. محاولة الروابط المباشرة البديلة بحجم > 1MB
    for url in FALLBACK_URLS:
        if try_download_url(url, raw_video_path):
            return raw_video_path

    raise RuntimeError("❌ فشل جلب أي فيديو شرطة حقيقي بحجم أكبر من 1 ميجابايت من جميع المصادر!")

def slice_into_12_clips(raw_video):
    print("✂️ تقطيع الفيديو الأصلي للقضية إلى 12 مقطعاً متسلسلاً (clip_1.mp4 ... clip_12.mp4)..."
    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "csv=p=0", str(raw_video)
    ]).decode().strip()
    
    try:
        total_duration = float(probe)
    except ValueError:
        total_duration = 60.0
        
    clip_len = max(4.0, min(6.0, total_duration / 12.0))
    
    for i in range(12):
        start_time = i * clip_len
        out_clip = MEDIA_DIR / f"clip_{i+1}.mp4"
        subprocess.run([
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{start_time:.2f}",
            "-i", str(raw_video),
            "-t", f"{clip_len:.2f}",
            "-an",  # إزالة الصوت الأصلي تماماً
            "-c:v", "libx264",
            "-preset", "fast",
            "-pix_fmt", "yuv420p",
            str(out_clip)
        ], check=True)
        print(f"  ✅ تم إنشاء المقطع {i+1}/12: clip_{i+1}.mp4 ({clip_len:.1f}ث)")

def update_story_data():
    data_file = PUB / "data.json"
    if not data_file.exists():
        data_file = Path(__file__).parent / "scripts" / "story.json"
    
    data = json.loads(data_file.read_text(encoding="utf-8"))
    scenes = data.get("scenes", [])
    
    for i, sc in enumerate(scenes):
        clip_name = f"media/clip_{i+1}.mp4"
        sc["media"] = clip_name
        sc["medias"] = [clip_name]
        
    (PUB / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print("🎉 تم تحديث بيانات المشاهد بمسارات مقاطع الشرطة الحقيقية بنجاح!")

def main():
    clean_media_folder()
    raw_video = fetch_real_police_video()
    slice_into_12_clips(raw_video)
    update_story_data()

if __name__ == "__main__":
    main()
