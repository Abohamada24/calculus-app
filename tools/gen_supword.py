"""Superscript-in-cluster class rendered with KaTeX (app fonts): e^y dx - e^-x dy = 0 ...
A short cluster of letters that contains a superscript is math, not an English word: the text
filter must not drop it. usage: gen_supword.py OUTDIR [size]
Expressions avoid unrelated reader classes (primes, Greek glyphs, radicals)."""
import sys, os, json
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import gen_katex as K
P = [(r'e^y\,dx-e^{-x}\,dy=0', 'e^(y)dx-e^(-x)dy=0'),
     (r'e^x\,dx+e^y\,dy=0', 'e^(x)dx+e^(y)dy=0'),
     (r'x^2\,dx-y^2\,dy=0', 'x^(2)dx-y^(2)dy=0'),
     (r'e^y\,dy=x\,dx', 'e^(y)dy=xdx'),
     (r'e^{xy}\,dx=dy', 'e^(xy)dx=dy'),
     (r'x^n\,dx+y^m\,dy=0', 'x^(n)dx+y^(m)dy=0'),
     (r'e^{-x}\,dx+e^y\,dy=0', 'e^(-x)dx+e^(y)dy=0'),
     (r'a^2\,dx=b^2\,dy', 'a^(2)dx=b^(2)dy'),
     (r'e^t\,dt-dy=0', 'e^(t)dt-dy=0'),
     (r'x^2 y\,dx+dy=0', 'x^(2)ydx+dy=0'),
     (r'e^x\,dx=e^y\,dy', 'e^(x)dx=e^(y)dy'),
     (r't^3\,dt+s\,ds=0', 't^(3)dt+sds=0'),
     (r'e^x\,dx-2y\,dy=0', 'e^(x)dx-2ydy=0'),
     (r'u^4\,du=v\,dv', 'u^(4)du=vdv'),
     (r'\text{Solve } e^x\,dx=dy', 'e^(x)dx=dy'),
     (r'e^y\,dx-e^x\,dy=0,\ y(0)=1', 'e^(y)dx-e^(x)dy=0,y(0)=1')]
out = sys.argv[1]; size = int(sys.argv[2]) if len(sys.argv) > 2 else 40
res = K.render([t for t, _ in P], size, tag='supword_%d' % size, raw=True, row=150, width=900)
os.makedirs(out, exist_ok=True); meta = []
for i, ((tex, txt), (_, g)) in enumerate(zip(P, res)):
    with open('%s/%03d.pgm' % (out, i), 'wb') as f: f.write(b'P5 %d %d 255\n' % (g.shape[1], g.shape[0])); f.write(g.astype(np.uint8).tobytes())
    meta.append(dict(i=i, tex=tex, exp=txt, tag='supword'))
json.dump(meta, open(out + '/meta.json', 'w')); print(len(meta))
