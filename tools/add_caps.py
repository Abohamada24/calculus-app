# -*- coding: utf-8 -*-
"""Add capital letters A-Z to the existing scanbank.js without retraining lowercase.
usage: add_caps.py collect <fam-index-start> <end> | build"""
import sys, os, random, json, time
import numpy as np
from scipy.cluster.vq import kmeans2
sys.path.insert(0, os.path.dirname(__file__))
import scanlib as S, scanrender as R, scanfonts as F, gen_scanbank as G
CAPS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
FAMS = list(F.TRAIN_UP) + list(F.TRAIN_MATH) + list(F.TRAIN_BOLD)
def strings(r, n):
    out = []; pool = list('0123456789+-=().,xyzabtnk')
    for _ in range(n):
        t = r.random()
        if t < 0.4:
            out.append(''.join(r.choice(CAPS) for _ in range(r.randint(3, 7))))
        elif t < 0.7:
            out.append(''.join(r.choice(CAPS + 'xyzabtnk0123456789') for _ in range(r.randint(4, 9))))
        else:
            c = r.choice(CAPS); out.append('%s(x)=%s%s%d' % (c, r.choice(CAPS), r.choice('+-'), r.randint(1, 9)) if t < 0.85 else '%s%s%s=%d' % (c, r.choice('+-='), r.choice(CAPS), r.randint(0, 9)))
    return out
def collect(i0, i1):
    os.makedirs('/tmp/kt', exist_ok=True)
    for i in range(i0, min(i1, len(FAMS))):
        out = '/tmp/kt/caps_%d.npz' % i
        if os.path.exists(out): continue
        r = random.Random(100 + i); np.random.seed(100 + i); X = []; E = []; Y = []
        for s in strings(r, 300):
            try: g = G.sample_img(r, s, FAMS[i])
            except Exception: continue
            a, bb, (lt, lb) = S.segment(g)
            if len(bb) != len(s): continue
            for b, c in zip(bb, s):
                if c in CAPS:
                    f, ex = S.feat(a, b, lt, lb); X.append(f); E.append(ex); Y.append(c)
        np.savez(out, X=np.array(X), E=np.array(E), Y=np.array(Y)); print(i, FAMS[i][0], len(X), flush=True)
def build():
    Xs = []; Es = []; Ys = []
    for i in range(len(FAMS)):
        p = '/tmp/kt/caps_%d.npz' % i
        if os.path.exists(p):
            d = np.load(p)
            if len(d['X']): Xs.append(d['X']); Es.append(d['E']); Ys.append(d['Y'])
    X = np.vstack(Xs); E = np.vstack(Es); Y = np.concatenate(Ys)
    path = os.path.expanduser('~/calc/app/src/main/assets/scanbank.js')
    q0, e0, l0 = G.load(path)
    V = [q0[i] for i in range(len(l0))]; EE = [e0[i] for i in range(len(l0))]; L = list(l0)
    for c in sorted(set(Y)):
        m = Y == c; k = min(34, max(1, m.sum() // 5)); Z = X[m]
        cen, lbl = kmeans2(Z, k, minit='++', seed=3) if k > 1 else (Z.mean(0, keepdims=True), np.zeros(m.sum(), int))
        for j in range(len(cen)):
            sel = lbl == j
            if sel.any(): V.append(X[m][sel].mean(0)); EE.append(E[m][sel].mean(0)); L.append(c)
    G.export(np.array(V), np.array(EE), ''.join(L), path); print('protos', len(L), os.path.getsize(path))
if __name__ == '__main__':
    if sys.argv[1] == 'collect': collect(int(sys.argv[2]), int(sys.argv[3]))
    else: build()
