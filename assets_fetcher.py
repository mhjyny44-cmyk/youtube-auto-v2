"""لقطة لكل مشهد: فيديو Pixabay متحرك، ثم صورة Pixabay"""
import json, os, shutil, subprocess
from pathlib import Path
import requests

PUB = Path(__file__).parent / "remotion-video" / "public"
PIXABAY = os.getenv("PIXABAY_API_KEY")
BASE = "https://pixabay.com" + "/api/"
used = set()

def download(url, out):
    r = requests.get(url, timeout=120)
    r.raise_for_status()
    out.write_bytes(r.content)

def search_pixabay(endpoint, query):
    r = requests.get(
        BASE + endpoint,
        params={"key": PIXABAY, "q": query[:95], "per_page": 15, "safesearch": "true"},
        timeout=60,
    )
    r.raise_for_status()
    return r.json().get("hits", [])

def video(query, seconds, out):
    for q in [query, "airport night dark", "security camera"]:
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
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error", "-stream_loop", "-1", "-i", str(raw),
                    "-t", f"{seconds:.3f}", "-an",
                    "-vf", "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=30",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23", str(out),
                ],
                check=True,
            )
            raw.unlink(missing_ok=True)
            return True
    return False

def photo(query, out):
    for q in [query, "airport night"]:
        for p in search_pixabay("", q):
            if p["id"] not in used and p.get("largeImageURL"):
                used.add(p["id"])
                download(p["largeImageURL"], out)
                return True
    return False

def main():
    data = json.loads((PUB / "data.json").read_text(encoding="utf-8"))
    shutil.rmtree(PUB / "media", ignore_errors=True)
    (PUB / "media").mkdir(parents=True)
    for sc in data["scenes"]:
        name, q = f"media/{sc['id']:03}", sc["query"]
        sc["media"] = None
        if PIXABAY:
            for ext, fn in [(".mp4", lambda o: video(q, sc["frames"] / 30, o)), (".jpg", lambda o: photo(q, o))]:
                try:
                    if fn(PUB / (name + ext)):
                        sc["media"] = name + ext
                        break
                except Exception as err:
                    print(f"مشهد {sc['id']}: {type(err).__name__}")
        print(sc["id"], sc["media"] or "خلفية افتراضية")
        img = (sc.get("evidence") or {}).get("image")
        if img and not (PUB / "evidence" / img).exists():
            del sc["evidence"]["image"]
    (PUB / "data.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")

if __name__ == "__main__":
    main()
