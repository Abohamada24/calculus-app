"""Function-power convention class rendered with KaTeX (app fonts): sec^2 x dy, cos^3 3x, tan^2(x+y) ...
The reader must move a power glued to a function name to after the argument: sec(x)^(2). usage: gen_fnpow.py OUTDIR [size]
Expressions avoid unrelated reader classes (primes, Greek glyphs, bare-arg differential runs)."""
import sys, os, json
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import gen_katex as K
P = [(r'\sec^2 x\,dy', 'sec(x)^(2)dy'),
     (r'\csc(y)\,dx+\sec^2 x\,dy=0', 'csc(y)dx+sec(x)^(2)dy=0'),
     (r'\sin(3x)\,dx+2y\cos^3 3x\,dy=0', 'sin(3x)dx+2y*cos(3x)^(3)dy=0'),
     (r'y=\tan^2(x+y)', 'y=tan(x+y)^(2)'),
     (r'\sin^2 5x+\cos^2 5x', 'sin(5x)^(2)+cos(5x)^(2)'),
     (r'\ln^2 x', 'ln(x)^(2)'),
     (r'\sinh^2 t-\cosh^2 t', 'sinh(t)^(2)-cosh(t)^(2)'),
     (r'\sin^2 x\cos x', 'sin(x)^(2)cos(x)'),
     (r'\cot^2 y', 'cot(y)^(2)'),
     (r'\arctan^2 2x', 'arctan(2x)^(2)'),
     (r'e^{x}+\sec^2 x+1', 'e^(x)+sec(x)^(2)+1'),
     (r'\tan^2 x=\sec^2 x-1', 'tan(x)^(2)=sec(x)^(2)-1'),
     (r'\cos^2 x\,dx-\sin(y)\,dy=0', 'cos(x)^(2)dx-sin(y)dy=0'),
     (r'\tan^2 t', 'tan(t)^(2)'),
     (r'x\sec^2 x\,dx+y\,dy=0', 'x*sec(x)^(2)dx+ydy=0'),
     (r'\cot^2 y\,dy-\csc^2 x\,dx=0', 'cot(y)^(2)dy-csc(x)^(2)dx=0')]
out = sys.argv[1]; size = int(sys.argv[2]) if len(sys.argv) > 2 else 40
res = K.render([t for t, _ in P], size, tag='fnpow_%d' % size, raw=True, row=150, width=900)
os.makedirs(out, exist_ok=True); meta = []
for i, ((tex, txt), (_, g)) in enumerate(zip(P, res)):
    with open('%s/%03d.pgm' % (out, i), 'wb') as f: f.write(b'P5 %d %d 255\n' % (g.shape[1], g.shape[0])); f.write(g.astype(np.uint8).tobytes())
    meta.append(dict(i=i, tex=tex, exp=txt, tag='fnpow'))
json.dump(meta, open(out + '/meta.json', 'w')); print(len(meta))
