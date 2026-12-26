"""تشغيل خط إنتاج فيديو موشن خام (تجهيز المؤثرات الصوتية، معالجة الصوت، ريندر، وإرسال Long.mp4)"""
import os, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).parent
APP = ROOT / "remotion-video"
PUB = APP / "public"
SFX_DIR = PUB / "sfx"
NPX = shutil.which("npx")

def sh(*cmd, cwd=ROOT):
    subprocess.run(cmd, cwd=cwd, check=True)

def create_sfx():
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    effects = {
        "alert.mp3": "aevalsrc=0.5*sin(2*PI*880*t)*exp(-10*t)+0.4*sin(2*PI*1760*t)*exp(-12*t):d=0.35",
        "whoosh.mp3": "anoisesrc=d=0.3:c=pink:r=44100:a=0.5,lowpass=f=1200,afade=t=in:d=0.05,afade=t=out:st=0.15:d=0.15",
        "lock.mp3": "aevalsrc=0.6*sin(2*PI*180*t)*exp(-20*t)+0.3*sin(2*PI*360*t)*exp(-25*t):d=0.25",
        "shield.mp3": "aevalsrc=0.4*sin(2*PI*523.25*t)*exp(-6*t)+0.3*sin(2*PI=659.25*t)*exp(-7*t)+0.3*sin(2*PI*783.99*t)*exp(-8*t):d=0.5"
    }
    for fname, lavfi in effects.items():
        out_f = SFX_DIR / fname
        if not out_f.exists():
            sh("ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", lavfi, "-c:a", "libmp3lame", "-b:a", "128k", str(out_f))

print("🎨 1. معالجة وتجهيز وضعيات شخصية الشاص...")
sh(sys.executable, "slice_character.py")

print("🔊 2. هندسة المؤثرات الصوتية الحقيقية (SFX)... ")
create_sfx()

print("🎙️ 3. توليد الصوت البشري المتصل وضبط الكابشن المضيء...")
sh(sys.executable, "voice.py")

music = PUB / "music.mp3"
if not music.exists():
    sh("ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
       "aevalsrc=0.25*sin(2*PI*65*t)+0.15*sin(2*PI*97.5*t)+0.10*sin(2*PI*130*t)*sin(2*PI*0.1*t):d=60",
       "-af", "afade=t=in:d=2,afade=t=out:st=56:d=4", "-c:a", "libmp3lame", "-b:a", "192k", str(music))

if not (APP / "node_modules").exists():
    sh(shutil.which("npm"), "install", cwd=APP)
    
(ROOT / "out").mkdir(exist_ok=True)

print("🎬 4. جاري ريندر فيديو موشن خام النهائي (Long.mp4)... ")
sh(NPX, "remotion", "render", "src/index.js", "Long", str(ROOT / "out" / "Long.mp4"), cwd=APP)

if "--no-send" not in sys.argv:
    print("🚀 5. إرسال الفيديو فوراً عبر تليجرام...")
    sh(sys.executable, "upload.py", *[a for a in sys.argv[1:] if a == "--youtube"])
