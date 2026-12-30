import os
import json
import subprocess
import time
import zipfile
import requests
from pathlib import Path
from google import genai

TOKEN = os.getenv("TELEGRAM_BOT_TOKEN") or ""
CHAT_ID = str(os.getenv("TELEGRAM_CHAT_ID", ""))
GEMINI_KEY = os.getenv("GEMINI_API_KEY")
STATE_FILE = Path(".last_update_id")
TG_UPDATE_JSON = os.getenv("TG_UPDATE_JSON")

BASE = "https://" + "api.telegram.org" + "/bot" + TOKEN

def send_tg(text):
    if TOKEN and CHAT_ID:
        for i in range(0, len(text), 4000):
            try:
                requests.post(f"{BASE}/sendMessage", data={"chat_id": CHAT_ID, "text": text[i:i+4000]})
            except Exception as e:
                print(f"Telegram send error: {e}")

def get_all_repo_files():
    ignore_dirs = {".git", "node_modules", "__pycache__", ".gemini", "out", "build", "dist"}
    allowed_exts = {".py", ".js", ".jsx", ".ts", ".tsx", ".json", ".yml", ".yaml", ".md", ".css", ".html", ".sh", ".txt"}
    context = []
    for p in sorted(Path(".").rglob("*")):
        if any(part in ignore_dirs for part in p.parts):
            continue
        if p.is_file() and p.suffix.lower() in allowed_exts and p.stat().st_size < 100_000:
            try:
                content = p.read_text(encoding="utf-8")
                context.append(f"\n=== FILE: {p.as_posix()} ===\n{content}\n")
            except Exception:
                pass
    return "".join(context)

def get_telegram_updates():
    if TG_UPDATE_JSON:
        try:
            update = json.loads(TG_UPDATE_JSON)
            msgs = []
            m = update.get("message", {})
            if "text" in m: msgs.append(m["text"])
            return msgs, None
        except Exception as e:
            print(f"Error parsing TG_UPDATE_JSON: {e}")
            
    if not TOKEN: return [], None
    # ... (rest of standard polling logic) ...
    return [], None

# ... rest of main logic unchanged ...