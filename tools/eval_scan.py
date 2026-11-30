# -*- coding: utf-8 -*-
"""Per-class accuracy on held-out fonts and conditions. usage: eval_scan.py [quick]"""
import sys, os, random, pickle
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import scanlib as S, scanrender as R, scanfonts as F, gen_scanbank as G
bank = G.load(os.path.expanduser('~/calc/app/src/main/assets/scanbank.js'))
EXPR = ['3x+2=11', '12*45-7', '(x+1)*(x-2)', 'x-5x+6=0', '2x+4x-x+9', '15/3+8', '1234+5678', '(a+b)*2', '100-37*2', 'x/2+3x/4', '7.5*2.4', 'y=3x-4', '3*(x+2)=9', '56-12=44', '2.5+3.5=6',
        'x+y=4,x-y=2', 'a+b=7,a-b=1', 'sin(x)+cos(x)', 'ln(x)*e', '9/3=3', '8×7=56', '81÷9=9', 'z=x+y', 'p+q=10', 'tan(t)=0.5', 'x>3', 'n!=120', '2π*r', 'f(x)=x+1', 'u-v=w']
COND = {'clean': dict(sz=48), 'small': dict(sz=24, blur=0.6), 'photo': dict(sz=32, blur=1.0, noise=18, jpeg=70), 'rot': dict(sz=40, blur=0.5, rot=1.5), 'big': dict(sz=90, blur=1.5, noise=10),
        'dark': dict(sz=40, fg=(235, 235, 235), bg=(18, 22, 30)), 'color': dict(sz=40, fg=(20, 30, 110), bg=(250, 240, 190), blur=0.5)}
def norm(s): return s.replace('×', '*').replace('÷', '/')
def one(e, fam, c):
    im = R.draw_line(e, fam, c['sz'], spaced=True, rng=random.Random(len(e)))
    return R.post(im, blur=c.get('blur', 0), noise=c.get('noise', 0), rot=c.get('rot', 0), fg=c.get('fg'), bg=c.get('bg'), jpeg=c.get('jpeg', 0))
def recog(g): return S.fixup(S.read(g, bank))
def run(cls, fams, cond):
    np.random.seed(7); ok = tot = 0; bad = []
    for fam in fams:
        for e in EXPR:
            if fam[2] is None and False: pass
            try: g = one(e, fam, cond)
            except Exception: continue
            r = recog(g); tot += 1
            if r == norm(e): ok += 1
            elif len(bad) < 3: bad.append((fam[0], e, r))
    return ok, tot, bad
def katex_eval():
    import gen_katex as K
    ex = ['x+y=4,x-y=2', 'a+b=7,a-b=1', '3x+2=11', '12*45-7', '(x+1)*(x-2)', 'x-5x+6=0', '2x+4x-x+9', '15/3+8', '100-37*2', 'y=3x-4', 'z=x+y', 'p+q=10', 'u-v=w', 'f(x)=x+1', '56-12=44', 'x>3', '2.5+3.5=6', '8*7=56', 'sin(x)+cos(x)', 'ln(x)*e']
    out = {}
    for size in (24, 36, 52):
        res = K.render(ex, size, tag='ev%d' % size); ok = 0; bad = []
        for s, g in res:
            r = recog(g)
            if r == s: ok += 1
            elif len(bad) < 3: bad.append((s, r))
        out[size] = (ok, len(res), bad)
    return out
if __name__ == '__main__':
    quick = len(sys.argv) > 1
    allr = {}
    for cls, fams in F.TEST.items():
        for cn, c in COND.items():
            if quick and cn not in ('clean', 'photo'): continue
            ok, tot, bad = run(cls, fams, c); allr[(cls, cn)] = (ok, tot)
            print('%-12s %-6s %3d/%3d  %.1f%%  %s' % (cls, cn, ok, tot, 100.0 * ok / max(1, tot), bad[:2])); sys.stdout.flush()
    for size, (ok, tot, bad) in katex_eval().items():
        print('%-12s %-6s %3d/%3d  %.1f%%  %s' % ('katex(app)', size, ok, tot, 100.0 * ok / tot, bad)); allr[('katex', size)] = (ok, tot)
    pickle.dump(allr, open('/tmp/kt/eval_last.pkl', 'wb'))
