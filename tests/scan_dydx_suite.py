"""dy/dx = fraction class (KaTeX render, 32 expressions x 2 sizes). Floors are regression guards on a dev set; may only go up. Skips without headless Chrome."""
import subprocess, sys, os, shutil
H = os.path.dirname(__file__); T = os.path.join(H, '..', 'tools')
if not shutil.which('google-chrome'): print('scan_dydx_suite SKIPPED'); sys.exit(0)
bad = 0
for size, floor in ((48, 32), (36, 32)):
    d = '/tmp/_dydx_%d' % size
    subprocess.run([sys.executable, os.path.join(T, 'gen_dydx.py'), d, str(size)], check=True, capture_output=True, timeout=120)
    out = subprocess.run(['node', os.path.join(T, 'appeval.js'), d], capture_output=True, text=True, timeout=120).stdout
    ok = int(out.split('TOTAL')[1].split('/')[0]); print('dydx', size, ok, '/32 floor', floor)
    if ok < floor: bad += 1
print('scan_dydx_suite', 'FAIL' if bad else 'ALL GREEN'); sys.exit(1 if bad else 0)
