"""لقطة لكل مشهد: صور ويكيبيديا الحقيقية + صور Pollinations بدون أي مفاتيح"""
import json, os, shutil, time, urllib.parse
from pathlib import Path
import requests

PUB = Path(__file__).parent / "remotion-video" / "public"
HEADERS = {"User-Agent": "DocumentaryVideoBot/1.0 (https://github.com)"}
used = set()

def download(url, out, **kw):
    r = requests.get(url, headers=HEADERS, timeout=60, **kw)
    r.raise_for_status()
    out.write_bytes(r.content)
    return out.stat().st_size > 10000

def wikimedia(query, out):
    params = {
        "action": "query",
        "generator": "search",
        "gsrsearch": f"filetype:bitmap {query}",
        "gsrnamespace": 6,
        "gsrlimit": 10,
        "prop": "imageinfo",
        "iiprop": "url|size",
        "iiurlwidth": 1280,
        "format": "json"
    }
    r = requests.get("https://wikimedia.org", params=params, headers=HEADERS, timeout=20)
    r.raise_for_status()
    pages = r.json().get("query", {}).get("pages", {})
    for pid, page in pages.items():
        if pid in used:
            continue
        info = page.get("imageinfo", [{}])[0]
        img_url = info.get("thumburl") or info.get("url")
        if img_url and not img_url.lower().endswith((".svg", ".tif", ".tiff", ".pdf")):
            try:
                if download(img_url, out):
                    used.add(pid)
                    return True
            except Exception:
                continue
    return False

def pollinations(query, seed, out):
    prompt = urllib.parse.quote(f"cinematic documentary still, {query}, dark moody lighting, realistic 4k, no text")
    params = {"width": 1280, "height": 720, "seed": seed, "nologo": "true"}
    return download(f"https://pollinations.ai{prompt}", out, params=params)

def main():
    data = json.loads((PUB / "data.json").read_text(encoding="utf-8"))
    shutil.rmtree(PUB / "media", ignore_errors=True)
    (PUB / "media").mkdir(parents=True)
    for sc in data["scenes"]:
        name, q = f"media/{sc['id']:03}", sc["query"]
        sc["media"] = None
        for fn in [lambda o: wikimedia(q, o), lambda o: pollinations(q, sc["id"], o), lambda o: wikimedia("airport terminal night", o)]:
            try:
                if fn(PUB / (name + ".jpg")):
                    sc["media"] = name + ".jpg"
                    break
            except Exception as err:
                print(f"مشهد {sc['id']}: {type(err).__name__}")
        print(sc["id"], sc["media"] or "خلفية افتراضية")
        time.sleep(0.5)
        img = (sc.get("evidence") or {}).get("image")
        if img and not (PUB / "evidence" / img).exists():
            del sc["evidence"]["image"]
    (PUB / "data.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")

if __name__ == "__main__":
    main()
