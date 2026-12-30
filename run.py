import subprocess, sys
from pathlib import Path

def main():
    print('--- بدء عملية الإنتاج ---')
    print('1. توليد الصوت...')
    subprocess.run(['python', 'voice.py'], check=True)
    print('2. ريندر الفيديو عبر Remotion...')
    subprocess.run(['npx', 'remotion', 'render', 'remotion-video/src/index.js', 'Short', 'out/final.mp4'], cwd='remotion-video', check=True)
    print('3. رفع الفيديو إلى تليجرام...')
    subprocess.run(['python', 'upload.py'], check=True)
    print('--- تم الانتهاء بنجاح ---')

if __name__ == '__main__':
    main()