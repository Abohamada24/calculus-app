import sys, os, glob, random
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import scanlib as S, gen_scanbank as G
bank = G.load(os.path.expanduser('~/calc/app/src/main/assets/scanbank.js'))
tests = [f for f in glob.glob('/usr/share/fonts/**/*', recursive=True) if any(t in f for t in G.TEST_PAT) and 'Bold' not in f and 'Oblique' not in f and 'Mono' not in f and f.endswith(('.ttf', '.otf'))]
print([os.path.basename(t) for t in tests])
exprs = ['3x+2=11', '12*45-7', '(x+1)*(x-2)', 'x-5x+6=0', '2x+4x-x+9', '15/3+8', '1234+5678', '(a+b)*2', '100-37*2', 'x/2+3x/4', '7.5*2.4', 'y=3x-4', '3*(x+2)=9', '56-12=44', '2.5+3.5=6', 'sin(x)+cos(x)', 'ln(x)*e', '9/3=3', '8×7=56', '81÷9=9']
def norm(s): return s.replace('×', '*').replace('÷', '/')
def run(sz, bl, nz, rot=0):
    ok = tot = 0; bad = []
    for f in tests:
        for e in exprs:
            try: g = G.render(e, f, sz, bl, nz, rot)
            except Exception: continue
            r = S.fixup(S.read(g, bank)); tot += 1
            if r == norm(e): ok += 1
            elif len(bad) < 5: bad.append((e, r))
    return ok, tot, bad
if __name__ == '__main__':
    for name, args in {'clean': (48, 0, 0), 'small': (24, 0.6, 0), 'photo': (32, 1.0, 18), 'rot': (40, 0.5, 8, 1.5), 'big': (90, 1.5, 10)}.items():
        ok, tot, bad = run(*args); print(name, ok, '/', tot, bad)
