"""python run.py            صناعة وإرسال الفيديو الطويل + 3 مقاطع Shorts
python run.py --no-send    صناعة فقط
python run.py --youtube    مع رفع يوتيوب"""
import os, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).parent
APP = ROOT / "remotion-video"
NPX = shutil.which("npx")

def sh(*cmd, cwd=ROOT):
    subprocess.run(cmd, cwd=cwd, check=True)

sh(sys.executable, "slice_character.py")
sh(sys.executable, "voice.py")
sh(sys.executable, "assets_fetcher.py")

music = APP / "public/music.mp3"
if not music.exists():
    sh("ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
       "aevalsrc=0.5*sin(2*PI*55*t)+0.3*sin(2*PI*82.5*t)+0.2*sin(2*PI*110*t)*sin(2*PI*0.1*t):d=60",
       "-af", "afade=t=in:d=3,afade=t=out:st=57:d=3", str(music))

if not (APP / "node_modules").exists():
    sh(shutil.which("npm"), "install", cwd=APP)
    
(ROOT / "out").mkdir(exist_ok=True)

# ريندر الفيديو الطويل الأساسي
print("🎬 جاري ريندر الفيديو الطويل (Long.mp4)...")
sh(NPX, "remotion", "render", "src/index.js", "Long", str(ROOT / "out" / "Long.mp4"), cwd=APP)

# ريندر مقاطع الريلز والشورتس الثلاثة المحددة بدقة
for n in [1, 2, 3]:
    print(f"🎬 جاري ريندر المقطع القصير العمودي (Short{n}.mp4)...")
    sh(NPX, "remotion", "render", "src/index.js", f"Short{n}", str(ROOT / "out" / f"Short{n}.mp4"), cwd=APP)

if "--no-send" not in sys.argv:
    sh(sys.executable, "upload.py", *[a for a in sys.argv[1:] if a == "--youtube"])
