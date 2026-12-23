# -*- coding: utf-8 -*-
"""Printed-expression recognizer (reference implementation; scan.js is its twin)."""
import re
import numpy as np
from scipy import ndimage as ndi

G = 14

def otsu(gray):
    h = np.bincount(gray.ravel(), minlength=256).astype(float)
    tot = h.sum(); sumB = wB = 0.0; mx = 0.0; th = 128
    sm = (np.arange(256) * h).sum()
    for t in range(256):
        wB += h[t]
        if wB == 0: continue
        wF = tot - wB
        if wF == 0: break
        sumB += t * h[t]
        mB = sumB / wB; mF = (sm - sumB) / wF
        v = wB * wF * (mB - mF) ** 2
        if v > mx: mx = v; th = t
    return th

def binarize(gray):
    gray = gray.astype(np.uint8)
    th = otsu(gray)
    dark = gray <= th
    if dark.mean() > 0.5: dark = ~dark   # light text on dark background
    return dark

def components(a):
    lab, n = ndi.label(a, structure=np.ones((3, 3)))
    bb = []
    for s in ndi.find_objects(lab):
        bb.append([s[1].start, s[0].start, s[1].stop, s[0].stop])
    bb.sort()
    return bb

def merge(bb):
    out = []
    for b in bb:
        if out:
            o = out[-1]
            ov = min(b[2], o[2]) - b[0]
            if b[0] < o[2] - 1 and ov > 0.5 * min(b[2] - b[0], o[2] - o[0]):
                out[-1] = [min(o[0], b[0]), min(o[1], b[1]), max(o[2], b[2]), max(o[3], b[3])]
                continue
        out.append(list(b))
    return out

def wmat(s):
    W = np.zeros((G, s))
    step = s / G
    for i in range(G):
        a, b = i * step, (i + 1) * step
        for k in range(int(a), min(s, int(np.ceil(b)))):
            W[i, k] = max(0.0, min(b, k + 1) - max(a, k)) / step
    return W

_WC = {}
def feat(a, b, lt, lb):
    x0, y0, x1, y1 = b
    c = a[y0:y1, x0:x1].astype(float)
    h, w = c.shape; s = max(h, w)
    p = np.zeros((s, s)); oy = (s - h) // 2; ox = (s - w) // 2
    p[oy:oy + h, ox:ox + w] = c
    if s not in _WC: _WC[s] = wmat(s)
    W = _WC[s]
    f = (W @ p @ W.T).ravel()
    span = max(1.0, lb - lt)
    return f, [min(w / h, 6.0) * 1.5, ((y0 + y1) / 2.0 - lt) / span * 2, h / span * 2]

def lineref(bb):
    mh = max(b[3] - b[1] for b in bb)
    big = [b for b in bb if (b[3] - b[1]) >= 0.6 * mh]
    bots = sorted(b[3] for b in big); hs = sorted(b[3] - b[1] for b in big)
    lb = bots[len(bots) // 2]; hm = hs[len(hs) // 2]
    return lb - hm, lb

def segment(gray):
    a = binarize(gray)
    bb = components(a)
    if not bb: return a, [], (0, 0)
    mh = max(b[3] - b[1] for b in bb)
    keep = [b for b in bb if (b[3] - b[1]) * (b[2] - b[0]) >= (0.06 * mh) ** 2 * 1.0 or max(b[3] - b[1], b[2] - b[0]) >= 0.25 * mh]
    bb = merge(keep)
    return a, bb, lineref(bb) if bb else (0, 0)

CAPPEN = 1.0  # same as scan.js: a capital must beat the lowercase twin by this factor
_PEN = {}
def _pen(L):
    k = id(L)
    if k not in _PEN:
        _PEN.clear(); _PEN[k] = np.array([CAPPEN if (c.isascii() and c.isupper()) else 1.0 for c in L])
    return _PEN[k]

def classify(bank, f, ex):
    V, E, L = bank
    d = ((V - f) ** 2).sum(1) + 4.0 * ((E - np.array(ex)) ** 2).sum(1)
    d = d * _pen(L)
    return L[int(d.argmin())]

AMBIG = set('cosvwxzpuky')   # letters whose capital has the same shape, only size differs
ASC = set('bdfhklt0123456789ABDEFGHJLMNQRTUY()[]')

def case_fix(labels, bb):
    """Capital twins (x/X, s/S ...) differ only in size: use the line's tall-glyph height as the reference.
    With no tall reference in the line the lowercase wins (math default)."""
    hs = [b[3] - b[1] for b in bb]
    ref = [h for c, h in zip(labels, hs) if c in ASC and not (c.isupper() and c.lower() in AMBIG)]
    top = max(ref) if ref else None
    out = []
    for c, h in zip(labels, hs):
        if c.isupper() and c.lower() in AMBIG:
            if top is None or h < 0.88 * top: c = c.lower()
        out.append(c)
    for i, c in enumerate(out):   # a lone I is the digit one / letter l, unless it sits among capitals
        if c == 'I':
            nb = [out[j] for j in (i - 1, i + 1) if 0 <= j < len(out)]
            if not any(n.isupper() and n.isascii() for n in nb): out[i] = 'l'
    return out

def dot_fix(labels, bb, lt, lb):
    """A small dot is decimal point only when it sits on the baseline; raised it is the multiplication dot."""
    out = []
    for c, b in zip(labels, bb):
        if c in '.*' and (b[3] - b[1]) < 0.3 * (lb - lt):
            c = '*' if b[3] < lb - 0.12 * (lb - lt) else '.'
        out.append(c)
    return out

def read(gray, bank):
    a, bb, (lt, lb) = segment(gray)
    lab = []
    for b in bb:
        f, ex = feat(a, b, lt, lb)
        lab.append(classify(bank, f, ex))
    return ''.join(case_fix(dot_fix(lab, bb, lt, lb), bb))

def fixup(s):
    """context fixes: l/1, o/0, sin"""
    s = s.replace('\u00f7', '/')
    s = s.replace('sln', 'sin')
    out = list(s)
    n = len(out)
    for i, c in enumerate(out):
        p = out[i - 1] if i else ''
        q = s[i + 1] if i + 1 < n else ''
        if c == 'l' and q not in ('n', 'o'):
            out[i] = '1'
        elif c in 'oO' and p.isdigit() and (q.isdigit() or q in ('', '.', ')', '+', '-', '*', '/', '=')):
            out[i] = '0'
    r = ''.join(out)
    # علامة الأس بتتقرا A أو = في بعض الخطوط: xA2 و x=2
    r = re.sub(r'(?<=[A-Za-z0-9)])A(?=[0-9(])', '^', r)
    if r.count('=') >= 2 and ',' not in r and ';' not in r:
        i = r.find('=')
        if i > 0 and re.match(r'[A-Za-z0-9)]$', r[i - 1]) and i + 1 < len(r) and re.match(r'[0-9(-]', r[i + 1]):
            r = r[:i] + '^' + r[i + 1:]
    # قوس فاتح ضايع: f(x) بتيجي fx)
    if r.count(')') > r.count('('):
        r = re.sub(r'\b([fgh])([a-zA-Z0-9])\)', r'\1(\2)', r)
    return r
