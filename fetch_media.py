"""وحدة وسائط موشن خام المحلية (ملغى الاعتماد على مواقع الصور الخارجية بالكامل)"""
import json
from pathlib import Path

ROOT = Path(__file__).parent
STORY_FILE = ROOT / "scripts" / "story.json"

def main():
    # النظام الآن يعتمد كلياً على محرك الستيكمان والكوميك 2D المرسوم بالكود في Video.jsx
    print("🎨 نظام الستيكمان والكوميك 2D بالكود مفعّل: لا حاجة لتحميل صور خارجية.")

if __name__ == "__main__":
    main()
