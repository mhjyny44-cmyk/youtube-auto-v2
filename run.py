"""تشغيل خط إنتاج فيديو موشن خام (تحميل المهارة، معالجة الصوت، ريندر، وإرسال Long.mp4)"""
import os, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).parent
APP = ROOT / "remotion-video"
NPX = shutil.which("npx")

def sh(*cmd, cwd=ROOT):
    subprocess.run(cmd, cwd=cwd, check=True)

print("📥 1. التحقق من تحميل مهارة موشن خام والدليل...")
sh(sys.executable, "download_khaam.py")

print("🎨 2. معالجة وتجهيز وضعيات شخصية الشاص...")
sh(sys.executable, "slice_character.py")

print("🎙️ 3. توليد الصوت البشري المتصل وضبط الكابشن المضيء...")
sh(sys.executable, "voice.py")

print("📹 4. جلب مقاطع التوثيق الحقيقية...")
sh(sys.executable, "assets_fetcher.py")

music = APP / "public/music.mp3"
if not music.exists():
    sh("ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
       "aevalsrc=0.4*sin(2*PI*55*t)+0.25*sin(2*PI*82.5*t)+0.15*sin(2*PI*110*t)*sin(2*PI*0.1*t):d=60",
       "-af", "afade=t=in:d=2,afade=t=out:st=56:d=4", str(music))

if not (APP / "node_modules").exists():
    sh(shutil.which("npm"), "install", cwd=APP)
    
(ROOT / "out").mkdir(exist_ok=True)

print("🎬 5. جاري ريندر فيديو الاختبار المعتمد على موشن خام (Long.mp4)... ")
sh(NPX, "remotion", "render", "src/index.js", "Long", str(ROOT / "out" / "Long.mp4"), cwd=APP)

if "--no-send" not in sys.argv:
    print("🚀 6. إرسال الفيديو فوراً عبر تليجرام...")
    sh(sys.executable, "upload.py", *[a for a in sys.argv[1:] if a == "--youtube"])
