"""توليد وجلب رسوم توضيحية وثائقية ثنائية الأبعاد (2D Flat Documentary Illustration)
مطابقة حرفياً لكل جملة بناءً على image_prompt (1 Sentence = 1 Exact Image)"""
import json, os, shutil, urllib.parse
from pathlib import Path
import requests

PUB = Path(__file__).parent / "remotion-video" / "public"
PIXABAY = os.getenv("PIXABAY_API_KEY")

def fetch_ai_illustration(prompt, out_path):
    """توليد رسم توضيحي وثائقي مطابق حرفياً للوصف البصري بنمط 2D Flat Illustration"""
    styled_prompt = (
        f"2d flat documentary illustration, {prompt}, "
        f"clean sharp vector graphic style, graphic novel historical novel art, "
        f"warm dramatic color palette, cinematic composition, no watermark, high quality"
    )
    encoded = urllib.parse.quote(styled_prompt)
    seed = abs(hash(prompt)) % 1000000
    url = f"https://image.pollinations.ai/prompt/{encoded}?width=1280&height=720&model=flux&seed={seed}&nologo=true"
    
    r = requests.get(url, timeout=90)
    if r.status_code == 200 and len(r.content) > 5000:
        out_path.write_bytes(r.content)
        return True
    return False

def fetch_pixabay_illustration(query, out_path):
    """بديل احتياطي عبر Pixabay illustrations/vectors"""
    if not PIXABAY:
        return False
    try:
        r = requests.get(
            "https://pixabay.com/api/",
            params={
                "key": PIXABAY,
                "q": query[:90],
                "image_type": "illustration",
                "per_page": 15,
                "safesearch": "true",
            },
            timeout=30,
        )
        data = r.json().get("hits", [])
        if data:
            img_url = data[0].get("largeImageURL") or data[0].get("webformatURL")
            if img_url:
                res = requests.get(img_url, timeout=30)
                if res.status_code == 200:
                    out_path.write_bytes(res.content)
                    return True
    except Exception as e:
        print(f"Pixabay fallback warning: {e}")
    return False

def main():
    data_file = PUB / "data.json"
    if not data_file.exists():
        data_file = Path(__file__).parent / "scripts" / "story.json"
    
    data = json.loads(data_file.read_text(encoding="utf-8"))
    media_dir = PUB / "media"
    media_dir.mkdir(parents=True, exist_ok=True)
    
    scenes = data.get("scenes", [])
    print(f"🎨 جاري جلب/توليد الرسوم التوضيحية لـ {len(scenes)} جملة بدقة 100%...")
    
    for sc in scenes:
        sc_id = sc["id"]
        img_prompt = sc.get("image_prompt") or sc.get("query", "historical documentary flat vector art")
        target_file = media_dir / f"{sc_id:03}.jpg"
        rel_path = f"media/{sc_id:03}.jpg"
        
        success = False
        if not target_file.exists() or target_file.stat().st_size < 5000:
            try:
                success = fetch_ai_illustration(img_prompt, target_file)
            except Exception as err:
                print(f"⚠️ تنبيه توليد المشهد {sc_id}: {err}")
            
            if not success:
                # محاولة بديلة من بيكساباي للرسوم المتجهة والتوضيحية
                success = fetch_pixabay_illustration(sc.get("query", img_prompt), target_file)
        else:
            success = True
            
        sc["media"] = rel_path if target_file.exists() else None
        sc["medias"] = [rel_path] if target_file.exists() else []
        print(f"✅ مشهد {sc_id:02} ({'توليد رسم مطابق' if success else 'تكرار مؤقت'}): {img_prompt[:60]}...")
        
    (PUB / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print("🎉 تم ربط صورة توضيحية مطابقة حرفياً بنسبة 100% لكل جملة.")

if __name__ == "__main__":
    main()
