"""Collect every user-facing message string in the app for the coverage check.

Writes /tmp/msg_candidates.json: the Arabic strings that can reach the screen as a message
(engine errors, terse labels, notices, and the UI's own text). tests/i18n/msgcover.js then
checks that each one comes out in one language, never half translated.

Run from the repo root: python3 tests/i18n/msgsrc.py
"""
import re, glob, json, os, collections

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
AR = re.compile(r'[\u0600-\u06FF]')
out = collections.OrderedDict()


def add(s):
    s = s.strip()
    if not s or not AR.search(s) or len(s) > 400:
        return
    if '<' in s or '>' in s:
        return
    out.setdefault(s, 0)
    # a message that carries a value (%s, %d, {name}) is checked in the shape it reaches the
    # screen as, because that is what the translation table has to match
    if re.search(r'%[sdf]|\{[^{}]*\}', s):
        out.pop(s, None)
        f = re.sub(r'%[sdf]', 'x', s)
        f = re.sub(r'\{[^{}]*\}', 'x', f)
        out.setdefault(f, 0)


for f in sorted(glob.glob(ROOT + '/app/src/main/python/*.py')):
    src = open(f, encoding='utf-8').read()
    for m in re.finditer(r'InputError\(\s*(f?)(["\'])(.*?)\2', src):
        add(m.group(3))
    for m in re.finditer(r"""\[['"](?:err|check|title|result)['"]\]\s*=\s*([f]?)(["'])([^"']*?)\2""", src):
        add(m.group(3))

h = open(ROOT + '/app/src/main/assets/index.html', encoding='utf-8').read()
for m in re.finditer(r'>([^<>{}]*[\u0600-\u06FF][^<>{}]*)<', h):
    add(m.group(1))
for m in re.finditer(r"""(['"])([^'"]{0,300}?[\u0600-\u06FF][^'"]{0,300}?)\1""", h):
    add(m.group(2))

json.dump(list(out), open('/tmp/msg_candidates.json', 'w'), ensure_ascii=False)
print('candidates:', len(out))
