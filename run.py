"""python run.py            صناعة وإرسال
python run.py --no-send    صناعة فقط
python run.py --youtube    مع رفع يوتيوب"""
import os, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).parent
APP = ROOT / "remotion-video"
NPX = shutil.which("npx")

def sh(*cmd, cwd=ROOT):
    subprocess.run(cmd, cwd=cwd, check=True)

sh(sys.executable, "voice.py")
sh(sys.executable, "assets_fetcher.py")

music = APP / "public/music.mp3"
if not music.exists():  # نغمة هادئة مولّدة محليًا، بلا حقوق. ضع ملفك بنفس الاسم لتغييرها
    sh("ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
       "aevalsrc=0.5*sin(2*PI*55*t)+0.3*sin(2*PI*82.5*t)+0.2*sin(2*PI*110*t)*sin(2*PI*0.1*t):d=60",
       "-af", "afade=t=in:d=3,afade=t=out:st=57:d=3", str(music))

if not (APP / "node_modules").exists():
    sh(shutil.which("npm"), "install", cwd=APP)
(ROOT / "out").mkdir(exist_ok=True)
for name in ("Long", "Short1", "Short2", "Short3"):
    sh(NPX, "remotion", "render", "src/index.js", name, str(ROOT / "out" / f"{name}.mp4"), cwd=APP)

if "--no-send" not in sys.argv:
    sh(sys.executable, "upload.py", *[a for a in sys.argv[1:] if a == "--youtube"])
