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
      ('lo', 'lo'), ('3o5', '305'), ('12o', '120'), ('l00', '100'), ('sln x', 'sin x'), ('x÷2', 'x/2'),
      # الأس لما بيتقرا A أو = (خطوط الرياضيات)
      ('xA2-5x+6=0', 'x^2-5x+6=0'), ('xA3-8', 'x^3-8'), ('yA(x+1)', 'y^(x+1)'),
      ('x=2-5x+6=0', 'x^2-5x+6=0'), ('x+y=4,x-y=2', 'x+y=4,x-y=2'),
      # قوس فاتح ضايع
      ('fx)=x+1', 'f(x)=x+1'), ('g2)', 'g(2)'), ('sinx)', 'sinx)')]
for a, b in fx:
    chk('fixup ' + a, scanlib.fixup(a), b)
for f in ('scan.js', 'scan2d.js', 'scanui.js', 'scanbank.js'):
    p = os.path.join(A, f); chk('ship ' + f, os.path.exists(p) and os.path.getsize(p) > 1000, True)
h = open(os.path.join(A, 'index.html'), encoding='utf8').read()
for t in ('scan.js', 'scan2d.js', 'scanbank.js', 'scanui.js', 'b_scan'):
    chk('html ' + t, t in h, True)
m = open(os.path.join(A, '..', 'AndroidManifest.xml'), encoding='utf8').read()
# INTERNET is allowed since v0.32.0 (opt-in AI mode, update check, opt-in error reports); CAMERA stays forbidden; INTERNET must be the only permission.
chk('INTERNET only', 'android.permission.INTERNET' in m, True); chk('no CAMERA', 'permission.CAMERA' in m, False); chk('one permission', m.count('uses-permission'), 1)
import subprocess
r = subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), '..', 'tools', 'eval_scan.py')], capture_output=True, text=True).stdout
for cls, cond, th in (('sans','clean',95),('sans','photo',90),('serif','clean',95),('serif','photo',80),('mono','clean',95),('mono','photo',90),('math-italic','clean',95),('math-italic','photo',80)):
    mm = re.search(re.escape(cls)+r'\s+'+cond+r'\s+(\d+)/\s*(\d+)', r)
    chk('acc '+cls+' '+cond, bool(mm) and int(mm.group(1))/int(mm.group(2))*100>=th, True)
print('scan_suite', n, 'cases', bad, 'fail'); sys.exit(1 if bad else 0)
