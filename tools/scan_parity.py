# writes gray images + python results for the JS twin check
import sys, os, glob, json, random
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import scanlib as S, gen_scanbank as G
bank = G.load(os.path.expanduser('~/calc/app/src/main/assets/scanbank.js'))
tests = [f for f in glob.glob('/usr/share/fonts/**/*', recursive=True) if any(t in f for t in G.TEST_PAT) and f.endswith(('.ttf', '.otf')) and 'Mono' not in f][:3]
ex = ['3x+2=11', '12*45-7', 'sin(x)+cos(x)', '7.5*2.4', '81÷9=9', 'x/2+3x/4']
random.seed(9); np.random.seed(9)
cases = []
for f in tests:
    for e in ex:
        for sz, bl, nz in ((40, 0, 0), (28, 0.8, 15)):
            g = G.render(e, f, sz, bl, nz, 0)
            cases.append(dict(h=g.shape[0], w=g.shape[1], px=g.ravel().tolist(), raw=S.read(g, bank), fixed=S.fixup(S.read(g, bank))))
json.dump(cases, open('/tmp/scan_parity.json', 'w'))
print(len(cases))
