# -*- coding: utf-8 -*-
"""Render expression lines with the app's own KaTeX fonts (headless Chrome) -> /tmp/kt/lines.pkl [(text, gray array)]."""
import os, random, subprocess, pickle, html, json
import numpy as np
from PIL import Image
A = os.path.expanduser('~/calc/app/src/main/assets/katex/')
ROW = 110
def tex(s):
    return ''.join({'*': r'\cdot ', '×': r'\times ', '÷': r'\div ', '/': r'/', ',': r',\,'}.get(c, c) for c in s)
def rand_exprs(n, seed):
    r = random.Random(seed); V = 'xyzabcdefghijklmnopqrstuvw'; out = []
    for _ in range(n):
        t = r.random()
        if t < 0.35:
            a, b = r.sample('xyzabtnmkuvw', 2); out.append('%s%s%s=%d,%s%s%s=%d' % (a, r.choice('+-'), b, r.randint(1, 20), a, r.choice('+-'), b, r.randint(0, 9)))
        elif t < 0.7:
            L = r.randint(4, 9); out.append(''.join(r.choice('0123456789+-*/=().,' + V) for _ in range(L)))
        else:
            v = r.choice(V); out.append('%d%s%s%d=%d' % (r.randint(2, 9), v, r.choice('+-'), r.randint(1, 30), r.randint(1, 99)))
    return out
def render(strs, size, work='/tmp/kt', tag='p', raw=False, row=None, width=900):
    ROW = row or globals()['ROW']
    os.makedirs(work, exist_ok=True)
    rows = ''.join('<div class="r" data-i="%d"><span class="m" id="m%d"></span></div>' % (i, i) for i in range(len(strs)))
    js = 'var S=%s;S.forEach(function(s,i){katex.render(s,document.getElementById("m"+i),{throwOnError:false})});' % json.dumps([s if raw else tex(s) for s in strs])
    h = '<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="file://%skatex.min.css"><style>body{margin:0;background:#fff}.r{height:%dpx;display:flex;align-items:center;padding-left:30px;font-size:%dpx}</style></head><body>%s<script src="file://%skatex.min.js"></script><script>%s</script></body></html>' % (A, ROW, size, rows, A, js)
    p = '%s/%s.html' % (work, tag); open(p, 'w').write(h)
    png = '%s/%s.png' % (work, tag)
    subprocess.run(['google-chrome', '--headless=new', '--no-sandbox', '--allow-file-access-from-files', '--hide-scrollbars', '--window-size=%d,%d' % (width, ROW * len(strs) + 20), '--virtual-time-budget=4000', '--screenshot=' + png, 'file://' + p], capture_output=True, timeout=100)
    im = np.array(Image.open(png).convert('L'))
    return [(s, im[i * ROW:(i + 1) * ROW]) for i, s in enumerate(strs)]
if __name__ == '__main__':
    import sys
    seed = int(sys.argv[1]); size = int(sys.argv[2]); n = int(sys.argv[3])
    res = render(rand_exprs(n, seed), size, tag='p%d_%d' % (seed, size))
    pickle.dump(res, open('/tmp/kt/lines_%d_%d.pkl' % (seed, size), 'wb')); print(len(res), res[0][1].shape)
