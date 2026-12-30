import asyncio, json, math, os, shutil, subprocess, re
from pathlib import Path
import edge_tts

ROOT = Path(__file__).parent
PUB = ROOT / "remotion-video" / "public"
FPS, VOICE = 30, "ar-SA-HamedNeural"

def clean_text(text):
    return re.sub(r'[\u064B-\u0652\u0670\u06D6-\u06ED]', '', text or '')

def ensure_sfx():
    sfx_dir = PUB / "sfx"
    sfx_dir.mkdir(parents=True, exist_ok=True)
    sounds = {
        "pop.mp3": "sine=frequency=800:duration=0.1",
        "whoosh.mp3": "anoisesrc=d=0.3:c=pink:r=44100:a=0.4",
        "alert.mp3": "sine=frequency=1000:duration=0.2",
        "cash.mp3": "sine=frequency=1200:duration=0.2"
    }
    for fname, src in sounds.items():
        fpath = sfx_dir / fname
        if not fpath.exists():
            subprocess.run([
                "ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", src,
                "-c:a", "libmp3lame", "-b:a", "128k", str(fpath)
            ], check=False)

async def speak(text, out_path):
    clean = clean_text(text)
    tts = edge_tts.Communicate(clean, VOICE, rate='+0%', pitch='+0Hz')
    await tts.save(out_path)

def get_audio_duration(file_path):
    cmd = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(file_path)]
    res = subprocess.run(cmd, capture_output=True, text=True)
    try:
        return float(res.stdout.strip())
    except Exception:
        return 3.0

def main():
    story_path = ROOT / "scripts" / "story.json"
    if not story_path.exists():
        return
    
    with open(story_path, "r", encoding="utf-8") as f:
        story = json.load(f)

    PUB.mkdir(parents=True, exist_ok=True)
    ensure_sfx()

    custom_voice = None
    for ext in [".mp3", ".wav", ".m4a", ".ogg"]:
        for p in PUB.glob(f"*{ext}"):
            if p.name.startswith("scene_"):
                continue
            custom_voice = p
            break
        if custom_voice:
            break

    scenes = story.get("scenes", [])
    current_frame = 0

    if custom_voice:
        total_dur = get_audio_duration(custom_voice)
        dur_per_scene = total_dur / len(scenes) if scenes else 3.0
        for sc in scenes:
            frames = int(dur_per_scene * FPS)
            sc["start"] = current_frame
            sc["frames"] = frames
            sc["audio"] = custom_voice.name
            current_frame += frames
    else:
        for i, sc in enumerate(scenes):
            aud_file = PUB / f"scene_{i}.mp3"
            asyncio.run(speak(sc["text"], aud_file))
            dur = get_audio_duration(aud_file)
            frames = max(30, int(math.ceil(dur * FPS)))
            sc["start"] = current_frame
            sc["frames"] = frames
            sc["audio"] = f"scene_{i}.mp3"
            current_frame += frames

    out_data = {"title": story.get("title", ""), "scenes": scenes}
    with open(PUB / "data.json", "w", encoding="utf-8") as f:
        json.dump(out_data, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    main()
