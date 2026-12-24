# مراجعة الفيدباك الأسبوعية (24 ديسمبر): الست نقاط اللي اتقالت، كل واحدة بفحص.
# التشغيل من جذر المستودع: python3 tests/feedback_dec24_suite.py
import sys, os, re, io, json, time, glob

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(ROOT, 'app', 'src', 'main', 'python'))
import api  # noqa: E402

bad = 0
n = 0


def fail(msg):
    global bad
    bad += 1
    print('BAD', msg)


def solve(text, secs=20):
    sm = json.loads(api.smart(text)) if isinstance(api.smart(text), str) else api.smart(text)
    raw = api.run_limited('live', text, sm.get('route', ''), '', '', secs)
    return sm, (json.loads(raw) if isinstance(raw, str) else raw)


# 1) المعادلات التفاضلية: كل الأشكال اللي كانت بترجع "تعذّر الحساب" لازم تتحل
ODE_OK = [
    "y''+3y'+2y=0, y(0)=1, y'(0)=0",
    "y''+3y'+2y=0 y(0)=1 y'(0)=0",                       # من غير فاصلة
    "y''+3y'+2y=0, y(0)=1 y'(0)=0",
    "y''+3y'+2y=0\ny(0)=1\ny'(0)=0",                     # كل شرط في سطر
    "y''' - 2y'' - y' + 2y = 0 y(0)=1 y'(0)=0 y''(0)=0",  # تالتة رتبة من غير فواصل
    "y'' + 4y = sin(2x)",
    "y'''' - y = 0",
    "Y'' + Y = 0",                                        # Y كبيرة
    "Y'' - 3Y' + 2Y = 0, Y(0)=1, Y'(0)=0",
    "dy/dt = y^2, y=1 at t=0",
    "dy/dt=y^2 with y(0)=1",
    "y'' + y = 0 where y(0)=0 and y'(0)=1",
]
for c in ODE_OK:
    n += 1
    try:
        sm, r = solve(c)
        if not r.get('ok'):
            fail('ODE still fails: %s -> %s' % (c, r.get('result')))
        elif '✓' not in json.dumps(r, ensure_ascii=False):
            fail('ODE solved without a verification mark: %s' % c)
    except Exception as ex:
        fail('ODE raised for %s: %r' % (c, ex))

# 2) كلمة prime = مشتقة، وأرقام أولية لسه شغالة
n += 1
_, r = solve('y prime + y = 0')
if not r.get('ok'):
    fail('"y prime" is not accepted as a derivative: %s' % r.get('result'))
n += 1
_, r = solve('y double prime + 3 y prime + 2 y = 0, y(0)=1, y prime(0)=0')
if not r.get('ok'):
    fail('"y double prime" is not accepted: %s' % r.get('result'))
for q in ('is 17 prime', 'prime factors of 91'):
    n += 1
    try:
        _, r = solve(q)
        if not r.get('ok'):
            fail('prime-number question broke: %s -> %s' % (q, r.get('result')))
    except Exception as ex:
        fail('prime-number question raised: %s %r' % (q, ex))

# 3) ممنوع كود داخلي يوصل للشاشة
n += 1
pat = re.compile(r'InputError\(\s*"([^"]{1,80})"')
codes = []
for f in sorted(glob.glob(os.path.join(ROOT, 'app/src/main/python/*.py'))):
    for m in pat.finditer(io.open(f, encoding='utf-8').read()):
        codes.append(m.group(1))
bare = [(c, api._label(c)) for c in codes if len(api._label(c).split()) <= 1 and len(api._label(c)) <= 14]
if bare:
    fail('internal codes still reach the screen: %s' % bare[:6])
n += 1
if api._label('⚠ نظام') in ('⚠ نظام', '⚠ System'):
    fail('the "system" code still shows as a code')

# 4) تحليل الدالة على كثيرة حدود كاملة، ومفيش "نوع غير معروف"
for e in ('x^2+3x+2', 'x^3-3x+1', 'x^2-4'):
    n += 1
    try:
        import engine
        r = engine.analyze(e)
        txt = json.dumps(r, ensure_ascii=False)
        if not r.get('ok') or 'المجال' not in txt or 'المدى' not in txt:
            fail('function analysis is not complete for %s' % e)
        if 'غير معروف' in txt:
            fail('function analysis shows "unknown type" for %s' % e)
    except Exception as ex:
        fail('function analysis raised for %s: %r' % (e, ex))

# 5) مدخلات مشوهة: ترفض بسرعة وبرسالة مفهومة، مش timeout ومش "تعذّر الحساب"
MALFORMED = ['x^', '2^', 'x^^2', 'x^2^', 'sin(', 'ln(', 'x+', 'x*', '()', '^^', ')', 'x^(', '2x^']
for c in MALFORMED:
    n += 1
    t0 = time.time()
    try:
        sm, r = solve(c, 15)
        lab = str(r.get('result') or '')
        if not r.get('ok') and ('تعذّر الحساب' in lab):
            fail('malformed input %r gives the generic failure' % c)
    except Exception as ex:
        lab = str(ex)
        if 'وقت طويل' in lab or 'timeout' in lab.lower():
            fail('malformed input %r timed out' % c)
    if time.time() - t0 > 3:
        fail('malformed input %r took %.1fs' % (c, time.time() - t0))

# 6) رسائل الخطأ الجديدة ليها ترجمة كاملة في msgs.js
n += 1
js = io.open(os.path.join(ROOT, 'app/src/main/assets/msgs.js'), encoding='utf-8').read()
need = [api._label(k) for k in ('⚠ نظام', '⚠ ناقص', '⚠ شرط', '⚠ رتبة', '∄ حل', '∄ شروط', '⚠ متجه صفري',
                                '⚠ مفيش مقام', '⚠ ما اتفككتش', 'نوع غير معروف')]
need += ['⚠ الشرط أو المعادلة ناقصة. اكتب: y\'\'+3y\'+2y=0, y(0)=1, y\'(0)=0',
         '⚠ دي مش معادلة تفاضلية: مفيش مشتقة فيها',
         '⚠ النظام لازم فيه معادلتين على الأقل']
for s in need:
    if '"%s":"' % s.replace('"', '\\"') not in js:
        fail('no English row for: %s' % s[:60])

print(n, 'checks, bad', bad)
