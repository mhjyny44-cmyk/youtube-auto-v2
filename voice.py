import asyncio, json, math, os, shutil, subprocess, re
from pathlib import Path
import edge_tts

ROOT = Path(__file__).parent
PUB = ROOT / "remotion-video" / "public"
FPS, VOICE = 30, "ar-SA-HamedNeural"

def clean_text(text):
    return re.sub(r'[\u064B-\u0652\u0670\u06D6-\u06ED]', '', text)

async def speak(text, out_path):
    clean = clean_text(text)
    # استخدام ar-SA-HamedNeural مع إعدادات طبيعية
    tts = edge_tts.Communicate(clean, VOICE, rate='+0%', pitch='+0Hz')
    # ... تنفيذ الحفظ بدون تشكيل ...
