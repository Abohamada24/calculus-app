"""Stacked fraction exponent class (KaTeX render, 16 expressions x 2 sizes): x^{1/2} must read as x^(((1)/(2))),
not bar-as-minus with the denominator on the baseline, and not a row fraction glued to the base.
Floors are regression guards on a dev set (16/16 and 12/16 when set); may only go up. Skips without headless Chrome.
The size-30 misses are small-digit glyph confusion in the tiny denominator, a separate class."""
import subprocess, sys, os, shutil
H = os.path.dirname(__file__); T = os.path.join(H, '..', 'tools')
if not shutil.which('google-chrome'): print('scan_expfrac_suite SKIPPED'); sys.exit(0)
bad = 0
for size, floor in ((44, 16), (30, 12)):
    d = '/tmp/_expfrac_%d' % size
    subprocess.run([sys.executable, os.path.join(T, 'gen_expfrac.py'), d, str(size)], check=True, capture_output=True, timeout=120)
    out = subprocess.run(['node', os.path.join(T, 'appeval.js'), d], capture_output=True, text=True, timeout=120).stdout
    ok = int(out.split('TOTAL')[1].split('/')[0]); print('expfrac', size, ok, '/16 floor', floor)
    if ok < floor: bad += 1
print('scan_expfrac_suite', 'FAIL' if bad else 'ALL GREEN'); sys.exit(1 if bad else 0)
