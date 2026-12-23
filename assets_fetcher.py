"""لقطة لكل مشهد: فيديو Pexels، ثم صورة Pexels، ثم Pollinations، ثم خلفية مرسومة داخل القالب"""
import json, os, shutil, subprocess, urllib.parse
from pathlib import Path
import requests

PUB = Path(__file__).parent / "remotion-video" / "public"
PEXELS = os.getenv("PEXELS_API_KEY")
POLL = os.getenv("POLLINATIONS_API_KEY")
used = set()

def download(url, out, **kw):
    r = requests.get(url, timeout=120, **kw)
    r.raise_for_status()
    out.write_bytes(r.content)

def pexels(endpoint, query):
    r = requests.get(f"https://api.pexels.com/{endpoint}", headers={"Authorization": PEXELS},
                     params={"query": query, "orientation": "landscape", "per_page": 15}, timeout=60)
    r.raise_for_status()
    return r.json()

def video(query, seconds, out):
    for v in pexels("videos/search", query)["videos"]:
        files = [f for f in v["video_files"] if f["file_type"] == "video/mp4" and 1280 <= (f["width"] or 0) <= 1920]
        if v["id"] in used or not files:
            continue
        used.add(v["id"])
        raw = out.with_suffix(".raw.mp4")
        download(min(files, key=lambda f: f["width"])["link"], raw)
        # قص أو تكرار المقطع ليطابق طول المشهد
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-stream_loop", "-1", "-i", str(raw), "-t", f"{seconds:.3f}",
                        "-an", "-vf", "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=30",
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23", str(out)], check=True)
        raw.unlink()
        return True
    return False

def photo(query, out):
    for p in pexels("v1/search", query)["photos"]:
        if p["id"] not in used:
            used.add(p["id"])
            download(p["src"]["large2x"], out)
            return True
    return False

def pollinations(query, seed, out):
    prompt = urllib.parse.quote(f"cinematic documentary still, {query}, moody, no text")
    params = {"width": 1280, "height": 720, "seed": seed}
    if POLL:
        download(f"https://gen.pollinations.ai/image/{prompt}", out, params=params,
                 headers={"Authorization": f"Bearer {POLL}"})
    else:  # الرابط القديم بلا مفتاح: قد يتباطأ أو يُرفض
        download(f"https://image.pollinations.ai/prompt/{prompt}", out, params=params)
    return out.stat().st_size > 5000

def main():
    data = json.loads((PUB / "data.json").read_text(encoding="utf-8"))
    shutil.rmtree(PUB / "media", ignore_errors=True)
    (PUB / "media").mkdir(parents=True)
    for sc in data["scenes"]:
        name, q = f"media/{sc['id']:03}", sc["query"]
        sources = []
        if PEXELS:
            sources += [(".mp4", lambda o: video(q, sc["frames"] / 30, o)), (".jpg", lambda o: photo(q, o))]
        sources.append((".jpg", lambda o: pollinations(q, sc["id"], o)))
        sc["media"] = None
        for ext, fn in sources:
            try:
                if fn(PUB / (name + ext)):
                    sc["media"] = name + ext
                    break
            except Exception as err:
                print(f"مشهد {sc['id']}: {type(err).__name__}")
        print(sc["id"], sc["media"] or "خلفية افتراضية")
        # صورة دليل اختيارية تضعها أنت في public/evidence
        img = (sc.get("evidence") or {}).get("image")
        if img and not (PUB / "evidence" / img).exists():
            del sc["evidence"]["image"]
    (PUB / "data.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")

if __name__ == "__main__":
    main()
