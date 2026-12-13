from PIL import Image, ImageDraw, ImageFilter
from collections import deque
import os

SRC = r'H:/Core/我的博客/site/src/assets/img/maid-sheet.webp'
PNG = r'H:/Core/我的博客/site/src/assets/img/mascot.png'
WEBP = r'H:/Core/我的博客/site/src/assets/img/mascot.webp'
CHK = r'H:/Core/我的博客/shots/mascot-check.png'

im = Image.open(SRC).convert('RGB')
# 取整张左侧三分之一（正面全身），再往四周留出空白边，避免裁掉头发和伸出去的手
front = im.crop((0, 24, 408, 668))
PAD = 6
fw0, fh0 = front.size
canvas = Image.new('RGB', (fw0 + PAD * 2, fh0 + PAD * 2), (255, 255, 255))
canvas.paste(front, (PAD, PAD))
fw, fh = canvas.size

MAG = (255, 0, 255)
for pt in [(0, 0), (fw - 1, 0), (0, fh - 1), (fw - 1, fh - 1), (fw // 2, 0), (0, fh // 2), (fw - 1, fh // 2)]:
    ImageDraw.floodfill(canvas, pt, MAG, thresh=42)

rgba = canvas.convert('RGBA')
px = rgba.load()
for y in range(fh):
    for x in range(fw):
        r, g, b, _ = px[x, y]
        if r == 255 and g == 0 and b == 255:
            px[x, y] = (255, 255, 255, 0)

# 只保留最大连通块，剔掉侧视图/背视图漏进来的碎片
am = rgba.getchannel('A').load()
seen = bytearray(fw * fh)
best = []
for yy in range(fh):
    for xx in range(fw):
        i = yy * fw + xx
        if seen[i] or am[xx, yy] < 8:
            continue
        q = deque([(xx, yy)])
        seen[i] = 1
        comp = []
        while q:
            cx, cy = q.popleft()
            comp.append((cx, cy))
            for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                if 0 <= nx < fw and 0 <= ny < fh:
                    j = ny * fw + nx
                    if not seen[j] and am[nx, ny] >= 8:
                        seen[j] = 1
                        q.append((nx, ny))
        if len(comp) > len(best):
            best = comp
keep = set(best)
for yy in range(fh):
    for xx in range(fw):
        if (xx, yy) not in keep:
            am[xx, yy] = 0
print('largest', len(keep), 'of', fw * fh)

al = rgba.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.5))
rgba.putalpha(al)
box = rgba.getbbox()
print('bbox', box)
rgba = rgba.crop(box)

# 密度裁剪：只保留中间那段连续有内容的列/行，清掉跑进来的标题文字与旁边的视图碎片
def trim_by_density(img, min_count=3):
    w, h = img.size
    a = img.getchannel('A').load()
    cols = [sum(1 for y in range(h) if a[x, y] > 8) for x in range(w)]
    rows = [sum(1 for x in range(w) if a[x, y] > 8) for y in range(h)]

    def run_around(profile, center):
        lo = center
        while lo > 0 and profile[lo - 1] >= min_count:
            lo -= 1
        hi = center
        while hi < len(profile) - 1 and profile[hi + 1] >= min_count:
            hi += 1
        return lo, hi

    cx = max(range(w), key=lambda x: cols[x])
    cy = max(range(h), key=lambda y: rows[y])
    x0, x1 = run_around(cols, cx)
    y0, y1 = run_around(rows, cy)
    return img.crop((x0, y0, x1 + 1, y1 + 1))

rgba = trim_by_density(rgba)
print('trimmed', rgba.size)
h = 780
rgba = rgba.resize((round(rgba.width * h / rgba.height), h), Image.LANCZOS)
rgba.save(PNG, optimize=True)
rgba.save(WEBP, quality=93, method=6)

chk = Image.new('RGB', (rgba.width + 40, rgba.height + 40), (16, 14, 26))
chk.paste(rgba, (20, 20), rgba)
chk.save(CHK)
print('ok', rgba.size, os.path.getsize(PNG), os.path.getsize(WEBP))