"""Stacked fraction exponent class rendered with KaTeX (app fonts): x^{1/2}, (1+y^2)^{1/2}dx ...
The reader must read a small stacked fraction in superscript position as ^((a)/(b)), not bar-as-minus
with the denominator on the baseline. usage: gen_expfrac.py OUTDIR [size]
Expressions avoid unrelated reader classes (primes, Greek glyphs, radicals)."""
import sys, os, json
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import gen_katex as K
P = [(r'x^{\frac{1}{2}}', 'x^(((1)/(2)))'),
     (r'y^{\frac{2}{3}}', 'y^(((2)/(3)))'),
     (r'(1+y^2)^{\frac{1}{2}}', '(1+y^(2))^(((1)/(2)))'),
     (r'x(1+y^2)^{\frac{1}{2}}\,dx=y(1+x^2)^{\frac{1}{2}}\,dy', 'x(1+y^(2))^(((1)/(2)))dx=y(1+x^(2))^(((1)/(2)))dy'),
     (r't^{\frac{3}{4}}+1', 't^(((3)/(4)))+1'),
     (r'2x^{\frac{1}{2}}y', '2x^(((1)/(2)))y'),
     (r'u^{\frac{1}{n}}', 'u^(((1)/(n)))'),
     (r'(a+b)^{\frac{2}{5}}\,dt', '(a+b)^(((2)/(5)))dt'),
     (r'y=x^{\frac{1}{2}}', 'y=x^(((1)/(2)))'),
     (r'x^{\frac{1}{2}}+y^{\frac{1}{3}}=2', 'x^(((1)/(2)))+y^(((1)/(3)))=2'),
     (r'z^{\frac{5}{2}}', 'z^(((5)/(2)))'),
     (r'(x^2+1)^{\frac{3}{2}}', '(x^(2)+1)^(((3)/(2)))'),
     (r'b^{\frac{7}{3}}\,db', 'b^(((7)/(3)))db'),
     (r'4t^{\frac{1}{4}}=s', '4t^(((1)/(4)))=s'),
     (r'x^{\frac{1}{2}}y^{\frac{1}{2}}=1', 'x^(((1)/(2)))y^(((1)/(2)))=1'),
     (r'v^{\frac{2}{7}}\,dv-v^{\frac{3}{7}}\,dv=0', 'v^(((2)/(7)))dv-v^(((3)/(7)))dv=0')]
out = sys.argv[1]; size = int(sys.argv[2]) if len(sys.argv) > 2 else 40
res = K.render([t for t, _ in P], size, tag='expfrac_%d' % size, raw=True, row=150, width=900)
os.makedirs(out, exist_ok=True); meta = []
for i, ((tex, txt), (_, g)) in enumerate(zip(P, res)):
    with open('%s/%03d.pgm' % (out, i), 'wb') as f: f.write(b'P5 %d %d 255\n' % (g.shape[1], g.shape[0])); f.write(g.astype(np.uint8).tobytes())
    meta.append(dict(i=i, tex=tex, exp=txt, tag='expfrac'))
json.dump(meta, open(out + '/meta.json', 'w')); print(len(meta))
