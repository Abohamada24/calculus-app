"""Superscript-in-cluster class (KaTeX render, 16 expressions x 2 sizes): a short cluster of letters that
contains a superscript (e^y dx - e^{-x} dy = 0) is math, not an English word; the text filter must not drop it.
Old reader scored 15/16 at size 30 on this same dev set; the fix reads 16/16 at both sizes.
Floors are regression guards on a dev set (16/16 and 16/16 when set); may only go up. Skips without headless Chrome."""
import subprocess, sys, os, shutil
H = os.path.dirname(__file__); T = os.path.join(H, '..', 'tools')
if not shutil.which('google-chrome'): print('scan_supword_suite SKIPPED'); sys.exit(0)
bad = 0
for size, floor in ((44, 16), (30, 16)):
    d = '/tmp/_supword_%d' % size
    subprocess.run([sys.executable, os.path.join(T, 'gen_supword.py'), d, str(size)], check=True, capture_output=True, timeout=120)
    out = subprocess.run(['node', os.path.join(T, 'appeval.js'), d], capture_output=True, text=True, timeout=120).stdout
    ok = int(out.split('TOTAL')[1].split('/')[0]); print('supword', size, ok, '/16 floor', floor)
    if ok < floor: bad += 1
print('scan_supword_suite', 'FAIL' if bad else 'ALL GREEN'); sys.exit(1 if bad else 0)
