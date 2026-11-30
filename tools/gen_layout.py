# -*- coding: utf-8 -*-
"""Random 2D expressions (fractions, roots, exponents, functions) rendered with KaTeX. Expected text follows scan2d output syntax."""
import random, os, sys, pickle
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import gen_katex as K
VARS = 'xyt'
def num(r): return str(r.choice([1, 2, 3, 4, 5, 7, 9, 12, 15, 21]))
def atom(r):
    return (r.choice(VARS), r.choice(VARS)) if r.random() < 0.6 else None
def term(r, kind):
    """returns (tex, text, simple) simple=True means no top-level operator"""
    t = r.random()
    if kind == 'lin':
        if t < 0.4: v = r.choice(VARS); return v, v
        if t < 0.7: n = num(r); return n, n
        n = r.choice('2357'); v = r.choice(VARS); return n + v, n + v
    if kind == 'pow':
        v = r.choice(VARS); e = r.choice(['2', '3', '4', 'n', '-1', '2x', 'n+1'])
        if r.random() < 0.3: return '(%s+%s)^{%s}' % (v, num(r), e), '(%s+%s)^(%s)' % (v, '%s', e)
        return '%s^{%s}' % (v, e), '%s^(%s)' % (v, e)
def expr(r, depth, kinds):
    k = r.choice(kinds) if depth > 0 else 'lin'
    if k == 'lin' or depth <= 0:
        n = r.randint(1, 3); tex = []; txt = []
        for i in range(n):
            t, x = term(r, 'lin')
            if i: op = r.choice('+-'); tex.append(op); txt.append(op)
            tex.append(t); txt.append(x)
        return ''.join(tex), ''.join(txt)
    if k == 'pow':
        v = r.choice(VARS); e = r.choice(['2', '3', '4', 'n', '-1', '2x', 'n+1'])
        pre = ''; pt = ''
        if r.random() < 0.5:
            c = r.choice('2357'); pre = c; pt = c
        t = r.choice(['', '+' + num(r), '-' + num(r)])
        base_t = pre + v + '^{%s}' % e; base_x = pt + v + '^(%s)' % e
        return base_t + t, base_x + t
    if k == 'frac':
        a, ax = expr(r, depth - 1, kinds); b, bx = expr(r, depth - 1, kinds)
        return '\\frac{%s}{%s}' % (a, b), '((%s)/(%s))' % (ax, bx)
    if k == 'sqrt':
        a, ax = expr(r, depth - 1, kinds)
        return '\\sqrt{%s}' % a, 'sqrt(%s)' % ax
    if k == 'root':
        a, ax = expr(r, depth - 1, kinds); n = r.choice(['3', '3', '4'])
        return '\\sqrt[%s]{%s}' % (n, a), 'root(%s,%s)' % (ax, n)
    if k == 'func':
        f = r.choice(['sin', 'cos', 'ln', 'tan']); a, ax = expr(r, depth - 1, kinds)
        return '\\%s(%s)' % (f, a), '%s(%s)' % (f, ax)
    if k == 'sum':
        a, ax = expr(r, depth - 1, kinds); b, bx = expr(r, depth - 1, kinds); op = r.choice('+-')
        return a + op + b, ax + op + bx
CLASSES = {'exponent': (['pow'], 1), 'fraction': (['frac'], 1), 'root': (['sqrt', 'root'], 1), 'function': (['func'], 1),
           'nested-frac': (['frac', 'pow', 'sqrt'], 2), 'mixed': (['frac', 'pow', 'sqrt', 'root', 'func', 'sum'], 2)}
def make(cls, n, seed):
    r = random.Random(seed); kinds, depth = CLASSES[cls]; out = []
    for _ in range(n):
        for _try in range(20):
            tex, txt = expr(r, depth, kinds)
            if len(txt) < 40: break
        if r.random() < 0.5: tex = '\\displaystyle ' + tex
        out.append((tex, txt))
    return out
BENCH_TEX = r'y=\frac{(2x^2+3)(-7x^2+\frac{4}{3}x)\sqrt[3]{2\ln(\cos x)+\frac{\sqrt{2}}{x}}\sqrt{\sqrt{\sqrt{\sqrt{x+1}e}}}\sqrt[4]{x^2+2x-5}}{\ln(\sin(\cos x+\sqrt[3]{x^2}))\arcsin(\ln x^2+2x+1)\sin(\sqrt{x^2+1})}'
BENCH_TXT = 'y=(((2x^(2)+3)(-7x^(2)+((4)/(3))x)root(2ln(cos(x))+((sqrt(2))/(x)),3)sqrt(sqrt(sqrt(sqrt(x+1)e)))root(x^(2)+2x-5,4))/(ln(sin(cos(x)+root(x^(2),3)))arcsin(ln(x^(2))+2x+1)sin(sqrt(x^(2)+1))))'
def dump(cls, size, n=24, seed=5, row=170, width=1000):
    items = make(cls, n, seed)
    res = K.render([t for t, _ in items], size, tag='lay_%s_%d' % (cls, size), raw=True, row=row, width=width)
    d = '/tmp/kt/lay/%s_%d' % (cls, size); os.makedirs(d, exist_ok=True)
    meta = []
    for i, ((tex, txt), (_, g)) in enumerate(zip(items, res)):
        with open('%s/%03d.pgm' % (d, i), 'wb') as f: f.write(b'P5 %d %d 255\n' % (g.shape[1], g.shape[0])); f.write(g.astype(np.uint8).tobytes())
        meta.append(dict(i=i, tex=tex, exp=txt))
    import json; json.dump(meta, open(d + '/meta.json', 'w')); print(cls, size, len(meta))
if __name__ == '__main__':
    cls = sys.argv[1]; size = int(sys.argv[2]); dump(cls, size, int(sys.argv[3]) if len(sys.argv) > 3 else 24)
