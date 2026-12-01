"""App-path reader regression floors (tools/appeval.js on scan2d.js). The 780-render set (and caps set) was used to tune the
rules, so these numbers are REGRESSION FLOORS on a tuned set, not accuracy claims. The fresh-font set (gen_fresh.py) is the
only held-out measure and is reported, never gated. Floors may only go up."""
import subprocess, sys, os, re
T = os.path.join(os.path.dirname(__file__), '..', 'tools')
def sh(cmd): return subprocess.run(cmd, capture_output=True, text=True, cwd=T, timeout=300)
bad = 0
sh([sys.executable, 'gen_appeval.py'])
r = sh(['node', 'appeval.js', '/tmp/appeval']).stdout
tot = int(re.search(r'TOTAL (\d+)/780', r).group(1)); print('tuned set', tot, '/780 (floor 665)')
if tot < 665: bad += 1; print('FAIL tuned total')
by = {m.group(1): int(m.group(2)) for m in re.finditer(r'\|(\S+)\s+(\d+)/\d+', r)}
for k, fl in (('sans-clean', 84), ('sans-photo', 70), ('serif-clean', 84), ('serif-photo', 66), ('mono-clean', 52), ('mono-photo', 51), ('math-italic', 190), ('katex-', 53)):
    v = by.get(k, 0); print(k, v, 'floor', fl)
    if v < fl: bad += 1; print('FAIL', k)
print('scan_app_suite', 'FAIL' if bad else 'ALL GREEN'); sys.exit(1 if bad else 0)
