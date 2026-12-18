"""Draws the app icon + splash source images into assets/ (used by @capacitor/assets)
and the in-app logo into www/img/. Run: python scripts/make_icons.py"""
import math, os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = 'C:/Windows/Fonts/seguibl.ttf' if os.path.exists('C:/Windows/Fonts/seguibl.ttf') else None
INDIGO_TOP, INDIGO_BOT = (99, 102, 241), (55, 48, 163)
SUN = (252, 209, 22)

def gradient(size):
    img = Image.new('RGB', (size, size))
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / (size - 1)
        d.line([(0, y), (size, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(INDIGO_TOP, INDIGO_BOT)))
    return img

def sun(d, cx, cy, r):
    # Philippine-flag style sun: disc + 8 rays
    for i in range(8):
        a = math.pi / 4 * i
        w = r * 0.32
        tip = (cx + math.cos(a) * r * 1.9, cy + math.sin(a) * r * 1.9)
        l = (cx + math.cos(a + 1.5708) * w, cy + math.sin(a + 1.5708) * w)
        rr = (cx + math.cos(a - 1.5708) * w, cy + math.sin(a - 1.5708) * w)
        d.polygon([l, tip, rr], fill=SUN)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=SUN)

def mark(size, scale=1.0):
    """Transparent layer: speech bubble with ¡Hola! and a sun. scale shrinks it into the adaptive safe zone."""
    S = size * 4  # supersample
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    c = S / 2
    bw, bh = S * 0.72 * scale, S * 0.46 * scale
    x0, y0 = c - bw / 2, c - bh / 2 - S * 0.03 * scale
    shadow = (40, 34, 120, 110)
    off = S * 0.022 * scale
    d.rounded_rectangle([x0, y0 + off, x0 + bw, y0 + bh + off], radius=bh * 0.36, fill=shadow)
    d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=bh * 0.36, fill=(255, 255, 255, 255))
    # tail
    tx = x0 + bw * 0.26
    d.polygon([(tx, y0 + bh - 2), (tx + bw * 0.16, y0 + bh - 2), (tx - bw * 0.04, y0 + bh + bh * 0.30)], fill=(255, 255, 255, 255))
    font = ImageFont.truetype(FONT, int(bh * 0.40)) if FONT else ImageFont.load_default()
    text = '¡Hola!'
    box = d.textbbox((0, 0), text, font=font)
    tw, th = box[2] - box[0], box[3] - box[1]
    d.text((c - tw / 2 - box[0], y0 + bh / 2 - th / 2 - box[1]), text, font=font, fill=(79, 70, 229, 255))
    sun(d, x0 + bw * 0.97, y0 + bh * 0.02, bh * 0.15)
    return img.resize((size, size), Image.LANCZOS)

def save(img, *parts):
    p = os.path.join(ROOT, *parts)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    img.save(p)
    print('wrote', os.path.relpath(p, ROOT))

full = gradient(1024).convert('RGBA')
full.alpha_composite(mark(1024))
save(full.convert('RGB'), 'assets', 'icon-only.png')
save(gradient(1024), 'assets', 'icon-background.png')
save(mark(1024, scale=0.66), 'assets', 'icon-foreground.png')

for name, bg in (('splash.png', (238, 242, 255)), ('splash-dark.png', (15, 14, 36))):
    sp = Image.new('RGBA', (2732, 2732), bg + (255,))
    logo = full.resize((620, 620), Image.LANCZOS)
    m = Image.new('L', (620, 620), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, 619, 619], radius=150, fill=255)
    sp.paste(logo, ((2732 - 620) // 2, (2732 - 620) // 2), m)
    save(sp.convert('RGB'), 'assets', name)

# in-app logo (rounded)
logo = full.resize((384, 384), Image.LANCZOS)
m = Image.new('L', (384, 384), 0)
ImageDraw.Draw(m).rounded_rectangle([0, 0, 383, 383], radius=96, fill=255)
logo.putalpha(m)
save(logo, 'www', 'img', 'logo.png')
