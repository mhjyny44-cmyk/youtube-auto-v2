"""story.json -> صوت بشري ديناميكي متصل وفق معايير موشن خام -> remotion-video/public/data.json"""
import asyncio, json, math, os, shutil, subprocess
from pathlib import Path
import edge_tts

ROOT = Path(__file__).parent
PUB = ROOT / "remotion-video" / "public"
FPS, VOICE = 30, "ar-SA-HamedNeural"

def get_voice_params(text):
    """سرعة إلقاء موشن خام (1.9 إلى 2.4 كلمة في الثانية) مع تنويع النبرة"""
    t = text.strip()
    if any(q in t for q in ["؟", "?", "كيف", "ماذا", "هل", "أين", "لماذا"]):
        return "+16%", "+3Hz"
    elif any(s in t for s in ["صدم", "خطر", "مطاردة", "سريع", "رصاص", "لحظة", "اقتحام", "جنوني"]):
        return "+18%", "-2Hz"
    return "+15%", "+0Hz"

def duration(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "csv=p=0", str(path)
    ])
    return float(out)

def trim_silence_and_sync(raw_audio, clean_audio, words):
    """تطبيق قاعدة P1: إزالة صمت البداية ليبدأ الصوت خلال 0.1 ثانية بدقة متزامنة"""
    probe_cmd = [
        "ffmpeg", "-v", "error", "-i", str(raw_audio),
        "-af", "silencedetect=noise=-40dB:d=0.01",
        "-f", "null", "-"
    ]
    probe_res = subprocess.run(probe_cmd, stderr=subprocess.PIPE, text=True)
    start_silence = 0.0
    for line in probe_res.stderr.splitlines():
        if "silence_end:" in line:
            parts = line.split("silence_end:")
            if len(parts) > 1:
                try:
                    start_silence = float(parts[1].split()[0])
                except ValueError:
                    pass
            break

    # قص الصمت من البداية والنهاية دون ترك أي فراغ ميت
    filter_str = "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-40dB:detection=peak,areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-40dB:detection=peak,areverse"
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", str(raw_audio),
        "-af", filter_str, "-c:a", "libmp3lame", "-b:a", "192k", str(clean_audio)
    ], check=True)

    synced_words = []
    for w in words:
        synced_words.append({
            "w": w["w"],
            "s": max(0.0, round(w["s"] - start_silence, 3)),
            "e": max(0.05, round(w["e"] - start_silence, 3))
        })
    return synced_words

async def speak(text, out_path):
    rate, pitch = get_voice_params(text)
    raw_temp = out_path.with_suffix(".raw.mp3")
    for attempt in range(4):
        try:
            words = []
            tts = edge_tts.Communicate(text, VOICE, rate=rate, pitch=pitch, boundary="WordBoundary")
            with open(raw_temp, "wb") as f:
                async for c in tts.stream():
                    if c["type"] == "audio":
                        f.write(c["data"])
                    elif c["type"] == "WordBoundary":
                        start = c["offset"] / 1e7
                        words.append({"w": c["text"], "s": start, "e": start + c["duration"] / 1e7})
            if not words:
                raise RuntimeError("لم تصل توقيتات الكلمات")
            synced = trim_silence_and_sync(raw_temp, out_path, words)
            raw_temp.unlink(missing_ok=True)
            return synced
        except Exception as err:
            raw_temp.unlink(missing_ok=True)
            if attempt == 3:
                raise
            print(f"إعادة محاولة المشهد ({err})")
            await asyncio.sleep(1.2 * (attempt + 1))

async def main():
    story = json.loads((ROOT / "scripts/story.json").read_text(encoding="utf-8"))
    if not story.get("scenes"):
        raise SystemExit("story.json فارغ من المشاهد")
    
    shutil.rmtree(PUB / "audio", ignore_errors=True)
    (PUB / "audio").mkdir(parents=True, exist_ok=True)
    
    for i, sc in enumerate(story["scenes"]):
        if isinstance(sc, str):
            try:
                parsed = json.loads(sc)
                sc = parsed if isinstance(parsed, dict) else {"text": sc}
            except Exception:
                sc = {"text": sc}
            story["scenes"][i] = sc

        sc["id"] = sc.get("id", i + 1)
        audio_file = PUB / f"audio/{i+1:03}.mp3"
        sc["audio"] = f"audio/{i+1:03}.mp3"
        sc["words"] = await speak(sc["text"], audio_file)
        
        audio_len = duration(audio_file)
        # معيار موشن خام: ربط مباشر بدون سكتات (0.04 ثانية فقط)
        seconds = audio_len + 0.04
        sc["frames"] = math.ceil(seconds * FPS)
        print(f"مشهد {sc['id']:02}: {seconds:.2f}ث | {sc['text'][:40]}...")
        
    (PUB / "data.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
    print("✅ تم تجهيز الصوت المتصل بمعايير موشن خام بنجاح.")

if __name__ == "__main__":
    asyncio.run(main())
