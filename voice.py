"""story.json -> صوت لكل مشهد + توقيت الكلمات -> remotion-video/public/data.json"""
import asyncio, json, math, shutil, subprocess
from pathlib import Path
import edge_tts

ROOT = Path(__file__).parent
PUB = ROOT / "remotion-video" / "public"
# استخدام صوت عربي جهوري فصيح مشوق وسريع الإيقاع (+12%)
FPS, VOICE, RATE = 30, "ar-SA-HamedNeural", "+12%"

def duration(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "csv=p=0", str(path)
    ])
    return float(out)

async def speak(text, out):
    for attempt in range(4):
        try:
            words = []
            tts = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
            with open(out, "wb") as f:
                async for c in tts.stream():
                    if c["type"] == "audio":
                        f.write(c["data"])
                    elif c["type"] == "WordBoundary":
                        start = c["offset"] / 1e7  # 100ns units -> seconds
                        words.append({"w": c["text"], "s": start, "e": start + c["duration"] / 1e7})
            if not words:
                raise RuntimeError("لم تصل توقيتات الكلمات من المزود")
            return words
        except Exception as err:
            if attempt == 3:
                raise
            print(f"إعادة محاولة الصوت المشهد ({err})")
            await asyncio.sleep(2 * (attempt + 1))

async def main():
    story = json.loads((ROOT / "scripts/story.json").read_text(encoding="utf-8"))
    if not story.get("scenes"):
        raise SystemExit("story.json لا يحتوي على أي مشاهد")
    
    shutil.rmtree(PUB / "audio", ignore_errors=True)
    (PUB / "audio").mkdir(parents=True, exist_ok=True)
    
    for i, sc in enumerate(story["scenes"]):
        sc["id"] = i + 1
        sc["audio"] = f"audio/{i+1:03}.mp3"
        sc["words"] = await speak(sc["text"], PUB / sc["audio"])
        # وقفة رشيقة وسريعة بمقدار 0.1 ثانية فقط بين الجمل لضمان التدفق السريع
        audio_len = duration(PUB / sc["audio"])
        seconds = max(2.5, audio_len + 0.10)
        sc["frames"] = math.ceil(seconds * FPS)
        print(f"مشهد {sc['id']:03}: {seconds:.2f} ثانية | {sc['text'][:45]}...")
        
    (PUB / "data.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
    print("✅ اكتمل توليد الأصوات ودمج التوقيتات بنجاح في data.json")

if __name__ == "__main__":
    asyncio.run(main())
