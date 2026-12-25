"""جلب وسائط Pixabay متعددة لكل مشهد مع وتيرة ديناميكية (1.0 إلى 3.5 ثوانٍ)"""
import json, math, os, shutil, subprocess
from pathlib import Path
import requests

PUB = Path(__file__).parent / "remotion-video" / "public"
PIXABAY = os.getenv("PIXABAY_API_KEY")
BASE = "https://pixabay.com/api/"
used = set()

def download(url, out):
    r = requests.get(url, timeout=120)
    r.raise_for_status()
    out.write_bytes(r.content)

def search_pixabay(endpoint, query):
    r = requests.get(
        BASE + endpoint,
        params={"key": PIXABAY, "q": query[:95], "per_page": 25, "safesearch": "true"},
        timeout=60,
    )
    r.raise_for_status()
    return r.json().get("hits", [])

def fetch_video(query, seconds, out):
    for q in [query, "documentary cinematic dramatic dark", "mysterious cinematic"]:
        for v in search_pixabay("videos/", q):
            if v["id"] in used:
                continue
            vids = v.get("videos", {})
            pick = vids.get("medium") or vids.get("small") or vids.get("large")
            if not pick or not pick.get("url"):
                continue
            used.add(v["id"])
            raw = out.with_suffix(".raw.mp4")
            download(pick["url"], raw)
            subprocess.run([
                "ffmpeg", "-y", "-v", "error", "-stream_loop", "-1", "-i", str(raw),
                "-t", f"{seconds:.3f}", "-an",
                "-vf", "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=30",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23", str(out)
            ], check=True)
            raw.unlink(missing_ok=True)
            return True
    return False

def fetch_photo(query, out):
    for q in [query, "cinematic history dramatic atmosphere"]:
        for p in search_pixabay("", q):
            if p["id"] not in used and p.get("largeImageURL"):
                used.add(p["id"])
                download(p["largeImageURL"], out)
                return True
    return False

def get_shot_count(sc):
    total_frames = sc.get("frames", 90)
    t = (sc.get("text") or "").lower()
    is_intense = (
        bool(sc.get("shock")) or
        bool(sc.get("interactive")) or
        any(k in t for k in ["؟", "?", "كيف", "ماذا", "هل", "أين", "لماذا", "صدم", "مفاجأة", "كارثة", "رصاص", "موت", "اغتيال", "جحيم", "كابوس", "انفجار", "خطر", "هروب", "قنبلة", "صاعقة"])
    )
    # إيقاع سريع (متوسط ~1.25 ثانية = 38 إطاراً)، أو هادئ (متوسط ~3 ثوانٍ = 90 إطاراً)
    avg_frames = 38 if is_intense else 90
    return max(1, math.ceil(total_frames / avg_frames))

def main():
    data = json.loads((PUB / "data.json").read_text(encoding="utf-8"))
    shutil.rmtree(PUB / "media", ignore_errors=True)
    (PUB / "media").mkdir(parents=True, exist_ok=True)
    
    for sc in data["scenes"]:
        sub_count = get_shot_count(sc)
        sc["medias"] = []
        q = sc.get("query", "cinematic documentary")
        
        for sub in range(sub_count):
            base_name = f"media/{sc['id']:03}_{sub}"
            saved = None
            if PIXABAY:
                for ext, fn in [(".mp4", lambda o: fetch_video(q, 3.5, o)), (".jpg", lambda o: fetch_photo(q, o))]:
                    try:
                        out_path = PUB / (base_name + ext)
                        if fn(out_path):
                            saved = base_name + ext
                            break
                    except Exception as err:
                        print(f"مشهد {sc['id']}_{sub}: {type(err).__name__}")
            if saved:
                sc["medias"].append(saved)
                
        sc["media"] = sc["medias"][0] if sc["medias"] else None
        print(f"مشهد {sc['id']:02}: {len(sc['medias'])} لقطات تم جلبها ({sc['media'] or 'افتراضي'})")
        
        img = (sc.get("evidence") or {}).get("image")
        if img and not (PUB / "evidence" / img).exists():
            del sc["evidence"]["image"]
            
    (PUB / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

if __name__ == "__main__":
    main()
