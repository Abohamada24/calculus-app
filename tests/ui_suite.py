"""UI suite (headless Chrome): caret colour on secondary math-fields, gpad keypad on math-fields,
gpad above the scan panel and the scan text field visible above it, plain inputs and #mq unchanged.
Skips without Chrome."""
import json, os, shutil, subprocess, sys
if not shutil.which('google-chrome'): print('ui_suite SKIPPED'); sys.exit(0)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
r = subprocess.run([sys.executable, os.path.join(root, 'tools', 'uirun.py'), 'tests/ui/gpad_tin.js'], capture_output=True, text=True, cwd=root, timeout=120)
rows = {x[0]: x[1:] for x in json.loads(r.stdout.strip().splitlines()[-1])}
want = {'tin-exists': [True], 'caret-var': ['#d33'], 'caret-el': [True, '#d33'], 'gpad-shown': [True], 'gpad-zindex': ['140'],
        'mlvk-hidden': [True], 'ins-x': [True], 'bs': ['x'], 'plain-gpad': [True], 'plain-ins': ['3'], 'plain-bs': [''],
        'mq-nogpad': [True], 'scanbox-open': [True], 'scanfix-gpad': [True], 'zpad': ['OK'], 'scanfix-ins': ['x'], 'zfix': ['OK']}
bad = [(k, rows.get(k), v) for k, v in want.items() if rows.get(k) != v]
for b in bad: print('FAIL', b)
print('ui_suite %d/%d' % (len(want) - len(bad), len(want))); sys.exit(1 if bad else 0)
