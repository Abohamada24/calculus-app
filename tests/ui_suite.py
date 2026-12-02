"""UI suite (headless Chrome): MathLive Numeric keypad is the single keypad on secondary screens
(plot math boxes and numeric fields, text-edit mode, scan-text edit), visible red caret, keypad
above the scan window with the edit box visible, old QWERTY pads gone, main Casio pad untouched.
Skips without Chrome."""
import json, os, shutil, subprocess, sys
if not shutil.which('google-chrome'): print('ui_suite SKIPPED'); sys.exit(0)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
r = subprocess.run([sys.executable, os.path.join(root, 'tools', 'uirun.py'), 'tests/ui/gpad_tin.js'], capture_output=True, text=True, cwd=root, timeout=120)
rows = {x[0]: x[1:] for x in json.loads(r.stdout.strip().splitlines()[-1])}
want = {'tin-exists': [True], 'caret-var': ['#d33'], 'conv-plo': [True], 'conv-phi': [True], 'conv-zr': [True], 'conv-sa': [True], 'conv-sb': [True],
        'zr-roundtrip': ['-3,3,-3,3'], 'mlvk-shown': [True], 'kb-zindex': ['140'], 'key-x-found': [True], 'ins-x': [True], 'bs': ['x'],
        'tabs': ['123:1 ∞≠∈:1 abc:1 αβγ:1'], 'txt-mf': [True], 'txt-mlvk': [True], 'abc-gone': [True], 'gpad-gone': [True],
        'txt-roundtrip': ['f(x,y)=x^2*y'], 'txt-routine': ['routine crit(f) = d/dx f ; solve $1 = 0'],
        'scanbox-open': [True], 'scanfix-mf': [True], 'scanfix-mlvk': [True], 'zkb': ['OK'], 'zfix': ['OK'],
        'scanfix-roundtrip': ['x^2+sin(x)'], 'mq-no-mlvk': [True], 'uq-syskb': [True],
        'bar-exists': [True], 'fn-saved': [1], 'done-hides-kb': [True], 'plot-focus': [True], 'plot-kb': [True],
        'plot-go': [1], 'x-hides-kb': [True], 'tap-out': [True], 'scan-accept': [1],
        'def-text': ['Gamma(alpha)=integral of e^(-t)t^(alpha-1) from 0 to oo dt'], 'def-done': [True],
        'def-title': [True, True], 'def-noeval': [True], 'def-stored': [True],
        'def-dlg': [True], 'dlg-xb': [True], 'def-dlg-closed': [True],
        'call-done': [True], 'gamma2': ['1'], 'wipe-done': [True], 'wiped': [True],
        'replay-done': [True], 'replayed': [True], 'gamma2-after': ['1'],
        'pick-row': [True], 'pick-closed': [True], 'pick-math-mode': [True], 'pick-nodump': [True],
        'pick-name': ['Gamma(□)'], 'pick-cursor': [True], 'pick-typed': ['Gamma(2)'],
        'pick-call': [True], 'pick-gamma2': ['1'],
        'ldef-done': [True], 'ldef-in': ['L(t^(2))'], 'ldef-result': ['2/s^3'], 'ldef-nodump': [True], 'ldef-steps': [True],
        'ldef-param-done': [True], 'ldef-param-result': ['2/s^3'],
        'ldef-combo-done': [True], 'ldef-combo-result': ['(-4\u00b7s^2 + 11\u00b7s - 2)/(s^2\u00b7(s - 2))'], 'ldef-combo-nodump': [True], 'ldef-combo-cond': [True]}
bad = [(k, rows.get(k), v) for k, v in want.items() if rows.get(k) != v]
for b in bad: print('FAIL', b)
print('ui_suite %d/%d' % (len(want) - len(bad), len(want))); sys.exit(1 if bad else 0)
