"""تشغيل خط إنتاج فيديو موشن خام والستيكمان 2D بالكود الكامل مع دمج ميزات يلا ستوري"""
import os, shutil, subprocess, sys
from pathlib import Path
import download_khaam
from analyze_reference import get_reference_info

ROOT = Path(__file__).parent
APP = ROOT / "remotion-video"
PUB = APP / "public"
SFX_DIR = PUB / "sfx"
KHAAM_SOUNDS = ROOT / "khaam_skill" / "sounds" / "library"
UPLOADED_SKILLS = ROOT / "uploaded_skills"
NPX = shutil.which("npx")

def sh(*cmd, cwd=ROOT):
    subprocess.run(cmd, cwd=cwd, check=True)

def find_sound_in_dirs(candidates):
    search_dirs = [KHAAM_SOUNDS]
    if UPLOADED_SKILLS.exists():
        search_dirs.extend(list(UPLOADED_SKILLS.rglob("*")))
    for d in search_dirs:
        if not d.is_dir():
            continue
        for cand in candidates:
            target = d / cand
            if target.exists() and target.is_file():
                return target
    return None

def create_sfx():
    try:
        if not KHAAM_SOUNDS.exists():
            download_khaam.main()
    except Exception as e:
        print(f"تنبيه أثناء تحميل أصوات موشن خام: {e}")
        
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    effects_map = {
        "lock.mp3": ["lock.flac", "lock.wav", "lock.mp3", "shield.flac"],
        "shield.mp3": ["shield.flac", "shield.wav", "shield.mp3"],
        "whoosh.mp3": ["whoosh.flac", "whoosh.wav", "whoosh.mp3"],
        "pop.mp3": ["pop.flac", "pop.wav", "pop.mp3"],
        "alert.mp3": ["alert.flac", "alert.wav", "alert.mp3", "bell.flac", "bell.mp3"],
        "click.mp3": ["click.flac", "click.wav", "click.mp3", "pop.flac"],
        "cash.mp3": ["cash.wav", "cash.flac", "bell.flac", "pop.flac"],
        "siren.mp3": ["siren.wav", "alert.flac", "alert.wav"]
    }
    
    fallback_source = find_sound_in_dirs(["pop.flac", "pop.wav", "pop.mp3", "whoosh.flac"])

    for target_name, candidates in effects_map.items():
        out_f = SFX_DIR / target_name
        if out_f.exists() and out_f.stat().st_size > 0:
            continue
            
        source_file = find_sound_in_dirs(candidates) or fallback_source
        if source_file and source_file.exists():
            sh("ffmpeg", "-y", "-v", "error", "-i", str(source_file), "-c:a", "libmp3lame", "-b:a", "128k", str(out_f))
        else:
            sh("ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "sine=frequency=800:duration=0.2", "-c:a", "libmp3lame", "-b:a", "128k", str(out_f))

print("🔍 1. فحص وتطبيق أسلوب الفيديو المرجعي...")
ref_info = get_reference_info()
comp_name = ref_info["comp"] if ref_info else "Short"
print(f"🎯 النمط المعتمد للمقطع: {comp_name} ({'عمودي 9:16 Shorts' if comp_name == 'Short' else 'أفقي 16:9'})")

print("🎨 2. معالجة وتجهيز وضعيات شخصية الشاص...")
sh(sys.executable, "slice_character.py")

print("🔊 3. هندسة المؤثرات الصوتية الحقيقية (SFX) من موشن خام والمكتبات المرفوعة...")
create_sfx()

print("🎙️ 4. فحص الصوت الجاهز المرفوع أو توليد الصوت البشري (P1 & P2) وضبط الكابشن المضيء Word-Lit...")
sh(sys.executable, "voice.py")

music = PUB / "music.mp3"
if not music.exists():
    sh("ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
       "aevalsrc=0.25*sin(2*PI*65*t)+0.15*sin(2*PI*97.5*t)+0.10*sin(2*PI*130*t)*sin(2*PI*0.1*t):d=60",
       "-af", "afade=t=in:d=2,afade=t=out:st=56:d=4", "-c:a", "libmp3lame", "-b:a", "192k", str(music))

if not (APP / "node_modules").exists():
    sh(shutil.which("npm"), "install", cwd=APP)
    
out_dir = ROOT / "out"
out_dir.mkdir(exist_ok=True)
out_target = out_dir / f"{comp_name}.mp4"

print(f"🎬 5. جاري ريندر فيديو الستيكمان والكوميك 2D بالكود ({comp_name}.mp4)... ")
sh(NPX, "remotion", "render", "src/index.js", comp_name, str(out_target), cwd=APP)

if "--no-send" not in sys.argv:
    print("🚀 6. إرسال الفيديو فوراً عبر تليجرام...")
    sh(sys.executable, "upload.py", *[a for a in sys.argv[1:] if a == "--youtube"])
