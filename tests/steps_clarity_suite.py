"""Step-text clarity class (v0.37.0): pins the Arabic step wording fixed in this round.
- multivar-limit path labels carry the actual point, never the placeholders a/b
- 2x2 determinant shows the rule sentence and the substitution, not bare fragments
- transform steps use full labels (no 'الناتج للحد' fragment)
- matrix operands are named, not single letters
DEV set: strings are pinned on purpose; update only with the wording."""
import sys, os, json, re
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'app', 'src', 'main', 'python'))
import api
bad = 0
def chk(cond, name, ctx=''):
    global bad
    if not cond: bad += 1; print('FAIL', name, ctx)

def steps(q):
    r = json.loads(api.run_limited('smart', q, '', '', ''))
    return r, [s.get('t', '') if isinstance(s, dict) else str(s) for s in (r.get('steps') or [])]

# multivar limit: labels substitute the point
r, ts = steps('lim (x,y)->(0,0) x*y/(x^2+y^2)')
paths = [t for t in ts if t.startswith('على المسار')]
chk(len(paths) >= 5, 'paths present', str(paths))
chk(not any(re.search(r'\b[ab]\b', p) for p in paths), 'no placeholder a/b in path labels', str(paths))
chk(any('y = x' in p and '^' not in p for p in paths), 'linear path readable', str(paths))
r, ts = steps('lim (x,y)->(1,2) (x-1)*(y-2)/((x-1)^2+(y-2)^2)')
paths = [t for t in ts if t.startswith('على المسار')]
chk(len(paths) >= 5 and any('y = x + 1' in p for p in paths), 'shifted point substituted', str(paths))

# 2x2 determinant: rule sentence + substitution + named result
r, ts = steps('det [[1,2],[3,4]]')
chk(ts[0] == 'المصفوفة', 'matrix named', str(ts))
chk('قاعدة المحدد 2×2' in ts, 'det rule present', str(ts))
chk('نعوّض بالقيم' in ts, 'det substitution present', str(ts))
chk('الناتج' in ts, 'det result named', str(ts))
chk('ad−bc' not in ts and 'det' not in ts and 'A' not in ts, 'no bare fragments', str(ts))

# 3x3 determinant keeps the expansion label
r, ts = steps('det [[1,2,3],[0,1,4],[5,6,0]]')
chk('فك الصف 1' in ts and 'الناتج' in ts, 'det 3x3 labels', str(ts))

# transforms: full labels
for q in ('laplace sin(2t)', 'ilaplace 1/(s^2+4)', 'ztrans n^2'):
    r, ts = steps(q)
    chk(not any('الناتج للحد' in t for t in ts), 'no transform fragment ' + q, str(ts))

# two-operand matrix op: both matrices named
_r = api.run('matrix', 'MAT[[1,2],[3,4]] , MAT[[5,6],[7,8]]', 'mul', '')
_r = json.loads(_r) if isinstance(_r, str) else _r
ts = [s.get('t', '') if isinstance(s, dict) else str(s) for s in (_r.get('steps') or [])]
chk('المصفوفة الأولى' in ts and 'المصفوفة الثانية' in ts, 'two operands named', str(ts))

# i18n: new keys present in every language section
data = json.loads(re.match(r'window\.I18N_DATA=(\{.*\});?\s*$', open(os.path.join(os.path.dirname(__file__), '..', 'app', 'src', 'main', 'assets', 'i18n_data.js')).read(), re.S).group(1))
for k in ('ناتج الحد', 'المصفوفة الأولى', 'المصفوفة الثانية', 'قاعدة المحدد 2×2', 'نعوّض بالقيم', 'فك الصف 1'):
    for l in ('en', 'es', 'fr', 'de', 'pt', 'tr', 'zh'):
        chk(k in data[l], 'i18n %s %s' % (l, k))

print('steps_clarity_suite', 'FAILS %d' % bad if bad else 'ALL GREEN')
sys.exit(1 if bad else 0)
