"""Plot suite (headless Chrome): the 2D plot stays interactive (zoom buttons, wheel, drag pan, trace, critical points, reset)."""
import json, os, shutil, subprocess, sys
if not shutil.which('google-chrome'):
    print('plot_suite SKIPPED'); sys.exit(0)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
r = subprocess.run([sys.executable, os.path.join(root, 'tools', 'uirun.py'), 'tests/ui/plot_int.js'],
                   capture_output=True, text=True, cwd=root, timeout=120)
rows = {x[0]: x[1:] for x in json.loads(r.stdout.strip().splitlines()[-1])}
want = {'canvas': [True], 'zoom-btn': [True], 'zoom-wheel': [True], 'pan': [True],
        'trace-on': [True], 'trace-x': [True], 'ext-on': [True], 'reset': [True]}
bad = [(k, rows.get(k), v) for k, v in want.items() if rows.get(k) != v]
for b in bad: print('FAIL', b)
print('plot_suite %d/%d' % (len(want) - len(bad), len(want)))
sys.exit(1 if bad else 0)
