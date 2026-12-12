"""Exam suite (headless Chrome): the timed practice exam card starts, counts down, advances and scores."""
import json, os, shutil, subprocess, sys
if not shutil.which('google-chrome'):
    print('exam_suite SKIPPED'); sys.exit(0)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
r = subprocess.run([sys.executable, os.path.join(root, 'tools', 'uirun.py'), 'tests/ui/exam.js'],
                   capture_output=True, text=True, cwd=root, timeout=120)
rows = {x[0]: x[1:] for x in json.loads(r.stdout.strip().splitlines()[-1])}
want = {'exam-card': [True], 'exam-bar-hidden': [True], 'exam-input-hidden': [True],
        'exam-timer': [True], 'exam-q1': [True], 'exam-input-shown': [True],
        'exam-advanced': [True], 'exam-score': [True], 'exam-finished': [True],
        'exam-hides-input': [True], 'exam-rows': [True],
        'labels-lang': [True], 'card-no-arabic': [True], 'selects-survive': [True],
        'labels-capitalised': [True]}
bad = [(k, rows.get(k), v) for k, v in want.items() if rows.get(k) != v]
for b in bad: print('FAIL', b)
print('exam_suite %d/%d' % (len(want) - len(bad), len(want)))
sys.exit(1 if bad else 0)
