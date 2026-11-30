"""Scan recognizer class tests: held-out fonts accuracy, fixup classes, assets ship."""
import os, sys, re
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'tools'))
import scanlib
A = os.path.join(os.path.dirname(__file__), '..', 'app', 'src', 'main', 'assets')
bad = 0; n = 0
def chk(name, got, exp):
    global bad, n
    n += 1
    if got != exp:
        bad += 1; print('FAIL', name, repr(got), '!=', repr(exp))
fx = [('l2', '12'), ('1o0', '100'), ('sln(x)', 'sin(x)'), ('6÷3', '6/3'), ('1l1', '111'), ('ln(x)', 'ln(x)'),
      ('lo', 'lo'), ('3o5', '305'), ('12o', '120'), ('l00', '100'), ('sln x', 'sin x'), ('x÷2', 'x/2')]
for a, b in fx:
    chk('fixup ' + a, scanlib.fixup(a), b)
for f in ('scan.js', 'scanui.js', 'scanbank.js'):
    p = os.path.join(A, f); chk('ship ' + f, os.path.exists(p) and os.path.getsize(p) > 1000, True)
h = open(os.path.join(A, 'index.html'), encoding='utf8').read()
for t in ('scan.js', 'scanbank.js', 'scanui.js', 'b_scan'):
    chk('html ' + t, t in h, True)
m = open(os.path.join(A, '..', 'AndroidManifest.xml'), encoding='utf8').read()
chk('no INTERNET', 'INTERNET' in m, False); chk('no CAMERA', 'permission.CAMERA' in m, False)
import subprocess
r = subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), '..', 'tools', 'eval_scan.py')], capture_output=True, text=True).stdout
for cond, th in (('clean', 97), ('small', 95), ('photo', 90), ('rot', 95), ('big', 97)):
    mm = re.search(cond + r' (\d+) / 100', r); chk('acc ' + cond, bool(mm) and int(mm.group(1)) >= th, True)
print('scan_suite', n, 'cases', bad, 'fail'); sys.exit(1 if bad else 0)
