"""story.json -> صوت لكل مشهد + توقيت الكلمات -> remotion-video/public/data.json"""
import asyncio, json, math, shutil, subprocess
from pathlib import Path
import edge_tts

ROOT = Path(__file__).parent
PUB = ROOT / "remotion-video" / "public"
FPS, VOICE, RATE = 30, "ar-SA-HamedNeural", "-5%"

def duration(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                   "-of", "csv=p=0", str(path)])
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
                        start = c["offset"] / 1e7  # وحدة edge-tts = 100 نانوثانية
                        words.append({"w": c["text"], "s": start, "e": start + c["duration"] / 1e7})
            if not words:
                raise RuntimeError("لم تصل توقيتات الكلمات")
            return words
        except Exception as err:
            if attempt == 3:
                raise
            print(f"إعادة المحاولة ({err})")
            await asyncio.sleep(3 * (attempt + 1))

async def main():
    story = json.loads((ROOT / "scripts/story.json").read_text(encoding="utf-8"))
    if not story.get("scenes"):
        raise SystemExit("story.json لا يحتوي مشاهد")
    shutil.rmtree(PUB / "audio", ignore_errors=True)
    (PUB / "audio").mkdir(parents=True)
    for i, sc in enumerate(story["scenes"]):
        sc["id"] = i + 1
        sc["audio"] = f"audio/{i+1:03}.mp3"
        sc["words"] = await speak(sc["text"], PUB / sc["audio"])
        seconds = max(4.0, duration(PUB / sc["audio"]) + 0.25)
        if seconds > 7:
            print(f"تنبيه: المشهد {i+1} طوله {seconds:.1f}ث، قسّم جملته")
        sc["frames"] = math.ceil(seconds * FPS)
        print(f"مشهد {i+1}: {seconds:.1f}ث")
    (PUB / "data.json").write_text(json.dumps(story, ensure_ascii=False), encoding="utf-8")

if __name__ == "__main__":
    asyncio.run(main())
