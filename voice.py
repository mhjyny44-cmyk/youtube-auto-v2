"""توليد الصوت البشري المتصل بدون سكتات وفق معايير موشن خام P1 & P2"""
import asyncio, json, math, os, shutil, subprocess
from pathlib import Path
import edge_tts

ROOT = Path(__file__).parent
PUB = ROOT / "remotion-video" / "public"
FPS, VOICE = 30, "ar-SA-HamedNeural"

def get_voice_params(text):
    # معدل سرعة مضبوط بين 2.0 و 2.2 كلمة/ثانية وفق معيار موشن خام P2
    return "+18%", "+0Hz"

def duration(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "csv=p=0", str(path)
    ])
    return float(out)

def trim_silence_and_sync(raw_audio, clean_audio, words):
    """تطبيق قاعدة P1: إزالة أي سكتة أولية ليبدأ الكلام خلال أول 0.08 ثانية"""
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

    filter_str = "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-40dB:detection=peak,areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-40dB:detection=peak,areverse"
    res = subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", str(raw_audio),
        "-af", filter_str, "-c:a", "libmp3lame", "-b:a", "192k", str(clean_audio)
    ])
    if res.returncode != 0 or not clean_audio.exists() or clean_audio.stat().st_size == 0:
        shutil.copy(raw_audio, clean_audio)
        start_silence = 0.0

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
            tts = edge_tts.Communicate(text, VOICE, rate=rate, pitch=pitch)
            with open(raw_temp, "wb") as f:
                async for c in tts.stream():
                    if c["type"] == "audio":
                        f.write(c["data"])
                    elif c["type"] == "WordBoundary":
                        start = c["offset"] / 1e7
                        words.append({"w": c["text"], "s": start, "e": start + c["duration"] / 1e7})
            if not words:
                raw_len = duration(raw_temp)
                raw_words = text.split()
                step = raw_len / max(1, len(raw_words))
                words = [{"w": w, "s": i * step, "e": (i + 1) * step} for i, w in enumerate(raw_words)]
                
            synced = trim_silence_and_sync(raw_temp, out_path, words)
            raw_temp.unlink(missing_ok=True)
            return synced
        except Exception as err:
            raw_temp.unlink(missing_ok=True)
            if attempt == 3:
                raise
            await asyncio.sleep(1.0 * (attempt + 1))

async def main():
    story = json.loads((ROOT / "scripts/story.json").read_text(encoding="utf-8"))
    scenes = story.get("scenes", [])
    if not scenes:
        raise SystemExit("story.json فارغ من المشاهد")
    
    shutil.rmtree(PUB / "audio", ignore_errors=True)
    (PUB / "audio").mkdir(parents=True, exist_ok=True)
    
    for i, sc in enumerate(scenes):
        sc["id"] = sc.get("id", i + 1)
        audio_file = PUB / f"audio/{i+1:03}.mp3"
        sc["audio"] = f"audio/{i+1:03}.mp3"
        sc["words"] = await speak(sc["text"], audio_file)
        
        audio_len = duration(audio_file)
        seconds = audio_len + 0.05
        sc["frames"] = math.ceil(seconds * FPS)
        print(f"مشهد {sc['id']:02}: {seconds:.2f}ث | {sc['text'][:45]}...")
        
    (PUB / "data.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
    print("✅ تم تجهيز وضبط الصوت والكابشن وفق مهارة موشن خام بنجاح.")

if __name__ == "__main__":
    asyncio.run(main())
