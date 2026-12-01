# -*- coding: utf-8 -*-
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
_FC = {}
def font(p, sz):
    k = (p, sz)
    if k not in _FC: _FC[k] = ImageFont.truetype(p, sz)
    return _FC[k]
def mathit(c):
    if c == 'h': return '\U0001d4ee'[0] if False else '\u210e'
    if c.isupper(): return chr(0x1D434 + ord(c) - 65)
    return chr(0x1D44E + ord(c) - 97)
def draw_line(text, fam, sz, spaced=False, rng=random):
    """returns L image (white bg, black text) with one char per symbol laid out."""
    name, up, it = fam
    fu = font(up, sz); fi = None
    if it == 'MATH': fi = fu
    elif it: fi = font(it, sz)
    adv = int(sz * 0.75)
    W = adv * len(text) * 2 + 100
    im = Image.new('L', (int(W), int(sz * 2.4)), 255); d = ImageDraw.Draw(im); x = 40
    for ch in text:
        if ch.isalpha() and ch.isascii() and fi is not None:
            g = mathit(ch) if it == 'MATH' else ch; f = fi
        else: g = ch; f = fu
        d.text((x, sz * 0.6), g, font=f, fill=0)
        w = f.getlength(g)
        gap = 0.06 * sz + rng.random() * 0.14 * sz
        x += max(int(sz * 0.3), int(w + gap))
        if spaced and ch in '+-=<>,': x += int(sz * 0.22)
        if spaced and ch == '=' : x += int(sz * 0.0)
    return im
def post(im, blur=0, noise=0, rot=0, fg=None, bg=None, invert=False, jpeg=0, rng=None):
    a = np.array(im).astype(float) / 255.0   # 1 = bg, 0 = ink
    if rot: a = np.array(Image.fromarray((a * 255).astype(np.uint8)).rotate(rot, fillcolor=255, resample=Image.BILINEAR)).astype(float) / 255
    if blur: a = np.array(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur))).astype(float) / 255
    fg = np.array(fg if fg is not None else (0, 0, 0), float); bg = np.array(bg if bg is not None else (255, 255, 255), float)
    rgb = bg[None, None, :] * a[..., None] + fg[None, None, :] * (1 - a[..., None])
    if invert: rgb = 255 - rgb
    if noise: rgb = rgb + np.random.normal(0, noise, rgb.shape)
    out = Image.fromarray(rgb.clip(0, 255).astype(np.uint8))
    if jpeg:
        import io
        b = io.BytesIO(); out.save(b, 'JPEG', quality=jpeg); out = Image.open(io.BytesIO(b.getvalue())).convert('RGB')
    return np.array(out.convert('L'))
