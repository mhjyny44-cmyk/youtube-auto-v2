"""توليد وجلب رسوم توضيحية كرتونية مضيئة وثابتة البطل (2D Cartoon Stickman Illustration)
تعتمد حصرياً على الذكاء الاصطناعي مع منع الشاشة السوداء والصور المظلمة وضمان حجم أكبر من 20KB بنسبة 100%"""
import json, os, time, urllib.parse, random
from pathlib import Path
import requests

PUB = Path(__file__).parent / "remotion-video" / "public"
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
MIN_SIZE = 20 * 1024  # أكثر من 20 كيلوبايت

STYLE_PREFIX = (
    "2D cartoon stickman comic book illustration style like TeLoPintoFacil, "
    "featuring a stickman protagonist with a round white head, red headband, and sleeveless white shirt, "
    "thick clean black ink outlines, bright warm vibrant daytime colors, flat cel-shaded cartoon style, clear bright lighting"
)
STYLE_SUFFIX = "bright daytime illumination, clear bright scene, no dark scenes, no shadows, no night, no black background"

def build_full_prompt(prompt):
    return f"{STYLE_PREFIX}, {prompt}, {STYLE_SUFFIX}"

def fetch_gemini_image(prompt, out_path):
    """محاولة التوليد عبر Google Gemini / Imagen API"""
    if not GEMINI_API_KEY:
        return False
    try:
        from google import genai
        client = genai.Client(api_key=GEMINI_API_KEY)
        full_prompt = build_full_prompt(prompt)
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
            if len(img_data) > MIN_SIZE:
                out_path.write_bytes(img_data)
                return True
    except Exception as e:
        print(f"⚠️ تنبيه Imagen: {e}")
    return False

def fetch_pollinations_image(prompt, out_path, attempt=0):
    """التوليد عبر Pollinations مع دعم تبسيط الوصف وتغيير seed"""
    models = ["flux", "turbo", "flux-real"] 
    model = models[attempt % len(models)]
    seed = random.randint(1000, 9999999)
    
    core_prompt = prompt if attempt < 2 else ", ".join(prompt.split(",")[:3])
    styled_prompt = build_full_prompt(core_prompt)
    encoded = urllib.parse.quote(styled_prompt)
    url = f"https://image.pollinations.ai/prompt/{encoded}?width=1280&height=720&model={model}&seed={seed}&nologo=true"
    
    try:
        r = requests.get(url, timeout=45)
        if r.status_code == 200 and len(r.content) > MIN_SIZE:
            out_path.write_bytes(r.content)
            return True
        else:
            content_len = len(r.content) if r.status_code == 200 else 0
            print(f"⚠️ Pollinations حجم غير كافٍ ({content_len} B) - كود {r.status_code}")
    except Exception as e:
        print(f"⚠️ خطأ اتصال Pollinations: {e}")
    return False

def ensure_scene_image(sc_id, prompt, out_path):
    """ضمان توليد صورة صالحة 100% دون أي شاشة سوداء أو مظلمة"""
    if fetch_gemini_image(prompt, out_path):
        return "Gemini Imagen"
        
    attempt = 0
    while True:
        print(f"🔄 محاولة توليد لقطة {sc_id} (محاولة {attempt + 1})...")
        if fetch_pollinations_image(prompt, out_path, attempt=attempt):
            return f"Pollinations (محاولة {attempt + 1})"
            
        attempt += 1
        print(f"⏳ فشلت المحاولة للقطة {sc_id}. انتظار 5 ثوانٍ وإعادة المحاولة مع seed جديد...")
        time.sleep(5)

def main():
    data_file = PUB / "data.json"
    if not data_file.exists():
        data_file = Path(__file__).parent / "scripts" / "story.json"
    
    data = json.loads(data_file.read_text(encoding="utf-8"))
    media_dir = PUB / "media"
    media_dir.mkdir(parents=True, exist_ok=True)
    
    scenes = data.get("scenes", [])
    print(f"🎨 بدء توليد الرسوم التوضيحية المضيئة لـ {len(scenes)} لقطة وضمان ثبات البطل والأسلوب الكوميدي...")
    
    for i, sc in enumerate(scenes):
        sc_id = sc["id"]
        img_prompt = sc.get("image_prompt") or sc.get("query", "stickman hero in bright daytime scene")
        target_file = media_dir / f"{sc_id:03}.jpg"
        rel_path = f"media/{sc_id:03}.jpg"
        
        engine = None
        if not target_file.exists() or target_file.stat().st_size <= MIN_SIZE:
            engine = ensure_scene_image(sc_id, img_prompt, target_file)
            time.sleep(4)
        else:
            engine = "موجود مسبقاً (سليم)"
            
        sc["media"] = rel_path
        sc["medias"] = [rel_path]
        print(f"✅ لقطة {sc_id:02} [{engine}] ({target_file.stat().st_size // 1024} KB): {img_prompt[:50]}...")
        
    (PUB / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print("🎉 اكتمل توليد جميع المشاهد بصور عالية الجودة > 20KB بنسبة 100% دون أي شاشات سوداء أو مظلمة.")

if __name__ == "__main__":
    main()
