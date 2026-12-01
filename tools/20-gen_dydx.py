"""dy/dx = (fraction) class, rendered with KaTeX (app fonts). usage: gen_dydx.py OUTDIR [size]"""
import sys, os, json, random
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import gen_katex as K
r = random.Random(11)
NUM = [('1-x-y', '1-x-y'), ('y-x', 'y-x'), ('x+y', 'x+y'), ('x-y', 'x-y'), ('2x+y', '2x+y'), ('x^2+y^2', 'x^(2)+y^(2)'), ('3y-x', '3y-x'), ('y+1', 'y+1'),
       ('x-2y', 'x-2y'), ('1+y', '1+y'), ('2y-x', '2y-x'), ('x+3y', 'x+3y'), ('y-2x', 'y-2x'), ('1-y', '1-y'), ('x^2-y', 'x^(2)-y'), ('xy', 'xy')]
DEN = [('x+y', 'x+y'), ('y+x', 'y+x'), ('x-y', 'x-y'), ('x', 'x'), ('y', 'y'), ('2x-y', '2x-y'), ('x^2', 'x^(2)'), ('x+1', 'x+1'), ('y^2', 'y^(2)'), ('3x+y', '3x+y')]
P = []
for i in range(32):
    (a, ax), (b, bx) = r.choice(NUM), r.choice(DEN)
    if a == b: continue
    left = r.choice([(r'\frac{dy}{dx}', '((dy)/(dx))')])
    P.append((left[0] + r'=\frac{%s}{%s}' % (a, b), '%s=((%s)/(%s))' % (left[1], ax, bx)))
out = sys.argv[1]; size = int(sys.argv[2]) if len(sys.argv) > 2 else 40
res = K.render([t for t, _ in P], size, tag='dydx_%d' % size, raw=True, row=190, width=900)
os.makedirs(out, exist_ok=True); meta = []
for i, ((tex, txt), (_, g)) in enumerate(zip(P, res)):
    with open('%s/%03d.pgm' % (out, i), 'wb') as f: f.write(b'P5 %d %d 255\n' % (g.shape[1], g.shape[0])); f.write(g.astype(np.uint8).tobytes())
    meta.append(dict(i=i, tex=tex, exp=txt, tag='dydx'))
json.dump(meta, open(out + '/meta.json', 'w')); print(len(meta))
