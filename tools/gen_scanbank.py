# -*- coding: utf-8 -*-
"""Build app/src/main/assets/scanbank.json from open fonts (only derived numbers ship)."""
import glob, random, json, base64, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.cluster.vq import kmeans2
sys.path.insert(0, os.path.dirname(__file__))
import scanlib as S
random.seed(5); np.random.seed(5)
SYMS = list('0123456789+-*/=().,xyzabcdefghijklmnopqrstuvw') + ['×', '÷', '−', '·']
LAB = {'×': '*', '·': '*', '−': '-', '÷': '÷'}
def lab(c): return LAB.get(c, c)
def fontlist():
    pats = ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',
            '/usr/share/fonts/truetype/liberation*/LiberationSerif-Regular.ttf', '/usr/share/fonts/truetype/liberation*/LiberationSans-Regular.ttf',
            '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf', '/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf',
            '/usr/share/fonts/truetype/ubuntu/Ubuntu-R.ttf', '/usr/share/fonts/truetype/gentium*/*R*.ttf', '/usr/share/fonts/opentype/linux-libertine/LinLibertine_R.otf',
            '/usr/share/texmf/fonts/opentype/public/lm/lmroman10-regular.otf', '/usr/share/texmf/fonts/opentype/public/lm/lmroman12-regular.otf', '/usr/share/texmf/fonts/opentype/public/lm/lmmono10-regular.otf',
            '/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyreheros-regular.otf', '/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyretermes-regular.otf', '/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyrepagella-regular.otf',
            '/usr/share/fonts/truetype/droid/DroidSans.ttf', '/usr/share/fonts/truetype/crosextra/Caladea-Regular.ttf', '/usr/share/fonts/truetype/quicksand/Quicksand-Regular.ttf']
    fs = []
    for p in pats: fs += glob.glob(p)
    return sorted(set(fs))
TEST_PAT = ('Carlito', 'LiberationSans-Regular', 'DejaVuSans.ttf', 'FreeSans')
def render(text, font, sz, blur=0, noise=0, rot=0):
    f = ImageFont.truetype(font, sz)
    adv = int(sz * 0.75)
    im = Image.new('L', (adv * len(text) + 80, int(sz * 2.2)), 255)
    d = ImageDraw.Draw(im); x = 40
    for ch in text:
        d.text((x, sz * 0.5), ch, font=f, fill=0)
        x += max(adv, int(f.getlength(ch) * 1.12) + 2)
    if rot: im = im.rotate(rot, fillcolor=255, resample=Image.BILINEAR)
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    a = np.array(im).astype(float)
    if noise: a = a + np.random.normal(0, noise, a.shape)
    return a.clip(0, 255).astype(np.uint8)
def sample_strings(n):
    out = []
    for _ in range(n):
        L = random.randint(4, 9); out.append(''.join(random.choice(SYMS) for _ in range(L)))
    return out
def collect(fonts, nstr, aug=True):
    X = []; E = []; Y = []
    for fi, font in enumerate(fonts):
        for s in sample_strings(nstr):
            sz = random.choice([26, 32, 40, 52, 64]) if aug else 48
            bl = random.choice([0, 0, 0.6, 1.0]) if aug else 0
            nz = random.choice([0, 0, 12, 20]) if aug else 0
            rot = random.choice([0, 0, 1.5, -1.5]) if aug else 0
            try: g = render(s, font, sz, bl, nz, rot)
            except Exception: continue
            a, bb, (lt, lb) = S.segment(g)
            if len(bb) != len(s): continue
            for b, c in zip(bb, s):
                f, ex = S.feat(a, b, lt, lb); X.append(f); E.append(ex); Y.append(lab(c))
    return np.array(X), np.array(E), np.array(Y)
def build(K=22):
    allf = fontlist(); train = [f for f in allf if not any(t in f for t in TEST_PAT)]
    print(len(allf), 'fonts', len(train), 'train'); sys.stdout.flush()
    X, E, Y = collect(train, 260)
    print('samples', X.shape); sys.stdout.flush()
    V = []; EE = []; L = []
    for c in sorted(set(Y)):
        m = Y == c; Z = np.hstack([X[m], E[m] * 0.0]); k = min(K, max(1, m.sum() // 4))
        if k == 1: cen = Z.mean(0, keepdims=True); lbl = np.zeros(m.sum(), int)
        else: cen, lbl = kmeans2(Z, k, minit='++', seed=3)
        for j in range(len(cen)):
            sel = lbl == j
            if not sel.any(): continue
            V.append(X[m][sel].mean(0)); EE.append(E[m][sel].mean(0)); L.append(c)
    return np.array(V), np.array(EE), ''.join(L), len(train)
def export(V, EE, L, path):
    q = np.clip(np.round(V * 255), 0, 255).astype(np.uint8)
    d = dict(g=S.G, labels=L, v=base64.b64encode(q.tobytes()).decode(), e=[[round(float(x), 3) for x in r] for r in EE])
    open(path, 'w').write('window.SCANBANK=' + json.dumps(d, separators=(',', ':')) + ';\n')
def load(path):
    t = open(path).read(); d = json.loads(t[t.index('{'):t.rindex('}') + 1]); n = len(d['labels'])
    q = np.frombuffer(base64.b64decode(d['v']), dtype=np.uint8).reshape(n, -1).astype(float) / 255
    return q, np.array(d['e']), np.array(list(d['labels']))
if __name__ == '__main__':
    V, EE, L, nt = build()
    out = os.path.expanduser('~/calc/app/src/main/assets/scanbank.js')
    export(V, EE, L, out); print('protos', len(L), os.path.getsize(out), 'bytes')
