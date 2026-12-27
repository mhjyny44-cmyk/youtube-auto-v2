"""فحص الفيديو المرجعي واستخراج خصائصه البصرية والصوتية لتطبيقها تلقائياً"""
import os, subprocess
from pathlib import Path

ROOT = Path(__file__).parent
REF_DIR = ROOT / "reference"

def get_reference_info():
    if not REF_DIR.exists():
        return None
    mp4s = sorted(list(REF_DIR.glob("*.mp4")), key=os.path.getmtime)
    if not mp4s:
        return None
    
    ref_file = mp4s[-1]
    info = {"path": str(ref_file), "filename": ref_file.name, "is_vertical": True, "comp": "Short"}
    
    try:
        probe_cmd = [
            "ffprobe", "-v", "error", "-select_streams", "v:0",
            "-show_entries", "stream=width,height,duration,r_frame_rate",
            "-of", "json", str(ref_file)
        ]
        res = subprocess.run(probe_cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        import json
        data = json.loads(res.stdout)
        stream = data.get("streams", [{}])[0]
        w = int(stream.get("width", 1080))
        h = int(stream.get("height", 1920))
        info["width"] = w
        info["height"] = h
        info["is_vertical"] = h >= w
        info["comp"] = "Short" if h >= w else "Long"
    except Exception as e:
        print(f"تنبيه أثناء تحليل الفيديو المرجعي: {e}")
        
    return info

if __name__ == "__main__":
    info = get_reference_info()
    print("نتيجة فحص الفيديو المرجعي:", info)
