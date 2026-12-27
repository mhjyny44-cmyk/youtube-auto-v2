import os, shutil
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).parent
PUB = ROOT / "remotion-video" / "public"

def make_transparent(im, threshold=230):
    im = im.convert("RGBA")
    pix = im.load()
    w, h = im.size
    
    visited = bytearray(w * h)
    stack = []
    
    def is_bg(x, y):
        r, g, b, a = pix[x, y]
        return r >= threshold and g >= threshold and b >= threshold

    for x in range(w):
        if is_bg(x, 0):
            stack.append((x, 0))
            visited[0 * w + x] = 1
        if is_bg(x, h - 1):
            stack.append((x, h - 1))
            visited[(h - 1) * w + x] = 1
            
    for y in range(h):
        if is_bg(0, y) and not visited[y * w + 0]:
            stack.append((0, y))
            visited[y * w + 0] = 1
        if is_bg(w - 1, y) and not visited[y * w + (w - 1)]:
            stack.append((w - 1, y))
            visited[y * w + (w - 1)] = 1
            
    while stack:
        cx, cy = stack.pop()
        pix[cx, cy] = (0, 0, 0, 0)
        for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            nx, ny = cx + dx, cy + dy
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx] and is_bg(nx, ny):
                    visited[idx] = 1
                    stack.append((nx, ny))

    return im

def slice_sheet(img_path):
    print(f"جاري معالجة وتقطيع ورقة الشخصيات: {img_path.name}")
    im = Image.open(img_path)
    w, h = im.size
    
    cw = w // 3
    ch = h // 2
    
    grid = [
        ("char_point.png", 0, 0),
        ("char_shock.png", 1, 0),
        ("char_think.png", 2, 0),
        ("char_angry.png", 0, 1),
        ("char_explain.png", 1, 1),
        ("character.png", 2, 1),
    ]
    
    for filename, col, row in grid:
        box = (col * cw, row * ch, (col + 1) * cw, (row + 1) * ch)
        cell = im.crop(box)
        cell_transparent = make_transparent(cell)
        out_path = PUB / filename
        cell_transparent.save(out_path, "PNG")
        print(f"✅ تم استخراج وحفظ: {filename}")

def generate_vector_avatar(path):
    im = Image.new("RGBA", (400, 600), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    # رسم سيارة الشاص والشخصية بشكل هندسي جميل وأنيق كاحتياط
    draw.rectangle([60, 380, 340, 520], fill="#b45309", outline="#f59e0b", width=4)
    draw.ellipse([80, 480, 150, 550], fill="#1c1917", outline="#78716c", width=4)
    draw.ellipse([250, 480, 320, 550], fill="#1c1917", outline="#78716c", width=4)
    draw.polygon([(140, 380), (180, 300), (280, 300), (310, 380)], fill="#1e293b", outline="#f59e0b", width=3)
    # الشخصية بملامح كرتونية عربية
    draw.ellipse([180, 210, 260, 290], fill="#d97706")
    draw.ellipse([170, 190, 270, 240], fill="#dc2626")
    im.save(path, "PNG")

def main():
    PUB.mkdir(parents=True, exist_ok=True)
    target = None
    candidates = [
        PUB / "image_bbddb9a3.jpg",
        *list(PUB.glob("image_*.jpg")),
        *list(PUB.glob("*character*.jpg")),
        *list(PUB.glob("*sheet*.jpg")),
    ]
    for c in candidates:
        if c.exists() and c.is_file():
            target = c
            break
            
    if target:
        slice_sheet(target)

    poses = ["char_point.png", "char_shock.png", "char_think.png", "char_angry.png", "char_explain.png", "character.png"]
    fallback = next((PUB / p for p in poses if (PUB / p).exists() and (PUB / p).stat().st_size > 0), None)
    for p in poses:
        dest = PUB / p
        if not dest.exists() or dest.stat().st_size == 0:
            if fallback:
                shutil.copy(fallback, dest)
            else:
                generate_vector_avatar(dest)
                fallback = dest

if __name__ == "__main__":
    main()
