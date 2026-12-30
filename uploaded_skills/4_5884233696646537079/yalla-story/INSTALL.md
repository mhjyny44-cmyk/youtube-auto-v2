# التثبيت والاستخدام / Install and use
**في Claude:** ارفع ملف `yalla-story.skill` في المحادثة واكتب: Save this skill. بعدها افتح محادثة جديدة واكتب /yalla-story وارفع الصوت مع السكربت.

**In Claude:** upload `yalla-story.skill` in a chat and write "Save this skill". Then open a new chat, type /yalla-story and add your voiceover and script. Settings > Capabilities > "Create and edit files" must be on, with network access for packages.

**On a computer:** Node 18+, Python 3.10+ and ffmpeg.
```
bash scripts/setup.sh light
python3 scripts/align.py projects/my_video my_voice.mp3
bash scripts/build.sh projects/my_video my_video
```
