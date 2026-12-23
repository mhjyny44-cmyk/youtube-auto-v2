# youtube-auto

## التشغيل عبر GitHub
1. ارفع محتويات المجلد إلى المستودع (تأكد من رفع المجلد المخفي `.github`).
2. من Settings ثم Secrets and variables ثم Actions أضف: `TELEGRAM_BOT_TOKEN`، `TELEGRAM_CHAT_ID`، `PEXELS_API_KEY` (و`POLLINATIONS_API_KEY` اختياري).
3. أنشئ البوت من @BotFather، وأرسل له رسالة أولًا، ثم اعرف رقمك من `https://api.telegram.org/bot<TOKEN>/getUpdates` (الحقل chat.id). لا تشارك التوكن.
4. من تبويب Actions اختر auto-video ثم Run workflow. وبعدها يكفي تعديل `scripts/story.json`.

## محليًا
يلزم Python و Node و ffmpeg: `pip install -r requirements.txt` ثم `python run.py --no-send`

## حقول المشهد
`text` و`query` (بحث إنجليزي) إلزاميان. اختياري: `date`، `highlight` (1 إلى 3 لبداية كل Short)، `map`، `evidence` (ويقبل `image` لصورة تضعها في `remotion-video/public/evidence/`).

## يوتيوب (اختياري)
`pip install google-api-python-client google-auth-oauthlib` وضع `client_secrets.json` ثم `python upload.py --youtube` (محليًا، يفتح المتصفح أول مرة).
المشاريع غير المدققة من جوجل تبقى فيديوهاتها المرفوعة مقفلة على private، لذا انشر يدويًا من ملفات تليجرام.

## ملاحظات
- Remotion مجاني للأفراد والشركات الصغيرة حتى 3 أشخاص.
- لا تستخدم صور الأشخاص إلا إذا كان لك حق استخدامها.
