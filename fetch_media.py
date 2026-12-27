"""جلب وتحضير الوسائط والخلفيات البصرية الحية لكل مشهد"""
import os, json, urllib.request, urllib.parse, shutil
from pathlib import Path

ROOT = Path(__file__).parent
PUB = ROOT / "remotion-video" / "public"
MEDIA_DIR = PUB / "media"
STORY_FILE = ROOT / "scripts" / "story.json"

def fetch_pixabay(query, api_key, out_path):
    try:
        q_clean = urllib.parse.quote(query)
        url = f"https://pixabay.com/api/?key={api_key}&q={q_clean}&image_type=photo&safesearch=true&per_page=3"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            hits = data.get("hits", [])
            if hits:
                img_url = hits[0].get("largeImageURL") or hits[0].get("webformatURL")
                if img_url:
                    img_req = urllib.request.Request(img_url, headers={"User-Agent": "Mozilla/5.0"})
                    with urllib.request.urlopen(img_req, timeout=15) as img_resp, open(out_path, "wb") as out_f:
                        shutil.copyfileobj(img_resp, out_f)
                    return True
    except Exception as e:
        print(f"Pixabay fetch notice for '{query}': {e}")
    return False

def fetch_pexels(query, api_key, out_path):
    try:
        q_clean = urllib.parse.quote(query)
        url = f"https://api.pexels.com/v1/search?query={q_clean}&per_page=1"
        req = urllib.request.Request(url, headers={"Authorization": api_key, "User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            photos = data.get("photos", [])
            if photos:
                src = photos[0].get("src", {}).get("large2x") or photos[0].get("src", {}).get("large")
                if src:
                    img_req = urllib.request.Request(src, headers={"User-Agent": "Mozilla/5.0"})
                    with urllib.request.urlopen(img_req, timeout=15) as img_resp, open(out_path, "wb") as out_f:
                        shutil.copyfileobj(img_resp, out_f)
                    return True
    except Exception as e:
        print(f"Pexels fetch notice for '{query}': {e}")
    return False

def main():
    if not STORY_FILE.exists():
        return
    story = json.loads(STORY_FILE.read_text(encoding="utf-8"))
    scenes = story.get("scenes", [])
    
    MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    pixabay_key = os.getenv("PIXABAY_API_KEY")
    pexels_key = os.getenv("PEXELS_API_KEY")
    
    updated = False
    for sc in scenes:
        sc_id = sc.get("id")
        query = sc.get("query", "colombia medellin cinematic dark")
        target = MEDIA_DIR / f"scene_{sc_id}.jpg"
        
        success = target.exists() and target.stat().st_size > 5000
        
        if not success and pixabay_key:
            success = fetch_pixabay(query, pixabay_key, target)
            
        if not success and pexels_key:
            success = fetch_pexels(query, pexels_key, target)
            
        if success and target.exists() and target.stat().st_size > 5000:
            sc["media"] = f"media/scene_{sc_id}.jpg"
            updated = True
            print(f"✅ مشهد {sc_id}: تم تجهيز الخلفية البصرية الحية بنجاح.")
        else:
            sc["media"] = None
            
    if updated:
        STORY_FILE.write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")

if __name__ == "__main__":
    main()
