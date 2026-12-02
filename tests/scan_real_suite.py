"""Real-crop reader regression floors (private crops from the book corpus, outside the repo). These crops were all seen and
used for diagnosis (dev), so the floors are regression guards, not accuracy claims. Skips when the private corpus is absent.
Floors may only go up."""
import subprocess, sys, os, json
H = os.path.dirname(__file__); T = os.path.join(H, '..', 'tools'); sys.path.insert(0, T)
import realscore as R
C = os.path.expanduser('~/corpus')
bad = 0; ran = 0
for d, fl, sfl in (('crops', 56, 98.4), ('crops_v0', 14, 98.3)):
    p = os.path.join(C, d)
    if not os.path.isdir(p): print('skip', d); continue
    out = subprocess.run(['node', 'realeval.js', p], capture_output=True, text=True, cwd=T, timeout=300).stdout
    f = '/tmp/_real_%s.json' % d; open(f, 'w').write(out)
    ex, n, sim = R.score(f); ran += 1
    print(d, 'exact %d/%d sim %.1f%% (floor %d, %.1f)' % (ex, n, sim, fl, sfl))
    if ex < fl or sim < sfl: bad += 1; print('FAIL', d)
print('scan_real_suite', 'FAIL' if bad else ('ALL GREEN' if ran else 'SKIPPED')); sys.exit(1 if bad else 0)
