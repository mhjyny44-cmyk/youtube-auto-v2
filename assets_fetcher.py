"""توليد وجلب رسوم توضيحية وثائقية ثنائية الأبعاد (2D Flat Documentary Illustration)
تعتمد حصرياً على الذكاء الاصطناعي من image_prompt (لا استخدام لصور المخزون المجانية)"""
import json, os, time, urllib.parse
from pathlib import Path
import requests

PUB = Path(__file__).parent / "remotion-video" / "public"
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

STYLE_SUFFIX = (
    "2D flat documentary illustration, clean sharp vector graphic style, "
    "graphic novel historical art, warm dramatic color palette, cinematic composition, "
    "no photorealism, no watermark, high resolution"
)

def fetch_gemini_image(prompt, out_path):
    """المحاولة الأولى: توليد عبر Google Gemini / Imagen API"""
    if not GEMINI_API_KEY:
        return False
    try:
        from google import genai
        client = genai.Client(api_key=GEMINI_API_KEY)
        full_prompt = f"{STYLE_SUFFIX}, {prompt}"
        res = client.models.generate_images(
            model="imagen-3.0-generate-002",
            prompt=full_prompt,
            config=dict(
                number_of_images=1,
                aspect_ratio="16:9",
                output_mime_type="image/jpeg"
            )
        )
        if res and res.generated_images:
            img_data = res.generated_images[0].image.image_bytes
            if len(img_data) > 15 * 1024:
                out_path.write_bytes(img_data)
                return True
    except Exception as e:
        print(f"⚠️ تنبيه محاولة Gemini Imagen: {e}")
    return False

def fetch_pollinations_image(prompt, out_path):
    """المحاولة الثانية الاحتياطية: عبر image.pollinations.ai مع 5 محاولات والتحقق من الحجم > 15KB"""
    models = ["flux", "turbo", "flux", "turbo", "flux"]
    styled_prompt = f"{STYLE_SUFFIX}, {prompt}"
    encoded = urllib.parse.quote(styled_prompt)
    base_seed = abs(hash(prompt)) % 1000000

    for attempt in range(5):
        current_model = models[attempt]
        seed = (base_seed + attempt * 7919) % 1000000
        url = f"https://image.pollinations.ai/prompt/{encoded}?width=1280&height=720&model={current_model}&seed={seed}&nologo=true"
        
        try:
            r = requests.get(url, timeout=40)
            if r.status_code == 200 and len(r.content) > 15 * 1024:
                out_path.write_bytes(r.content)
                return True
            else:
                print(f"⚠️ Pollinations محاولة {attempt + 1}/5 بحجم غير كافٍ ({len(r.content) if r.status_code == 200 else r.status_code})")
        except Exception as e:
            print(f"⚠️ خطأ اتصال Pollinations محاولة {attempt + 1}/5: {e}")
        
        if attempt < 4:
            time.sleep(2)
            
    return False

def generate_scene_image(prompt, out_path):
    """توليد صورة المشهد حصرياً بالذكاء الاصطناعي"""
    # 1. المحاولة الأولى: Gemini Imagen API
    if fetch_gemini_image(prompt, out_path):
        return "Gemini Imagen"
        
    # 2. المحاولة الثانية: Pollinations مع Retry حتى 5 مرات
    if fetch_pollinations_image(prompt, out_path):
        return "Pollinations AI"
        
    return None

def main():
    data_file = PUB / "data.json"
    if not data_file.exists():
        data_file = Path(__file__).parent / "scripts" / "story.json"
    
    data = json.loads(data_file.read_text(encoding="utf-8"))
    media_dir = PUB / "media"
    media_dir.mkdir(parents=True, exist_ok=True)
    
    scenes = data.get("scenes", [])
    print(f"🎨 جاري توليد الرسوم التوضيحية لـ {len(scenes)} لقطة بالذكاء الاصطناعي حصرياً...")
    
    for sc in scenes:
        sc_id = sc["id"]
        img_prompt = sc.get("image_prompt") or sc.get("query", "historical documentary flat vector art scene")
        target_file = media_dir / f"{sc_id:03}.jpg"
        rel_path = f"media/{sc_id:03}.jpg"
        
        engine = None
        if not target_file.exists() or target_file.stat().st_size <= 15 * 1024:
            engine = generate_scene_image(img_prompt, target_file)
        else:
            engine = "موجود مسبقاً"
            
        sc["media"] = rel_path if target_file.exists() and target_file.stat().st_size > 15 * 1024 else None
        sc["medias"] = [sc["media"]] if sc["media"] else []
        
        if engine:
            print(f"✅ لقطة {sc_id:02} [{engine}]: {img_prompt[:60]}...")
        else:
            print(f"❌ فشل توليد لقطة {sc_id:02}: {img_prompt[:60]}...")
        
    (PUB / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print("🎉 اكتمل توليد جميع الصور بالذكاء الاصطناعي بنسبة 100% دون أي صور مخزون عشوائية.")

if __name__ == "__main__":
    main()
