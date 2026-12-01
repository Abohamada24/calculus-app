"""Exponent-of-e class rendered with KaTeX (app fonts): e^{frac}, e^{sqrt}, e^{-x}, e^{x^2} ... expected text in scan2d syntax. usage: gen_expe.py OUTDIR [size]"""
import sys, os, json
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import gen_katex as K
P = [(r'e^{\frac{y}{x}}', 'e^(((y)/(x)))'), (r'e^{\sqrt{x}}', 'e^(sqrt(x))'), (r'e^{-x}', 'e^(-x)'), (r'e^{x^2}', 'e^(x^(2))'),
     (r'e^{2x}', 'e^(2x)'), (r'e^{-\frac{y}{x}}', 'e^(-((y)/(x)))'), (r'e^{\frac{\sqrt{x}}{y}}', 'e^(((sqrt(x))/(y)))'),
     (r'xe^{\frac{y}{x}}', 'xe^(((y)/(x)))'), (r'ye^{-x}', 'ye^(-x)'), (r'e^{\frac{x}{y}}+1', 'e^(((x)/(y)))+1'),
     (r'e^{3x}y', 'e^(3x)y'), (r'e^{\sqrt{x+1}}', 'e^(sqrt(x+1))'), (r'e^{y}dx-e^{-x}dy=0', 'e^(y)dx-e^(-x)dy=0'),
     (r'e^{\sqrt{x}}\!/y', 'e^(sqrt(x))/y'), (r'e^{\frac{y}{x}}dx', 'e^(((y)/(x)))dx'), (r'e^{-2x}\sin x', 'e^(-2x)sin(x)')]
out = sys.argv[1]; size = int(sys.argv[2]) if len(sys.argv) > 2 else 40
res = K.render([t for t, _ in P], size, tag='expe_%d' % size, raw=True, row=150, width=900)
os.makedirs(out, exist_ok=True); meta = []
for i, ((tex, txt), (_, g)) in enumerate(zip(P, res)):
    with open('%s/%03d.pgm' % (out, i), 'wb') as f: f.write(b'P5 %d %d 255\n' % (g.shape[1], g.shape[0])); f.write(g.astype(np.uint8).tobytes())
    meta.append(dict(i=i, tex=tex, exp=txt, tag='expe'))
json.dump(meta, open(out + '/meta.json', 'w')); print(len(meta))
