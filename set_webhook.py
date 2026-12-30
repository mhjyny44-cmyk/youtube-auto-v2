import os
import sys
import requests

TOKEN = os.getenv("TELEGRAM_BOT_TOKEN") or ""
WEBHOOK_URL = "https://hidden-silence-0a49.mhjyny44.workers.dev"

if not TOKEN:
    print("❌ خطأ: TELEGRAM_BOT_TOKEN غير موجود في متغيرات البيئة.")
    sys.exit(1)

api_url = f"https://api.telegram.org/bot{TOKEN}/setWebhook?url={WEBHOOK_URL}"
try:
    res = requests.get(api_url, timeout=10)
    print(f"✅ استجابة تليجرام: {res.text}")
except Exception as e:
    print(f"❌ تعذر تفعيل الويب هوك: {e}")
    sys.exit(1)
