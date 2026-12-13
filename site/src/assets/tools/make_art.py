# -*- coding: utf-8 -*-
"""Generates every raster image on the site (hero, 4 work covers, about, favicon).
Palette matches the CSS: violet / cyan / pink on near-black. Pillow only."""
import math, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops

OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img"))
os.makedirs(os.path.join(OUT, "works"), exist_ok=True)

BG      = (7, 7, 12)
VIOLET  = (167, 139, 250)
CYAN    = (34, 211, 238)
PINK    = (244, 114, 182)
INDIGO  = (99, 102, 241)


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def vgrad(size, top, bottom):
    w, h = size
    img = Image.new("RGB", (1, h))
    px = img.load()
    for y in range(h):
        px[0, y] = lerp(top, bottom, y / max(1, h - 1))
    return img.resize(size, Image.BILINEAR)


def glow(size, cx, cy, r, color, strength=1.0):
    """Additive soft light. cx/cy/r are fractions of width."""
    sw = 240
    sh = max(1, int(sw * size[1] / size[0]))
    layer = Image.new("L", (sw, sh), 0)
    d = ImageDraw.Draw(layer)
    steps = 26
    for i in range(steps, 0, -1):
        t = i / steps
        rr = r * sw * t
        a = int(255 * strength * (1 - t) ** 2.4)
        d.ellipse([cx * sw - rr, cy * sh - rr * sh / sw, cx * sw + rr, cy * sh + rr * sh / sw], fill=a)
    layer = layer.filter(ImageFilter.GaussianBlur(8)).resize(size, Image.BILINEAR)
    tint = Image.new("RGB", size, color)
    return Image.composite(tint, Image.new("RGB", size, (0, 0, 0)), layer)


def add(img, layer):
    return ImageChops.add(img, layer)


def noise(img, amount=0.05):
    w, h = img.size
    n = Image.frombytes("L", (w, h), os.urandom(w * h)).convert("RGB")
    return Image.blend(img.convert("RGB"), n, amount)


def vignette(img, strength=0.5):
    w, h = img.size
    sw, sh = 180, max(1, int(180 * h / w))
    m = Image.new("L", (sw, sh), 0)
    d = ImageDraw.Draw(m)
    d.ellipse([-sw * 0.3, -sh * 0.35, sw * 1.3, sh * 1.35], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(20)).resize((w, h), Image.BILINEAR)
    dim = m.point(lambda v: int(120 + (v / 255.0) ** 0.9 * 135))
    return ImageChops.multiply(img, Image.merge("RGB", (dim, dim, dim)))


def bands(draw, size, colors, count=7, amp=0.06, y0=0.25, spread=0.5, w=3, alpha=(30, 120)):
    """Flowing horizontal light bands."""
    W, H = size
    for i in range(count):
        base = H * (y0 + spread * (i / max(1, count - 1)))
        col = colors[i % len(colors)]
        a = int(alpha[0] + (alpha[1] - alpha[0]) * (i / max(1, count - 1)))
        pts = []
        for x in range(0, W + 8, 8):
            t = x / W
            yy = base + math.sin(t * math.pi * 2.2 + i * 0.9) * H * amp + math.sin(t * math.pi * 5.1 + i * 1.7) * H * amp * 0.35
            pts.append((x, yy))
        draw.line(pts, fill=col + (a,), width=w, joint="curve")


def dots_grid(img, cells, color, hi_color, seed_vals, size_hint=None):
    """Rounded dot grid with a few highlighted cells (ledger / grain motif)."""
    W, H = img.size
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cols, rows = cells
    pad_x, pad_y = W * 0.10, H * 0.14
    gap_x = (W - 2 * pad_x) / cols
    gap_y = (H - 2 * pad_y) / rows
    s = min(gap_x, gap_y) * 0.42
    for r in range(rows):
        for c in range(cols):
            x = pad_x + gap_x * (c + 0.5)
            y = pad_y + gap_y * (r + 0.5)
            v = seed_vals[(r * cols + c) % len(seed_vals)]
            col = hi_color if v > 0.86 else color
            a = 210 if v > 0.86 else int(28 + 60 * v)
            d.rounded_rectangle([x - s, y - s, x + s, y + s], radius=s * 0.45, fill=col + (a,))
    layer = layer.filter(ImageFilter.GaussianBlur(gap_x * 0.03))
    return Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")


def contours(img, color, count=26, cx=0.52, cy=0.5):
    W, H = img.size
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i in range(count):
        r = W * (0.06 + i * 0.031)
        a = int(14 + 70 * (1 - i / count) ** 1.6)
        pts = []
        for deg in range(0, 363, 3):
            t = math.radians(deg)
            k = 1 + 0.10 * math.sin(3 * t + i * 0.5) + 0.06 * math.sin(5 * t - i * 0.3)
            pts.append((W * cx + math.cos(t) * r * k * 1.35, H * cy + math.sin(t) * r * k * 0.86))
        d.line(pts, fill=color + (a,), width=2, joint="curve")
    layer = layer.filter(ImageFilter.GaussianBlur(1.2))
    return Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")


def base(size, seed_colors):
    img = vgrad(size, (18, 15, 34), (10, 9, 18))
    W, H = size
    for cx, cy, r, col, s in seed_colors:
        img = add(img, glow(size, cx, cy, r, col, s))
    return img


def finish(img, vig=0.30):
    img = noise(img, 0.035)
    img = vignette(img, vig)
    return img


def save(img, rel):
    img = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    path = os.path.join(OUT, rel)
    img.save(path, quality=88, optimize=True)
    print(rel, img.size, os.path.getsize(path) // 1024, "KB")


def hero():
    size = (2400, 1500)
    img = base(size, [
        (0.18, 0.30, 0.55, VIOLET, 0.50),
        (0.78, 0.22, 0.45, CYAN, 0.42),
        (0.62, 0.85, 0.50, PINK, 0.26),
    ])
    W, H = size
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    bands(ImageDraw.Draw(layer), size, [VIOLET, CYAN, PINK], count=9, amp=0.045, y0=0.22, spread=0.56, w=4, alpha=(18, 90))
    img = Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")
    img = img.filter(ImageFilter.GaussianBlur(0.6))
    save(finish(img, 0.40), "hero.jpg")


def aurora():
    size = (1760, 1210)
    img = base(size, [(0.30, 0.35, 0.70, VIOLET, 0.55), (0.72, 0.62, 0.55, CYAN, 0.45), (0.5, 0.15, 0.5, INDIGO, 0.3)])
    W, H = size
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i in range(6):
        pts = []
        for x in range(0, W + 10, 6):
            t = x / W
            y = H * (0.30 + 0.10 * i) + math.sin(t * 6.0 + i * 0.7) * H * 0.05 + math.sin(t * 13 + i) * H * 0.012
            pts.append((x, y))
        col = [VIOLET, CYAN, PINK, VIOLET, CYAN, PINK][i]
        d.line(pts, fill=col + (150 - i * 16,), width=int(9 - i * 0.9), joint="curve")
    layer = layer.filter(ImageFilter.GaussianBlur(1.2))
    img = Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")
    save(finish(img, 0.28), "works/aurora.jpg")


def ledger():
    size = (1760, 1210)
    img = base(size, [(0.25, 0.25, 0.6, CYAN, 0.35), (0.8, 0.75, 0.55, VIOLET, 0.35)])
    vals = [(math.sin(i * 12.9898) * 43758.5453) % 1 for i in range(240)]
    img = dots_grid(img, (12, 7), CYAN, PINK, vals)
    save(finish(img, 0.28), "works/ledger.jpg")


def atlas():
    size = (1760, 1210)
    img = base(size, [(0.5, 0.45, 0.7, INDIGO, 0.45), (0.5, 0.5, 0.4, CYAN, 0.3)])
    W, H = size
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    bands(ImageDraw.Draw(layer), size, [CYAN, VIOLET], count=4, amp=0.02, y0=0.2, spread=0.62, w=2, alpha=(10, 34))
    img = Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")
    img = contours(img, VIOLET, count=30)
    save(finish(img, 0.28), "works/atlas.jpg")


def grainimg():
    size = (1760, 1210)
    img = base(size, [(0.35, 0.4, 0.65, PINK, 0.42), (0.7, 0.55, 0.55, VIOLET, 0.4)])
    vals = [(math.sin(i * 78.233 + 1.7) * 43758.5453) % 1 for i in range(1600)]
    W, H = size
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i in range(2600):
        x = (math.sin(i * 12.9898) * 43758.5453) % 1 * W
        y = (math.sin(i * 78.233) * 43758.5453) % 1 * H
        v = (math.sin(i * 39.425) * 43758.5453) % 1
        a = int(20 + 90 * v)
        rr = 1.2 + 2.6 * v
        d.ellipse([x, y, x + rr, y + rr], fill=(PINK if v > 0.55 else VIOLET) + (a,))
    layer = layer.filter(ImageFilter.GaussianBlur(0.8))
    img = Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")
    save(finish(img, 0.28), "works/grain.jpg")


def about():
    size = (1000, 1250)
    img = base(size, [(0.5, 0.35, 0.65, VIOLET, 0.5), (0.35, 0.8, 0.5, CYAN, 0.3), (0.75, 0.7, 0.45, PINK, 0.22)])
    img = contours(img, CYAN, count=20, cx=0.5, cy=0.44)
    save(finish(img, 0.34), "about.jpg")


def favicon():
    size = (128, 128)
    img = vgrad(size, (30, 27, 60), (12, 10, 24))
    W, H = size
    img = add(img, glow(size, 0.34, 0.32, 0.5, VIOLET, 0.9))
    img = add(img, glow(size, 0.7, 0.72, 0.45, CYAN, 0.7))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([18, 18, 110, 110], radius=26, outline=(255, 255, 255, 60), width=2)
    path = os.path.join(OUT, "favicon.svg")
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
           '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
           '<stop offset="0" stop-color="#a78bfa"/><stop offset=".55" stop-color="#22d3ee"/>'
           '<stop offset="1" stop-color="#f472b6"/></linearGradient></defs>'
           '<rect width="64" height="64" rx="16" fill="#0b0b14"/>'
           '<rect x="1" y="1" width="62" height="62" rx="15.5" fill="none" stroke="url(#g)" stroke-width="2" opacity=".9"/>'
           '<text x="32" y="42" font-family="Segoe UI,Helvetica,sans-serif" font-size="28" font-weight="800" '
           'text-anchor="middle" fill="url(#g)">Y</text></svg>')
    open(path, "w", encoding="utf-8").write(svg)
    print("favicon.svg")



def tri_grad(size, c1, c2, c3):
    w, h = size
    strip = Image.new("RGB", (1, h))
    px = strip.load()
    for y in range(h):
        t = y / max(1, h - 1)
        if t < 0.5:
            px[0, y] = lerp(c1, c2, t * 2)
        else:
            px[0, y] = lerp(c2, c3, (t - 0.5) * 2)
    return strip.resize(size, Image.BILINEAR)


def about():
    size = (1000, 1250)
    img = base(size, [(0.5, 0.28, 0.75, VIOLET, 0.55), (0.28, 0.82, 0.55, CYAN, 0.30), (0.78, 0.72, 0.45, PINK, 0.20)])
    img = contours(img, CYAN, count=16, cx=0.5, cy=0.40)
    from PIL import ImageFont
    W, H = size
    try:
        big = ImageFont.truetype("C:/Windows/Fonts/msyhbd.ttc", 210)
        small = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 34)
    except Exception:
        big = ImageFont.load_default()
        small = big
    mask = Image.new("L", size, 0)
    md = ImageDraw.Draw(mask)
    md.text((W / 2, H * 0.40), "Juju", font=big, fill=255, anchor="mm")
    grad = tri_grad(size, VIOLET, CYAN, PINK)
    img = Image.composite(grad, img, mask)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([28, 28, W - 28, H - 28], radius=34, outline=(255, 255, 255, 40), width=2)
    cap = "PORTFOLIO  /  EST. 2024"
    tw = d.textlength(cap, font=small)
    d.text(((W - tw) / 2, H * 0.62), cap, font=small, fill=(236, 233, 250))
    d.line([(W * 0.36, H * 0.68), (W * 0.64, H * 0.68)], fill=(255, 255, 255, 70), width=2)
    save(finish(img, 0.34), "about.jpg")


# ---------- 游戏封面 ----------
def game_arcade():
    size = (1600, 1150)
    img = base(size, [(0.3, 0.3, 0.7, VIOLET, 0.42), (0.75, 0.7, 0.6, CYAN, 0.32)])
    W, H = size
    layer = Image.new('RGBA', size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    gap = W * 0.052
    cell = gap * 0.82
    x0 = W * 0.5 - gap * 2.5
    y0 = H * 0.5 - gap * 2.5
    vals = [0, 1, 0, 2, 1, 3, 0, 0, 2, 1, 4, 2, 0, 1, 3, 0]
    cols = {0: (32, 28, 56), 1: (58, 44, 112), 2: (94, 62, 180), 3: (60, 150, 180), 4: (200, 90, 150)}
    for i in range(16):
        cx = x0 + (i % 4) * gap
        cy = y0 + (i // 4) * gap
        v = vals[i]
        d.rounded_rectangle([cx - cell / 2, cy - cell / 2, cx + cell / 2, cy + cell / 2], radius=cell * 0.18, fill=cols[v] + (255,))
    layer = layer.filter(ImageFilter.GaussianBlur(1.2))
    img = Image.alpha_composite(img.convert('RGBA'), layer).convert('RGB')
    save(finish(img, 0.30), 'works/arcade.jpg')


def game_snake():
    size = (1600, 1150)
    img = base(size, [(0.2, 0.75, 0.6, CYAN, 0.32), (0.8, 0.25, 0.55, VIOLET, 0.38)])
    W, H = size
    layer = Image.new('RGBA', size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    path = [(0.18, 0.72), (0.30, 0.72), (0.30, 0.52), (0.46, 0.52), (0.46, 0.34), (0.62, 0.34), (0.62, 0.55), (0.76, 0.55)]
    for i in range(len(path) - 1):
        a = (W * path[i][0], H * path[i][1])
        b = (W * path[i + 1][0], H * path[i + 1][1])
        d.line([a, b], fill=(120, 230, 210, 220), width=int(W * 0.026), joint='curve')
    for i, p in enumerate(path):
        r = W * (0.020 if i < len(path) - 1 else 0.030)
        d.ellipse([W * p[0] - r, H * p[1] - r, W * p[0] + r, H * p[1] + r], fill=(180, 250, 235, 240))
    layer = layer.filter(ImageFilter.GaussianBlur(1.4))
    img = Image.alpha_composite(img.convert('RGBA'), layer).convert('RGB')
    save(finish(img, 0.30), 'works/snake.jpg')


def game_memory():
    size = (1600, 1150)
    img = base(size, [(0.68, 0.35, 0.6, PINK, 0.38), (0.28, 0.68, 0.6, INDIGO, 0.34)])
    W, H = size
    layer = Image.new('RGBA', size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cw, ch, gapx, gapy = W * 0.17, H * 0.26, W * 0.035, H * 0.055
    x0 = W * 0.5 - (cw * 2 + gapx) / 2
    y0 = H * 0.5 - (ch + gapy) / 2
    tones = [(70, 52, 130), (44, 96, 150), (150, 66, 140), (52, 60, 120)]
    for r in range(2):
        for c in range(2):
            x = x0 + c * (cw + gapx)
            y = y0 + r * (ch + gapy)
            d.rounded_rectangle([x, y, x + cw, y + ch], radius=cw * 0.13, fill=tones[r * 2 + c] + (245,))
            d.rounded_rectangle([x + 8, y + 8, x + cw - 8, y + ch - 8], radius=cw * 0.11, outline=(255, 255, 255, 40), width=2)
    layer = layer.filter(ImageFilter.GaussianBlur(1.2))
    img = Image.alpha_composite(img.convert('RGBA'), layer).convert('RGB')
    save(finish(img, 0.30), 'works/memory.jpg')


# ---------- 画廊 ----------
def gallery_piece(name, seed, kind):
    size = (1400, 1750)
    img = base(size, seed)
    W, H = size
    if kind == 'bands':
        layer = Image.new('RGBA', size, (0, 0, 0, 0))
        bands(ImageDraw.Draw(layer), size, [VIOLET, CYAN, PINK], count=14, amp=0.05, y0=0.12, spread=0.8, w=3, alpha=(16, 80))
        img = Image.alpha_composite(img.convert('RGBA'), layer).convert('RGB')
    elif kind == 'grid':
        img = dots_grid(img, (16, 22), VIOLET, PINK, [((i * 37) % 100) / 100 for i in range(64)])
    elif kind == 'contour':
        img = contours(img, CYAN, count=22, cx=0.5, cy=0.46)
    elif kind == 'prism':
        layer = Image.new('RGBA', size, (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        for i in range(9):
            x = W * (0.05 + i * 0.115)
            col = [VIOLET, INDIGO, CYAN, PINK][i % 4]
            d.polygon([(x, 0), (x + W * 0.05, 0), (x + W * 0.05 + W * 0.2, H), (x + W * 0.2, H)], fill=col + (26,))
        layer = layer.filter(ImageFilter.GaussianBlur(6))
        img = Image.alpha_composite(img.convert('RGBA'), layer).convert('RGB')
    elif kind == 'static':
        img = contours(img, VIOLET, count=15, cx=0.52, cy=0.42)
        img = noise(img, 0.085)
    elif kind == 'arc':
        layer = Image.new('RGBA', size, (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        for i in range(18):
            r = W * (0.08 + i * 0.045)
            d.arc([W * 0.5 - r, H * 0.5 - r, W * 0.5 + r, H * 0.5 + r], 200 + i * 2, 340 + i * 2, fill=[VIOLET, CYAN, PINK][i % 3] + (70,), width=3)
        layer = layer.filter(ImageFilter.GaussianBlur(1.5))
        img = Image.alpha_composite(img.convert('RGBA'), layer).convert('RGB')
    save(finish(img, 0.34), 'gallery/' + name + '.jpg')


def gallery():
    os.makedirs(os.path.join(OUT, 'gallery'), exist_ok=True)
    gallery_piece('g1', [(0.3, 0.3, 0.7, VIOLET, 0.5), (0.7, 0.7, 0.5, CYAN, 0.3)], 'bands')
    gallery_piece('g2', [(0.5, 0.2, 0.6, CYAN, 0.35), (0.2, 0.8, 0.5, VIOLET, 0.35)], 'grid')
    gallery_piece('g3', [(0.4, 0.45, 0.65, INDIGO, 0.45)], 'contour')
    gallery_piece('g4', [(0.25, 0.3, 0.6, PINK, 0.3), (0.75, 0.6, 0.6, CYAN, 0.3)], 'prism')
    gallery_piece('g5', [(0.5, 0.5, 0.7, VIOLET, 0.3)], 'static')
    gallery_piece('g6', [(0.5, 0.5, 0.6, PINK, 0.32), (0.3, 0.25, 0.5, CYAN, 0.3)], 'arc')


def avatar():
    from PIL import Image as I
    p = os.path.join(OUT, 'avatar-raw.png')
    if not os.path.exists(p):
        print('no avatar-raw.png, skip')
        return
    im = I.open(p).convert('RGB')
    s = min(im.size)
    im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width + s) // 2, (im.height + s) // 2))
    im = im.resize((560, 560), Image.LANCZOS)
    im.save(os.path.join(OUT, 'avatar.jpg'), quality=90, optimize=True)
    print('avatar.jpg', os.path.getsize(os.path.join(OUT, 'avatar.jpg')) // 1024, 'KB')


hero(); aurora(); ledger(); atlas(); grainimg(); about(); favicon()
def avatar_favicons():
    from PIL import Image as I
    p = os.path.join(OUT, 'avatar-raw.png')
    if not os.path.exists(p):
        print('no avatar-raw.png, skip favicons')
        return
    im = I.open(p).convert('RGB')
    s = min(im.size)
    im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width + s) // 2, (im.height + s) // 2))
    for name, size in (('favicon-512.png', 512), ('apple-touch-icon.png', 180), ('favicon-32.png', 32)):
        ic = im.resize((size, size), Image.LANCZOS).convert('RGBA')
        mask = Image.new('L', (size, size), 0)
        ImageDraw.Draw(mask).ellipse([0, 0, size - 1, size - 1], fill=255)
        ic.putalpha(mask)
        ic.save(os.path.join(OUT, name), optimize=True)
        print(name, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')

game_arcade(); game_snake(); game_memory(); gallery(); avatar(); avatar_favicons()
print('done ->', OUT)
