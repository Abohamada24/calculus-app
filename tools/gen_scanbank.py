# -*- coding: utf-8 -*-
"""Build app/src/main/assets/scanbank.js from open fonts + KaTeX renders. Stages cache features in /tmp/kt/*.npz.
usage: gen_scanbank.py up|math|katex|build"""
import random, json, base64, sys, os, glob, pickle
import numpy as np
from scipy.cluster.vq import kmeans2
sys.path.insert(0, os.path.dirname(__file__))
import scanlib as S, scanrender as R, scanfonts as F
SYMS = list('0123456789+-*/=().,xyzabcdefghijklmnopqrstuvw') + ['×', '÷', '−', '·']
EXTRA = list('<>!') + ['π']
LAB = {'×': '*', '·': '*', '−': '-', '÷': '÷'}
def lab(c): return LAB.get(c, c)
def rstrings(r, n, extra=True):
    out = []; V = 'xyzabcdefghijklmnopqrstuvw'
    pool = SYMS + (EXTRA if extra else [])
    for _ in range(n):
        t = r.random()
        if t < 0.3:
            a, b = r.sample('xyzabtnmkuvw', 2); out.append('%s%s%s=%d,%s%s%s=%d' % (a, r.choice('+-'), b, r.randint(1, 20), a, r.choice('+-'), b, r.randint(0, 9)))
        elif t < 0.55:
            v = r.choice('xyzabtn'); out.append('%d%s%s%d=%d' % (r.randint(2, 9), v, r.choice('+-'), r.randint(1, 30), r.randint(1, 99)))
        else:
            out.append(''.join(r.choice(pool) for _ in range(r.randint(4, 9))))
    return out
COL = [((0, 0, 0), (255, 255, 255)), ((0, 0, 0), (255, 255, 255)), ((20, 20, 20), (250, 245, 200)), ((10, 30, 120), (255, 255, 255)), ((40, 40, 40), (225, 225, 225)), ((255, 255, 255), (20, 24, 32)), ((230, 230, 230), (0, 0, 0))]
def sample_img(r, s, fam, aug=True):
    sz = r.choice([24, 30, 36, 44, 56, 70]) if aug else 48
    im = R.draw_line(s, fam, sz, spaced=r.random() < 0.5, rng=r)
    if not aug: return R.post(im)
    fg, bg = r.choice(COL)
    return R.post(im, blur=r.choice([0, 0, 0.5, 0.8, 1.2]), noise=r.choice([0, 0, 8, 16]), rot=r.choice([0, 0, 1, -1.5, 2]), fg=fg, bg=bg, jpeg=r.choice([0, 0, 60, 85]))
def collect(fams, nstr, seed):
    r = random.Random(seed); np.random.seed(seed)
    X = []; E = []; Y = []
    for fam in fams:
        for s in rstrings(r, nstr):
            try: g = sample_img(r, s, fam)
            except Exception: continue
            a, bb, (lt, lb) = S.segment(g)
            if len(bb) != len(s): continue
            for b, c in zip(bb, s):
                f, ex = S.feat(a, b, lt, lb); X.append(f); E.append(ex); Y.append(lab(c))
    return np.array(X), np.array(E), np.array(Y)
def stage(name):
    out = '/tmp/kt/feat_%s.npz' % name; os.makedirs('/tmp/kt', exist_ok=True)
    if name == 'up': X, E, Y = collect(F.TRAIN_UP, 200, 1)
    elif name == 'math': X, E, Y = collect(F.TRAIN_MATH, 260, 2)
    elif name == 'bold': X, E, Y = collect(F.TRAIN_BOLD, 500, 23)
    elif name.startswith('katex'):
        import gen_katex as K
        X = []; E = []; Y = []
        for seed, size in [(11, 28), (12, 40), (13, 56), (14, 34), (15, 46)]:
            for s, g in K.render(K.rand_exprs(60, seed), size, tag='tr%d' % seed):
                a, bb, (lt, lb) = S.segment(g)
                if len(bb) != len(s): continue
                for b, c in zip(bb, s):
                    f, ex = S.feat(a, b, lt, lb); X.append(f); E.append(ex); Y.append(lab(c))
        X, E, Y = np.array(X), np.array(E), np.array(Y)
    np.savez(out, X=X, E=E, Y=Y); print(name, X.shape)
def build(K=34):
    Xs = []; Es = []; Ys = []
    for n in ('up', 'math', 'katex', 'bold'):
        p = '/tmp/kt/feat_%s.npz' % n
        if os.path.exists(p):
            d = np.load(p); Xs.append(d['X']); Es.append(d['E']); Ys.append(d['Y'])
    X = np.vstack(Xs); E = np.vstack(Es); Y = np.concatenate(Ys)
    V = []; EE = []; L = []
    for c in sorted(set(Y)):
        m = Y == c; k = min(K, max(1, m.sum() // 5))
        Z = X[m]
        if k == 1: cen = Z.mean(0, keepdims=True); lbl = np.zeros(m.sum(), int)
        else: cen, lbl = kmeans2(Z, k, minit='++', seed=3)
        for j in range(len(cen)):
            sel = lbl == j
            if not sel.any(): continue
            V.append(X[m][sel].mean(0)); EE.append(E[m][sel].mean(0)); L.append(c)
    return np.array(V), np.array(EE), ''.join(L)
def export(V, EE, L, path):
    q = np.clip(np.round(V * 255), 0, 255).astype(np.uint8)
    d = dict(g=S.G, labels=L, v=base64.b64encode(q.tobytes()).decode(), e=[[round(float(x), 3) for x in r] for r in EE])
    open(path, 'w').write('window.SCANBANK=' + json.dumps(d, separators=(',', ':')) + ';\n')
def load(path):
    t = open(path).read(); d = json.loads(t[t.index('{'):t.rindex('}') + 1]); n = len(d['labels'])
    q = np.frombuffer(base64.b64decode(d['v']), dtype=np.uint8).reshape(n, -1).astype(float) / 255
    return q, np.array(d['e']), np.array(list(d['labels']))
if __name__ == '__main__':
    a = sys.argv[1]
    if a == 'build':
        V, EE, L = build(); out = os.path.expanduser('~/calc/app/src/main/assets/scanbank.js')
        export(V, EE, L, out); print('protos', len(L), os.path.getsize(out), 'bytes')
    else: stage(a)
