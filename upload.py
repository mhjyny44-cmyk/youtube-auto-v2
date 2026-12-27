"""إرسال الفيديو إلى تليجرام، ورفع اختياري إلى يوتيوب (private)"""
import json, os, subprocess, sys
from pathlib import Path
import requests

ROOT = Path(__file__).parent
OUT = ROOT / "out"

STORY = json.loads((ROOT / "scripts/story.json").read_text(encoding="utf-8"))

def fit(path, limit_mb=48):
    """تليجرام يقبل من البوت 50MB كحد أقصى، فنضغط الملف الأكبر"""
    if path.stat().st_size <= limit_mb * 1024 * 1024:
        return path
    seconds = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                             "-of", "csv=p=0", str(path)]))
    kbps = int(limit_mb * 8 * 1024 * 0.92 / seconds) - 128
    small = path.with_name(path.stem + "_tg.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-c:v", "libx264", "-b:v", f"{kbps}k",
                    "-maxrate", f"{kbps}k", "-bufsize", f"{kbps*2}k", "-c:a", "aac", "-b:a", "128k",
                    "-movflags", "+faststart", str(small)], check=True)
    return small

def get_videos():
    candidates = [OUT / "Short.mp4", OUT / "Long.mp4"]
    found = [p for p in candidates if p.exists()]
    if not found:
        found = list(OUT.glob("*.mp4"))
    return found

def send_telegram():
    token, chat = os.getenv("TELEGRAM_BOT_TOKEN"), os.getenv("TELEGRAM_CHAT_ID")
    if not token or not chat:
        raise SystemExit("أضف TELEGRAM_BOT_TOKEN و TELEGRAM_CHAT_ID")
    files = get_videos()
    if not files:
        print("لا توجد ملفات فيديو مرندرة لإرسالها.")
        return
    for path in files:
        video = fit(path)
        with open(video, "rb") as f:
            try:
                r = requests.post(f"https://api.telegram.org/bot{token}/sendVideo",
                                  data={"chat_id": chat, "supports_streaming": True,
                                        "caption": f"{STORY['title']} — {path.stem}"},
                                  files={"video": f}, timeout=600)
                ok = r.json().get("ok")
                reason = r.json().get("description")
            except requests.RequestException as err:
                ok, reason = False, type(err).__name__
        if not ok:
            raise SystemExit(f"فشل إرسال {path.name}: {reason}")
        print("أُرسل", path.name)

def upload_youtube():
    """اختياري: pip install google-api-python-client google-auth-oauthlib"""
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    scopes = ["https://www.googleapis.com/auth/youtube.upload"]
    token = ROOT / "token.json"
    creds = Credentials.from_authorized_user_file(token, scopes) if token.exists() else None
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())
    if not creds or not creds.valid:
        creds = InstalledAppFlow.from_client_secrets_file(ROOT / "client_secrets.json", scopes).run_local_server(port=0)
    token.write_text(creds.to_json())
    yt = build("youtube", "v3", credentials=creds)
    for path in get_videos():
        suffix = "" if path.stem == "Long" else f" #Shorts"
        body = {"snippet": {"title": STORY["title"][:100 - len(suffix)] + suffix,
                            "description": STORY["description"], "tags": STORY["tags"], "categoryId": "24"},
                "status": {"privacyStatus": "private", "selfDeclaredMadeForKids": False}}
        yt.videos().insert(part="snippet,status", body=body,
                           media_body=MediaFileUpload(str(path), resumable=True)).execute()
        print("رُفع", path.name)

if __name__ == "__main__":
    send_telegram()
    if "--youtube" in sys.argv:
        upload_youtube()
