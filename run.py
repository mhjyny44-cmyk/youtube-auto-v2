import os, subprocess, sys
from pathlib import Path

def main():
    print('--- بدء عملية الإنتاج الكاملة ---')
    Path('out').mkdir(parents=True, exist_ok=True)
    
    print('1. تجهيز ورقة الشخصية والشخصيات الكرتونية...')
    subprocess.run([sys.executable, 'slice_character.py'], check=True)
    
    print('2. هندسة الصوت ومزامنة المشاهد والمؤثرات...')
    subprocess.run([sys.executable, 'voice.py'], check=True)
    
    print('3. ريندر الفيديو عبر Remotion بدقة عالية...')
    subprocess.run(['npx', 'remotion', 'render', 'src/index.js', 'Short', '../out/final.mp4'], cwd='remotion-video', check=True)
    
    print('4. إرسال الفيديو النهائي إلى تليجرام...')
    subprocess.run([sys.executable, 'upload.py'], check=True)
    print('--- تم الإنتاج والإرسال بنجاح تام ---')

if __name__ == '__main__':
    main()
