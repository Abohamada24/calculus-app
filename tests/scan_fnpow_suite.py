"""Function-power convention class (KaTeX render, 16 expressions x 2 sizes): sec^2 x dy must read as sec(x)^(2)dy.
Floors are regression guards on a dev set (16/16 and 13/16 when set); may only go up. Skips without headless Chrome."""
import subprocess, sys, os, shutil
H = os.path.dirname(__file__); T = os.path.join(H, '..', 'tools')
if not shutil.which('google-chrome'): print('scan_fnpow_suite SKIPPED'); sys.exit(0)
bad = 0
for size, floor in ((44, 16), (30, 13)):
    d = '/tmp/_fnpow_%d' % size
    subprocess.run([sys.executable, os.path.join(T, 'gen_fnpow.py'), d, str(size)], check=True, capture_output=True, timeout=120)
    out = subprocess.run(['node', os.path.join(T, 'appeval.js'), d], capture_output=True, text=True, timeout=120).stdout
    ok = int(out.split('TOTAL')[1].split('/')[0]); print('fnpow', size, ok, '/16 floor', floor)
    if ok < floor: bad += 1
print('scan_fnpow_suite', 'FAIL' if bad else 'ALL GREEN'); sys.exit(1 if bad else 0)
