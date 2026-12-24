# تكاملات ناتجها دالة خاصة: لوحة الخطوات ممنوع تعيد كتابة التكامل من غير أي اشتقاق.
# اللي بيتفحص: مفيش خطوة "بقاعدة جاهزة"، فيه سطر تعريف واحد فيه اسم الدالة، والناتج بيتحقق بالاشتقاق،
# والحالات العادية لسه بتوري خطواتها الحقيقية.
# التشغيل من جذر المستودع: python3 tests/specialfn_suite.py
import sys, os, re, io

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(ROOT, 'app', 'src', 'main', 'python'))
import engine  # noqa: E402
import sympy as sp  # noqa: E402

FAKE = re.compile(r'(بقاعدة جاهزة|بالطريقة الرمزية|نحسبها مباشرة)')
NODEF = 'التكامل ده ملوش دالة أولية'
bad = 0
n = 0


def fail(msg):
    global bad
    bad += 1
    print('BAD', msg)


def steps_of(r):
    out = []
    for s in r.get('steps') or []:
        out.append(s if isinstance(s, str) else (s.get('ar') or s.get('t') or ''))
    return out


SPECIAL = [
    ('exp(3*x)/x', 'Ei'), ('exp(x)/x', 'Ei'), ('exp(-2*x)/x', 'Ei'),
    ('sin(x)/x', 'Si'), ('cos(x)/x', 'Ci'), ('sinh(x)/x', 'Shi'), ('cosh(x)/x', 'Chi'),
    ('exp(-x**2)', 'erf'), ('exp(x**2)', 'erfi'), ('1/log(x)', 'Ei'),
    ('sin(x**2)', 'S(u)'), ('cos(x**2)', 'C(u)'),
    ('sin(x)/x**2', 'Ci'), ('exp(x)*log(x)', 'Ei'), ('erf(x)', 'erf'),
    ('exp(-x**2)*x**2', 'erf'), ('log(x)**2/x', None), ('besselj(0,x)', 'pFq'),
]

for expr, marker in SPECIAL:
    n += 1
    try:
        r = engine.integral(expr)
    except Exception as ex:
        fail('%s raised %s' % (expr, ex))
        continue
    if not r.get('ok'):
        fail('%s did not solve: %s' % (expr, r.get('result')))
        continue
    st = steps_of(r)
    if not st or not st[0].startswith('المطلوب'):
        fail('%s first step is not the problem line: %s' % (expr, st[:1]))
        continue
    integrand = st[0].split('∫', 1)[-1].strip()
    for s in st[1:]:
        if FAKE.search(s):
            fail('%s has a step that just restates the problem: %s' % (expr, s[:90]))
        # خطوة فيها نفس التكامل وبس، من غير أي يساوي: إعادة كتابة للمسألة
        if '∫' in s and integrand[:12] in s and '=' not in s:
            fail('%s has a bare restatement step: %s' % (expr, s[:90]))
    if marker and not any(NODEF in s for s in st):
        fail('%s has no plain "no elementary antiderivative" line' % expr)
    if marker and marker not in ' '.join(st):
        fail('%s never names %s in its steps' % (expr, marker))
    chk = str(r.get('check') or '')
    if '✓' not in chk:
        fail('%s result is not verified: %r' % (expr, chk))

# الحالات العادية لازم تفضل بخطواتها الحقيقية
ORDINARY = [
    ('x**2', 'قاعدة القوة'), ('sin(x)', 'قاعدة أساسية'), ('1/(x**2+1)', 'صيغة جاهزة'),
    ('log(x)', 'بالتجزيء'), ('exp(-x**2)*x', 'نعوّض'), ('x**3-2*x', None),
]
for expr, marker in ORDINARY:
    n += 1
    try:
        r = engine.integral(expr)
    except Exception as ex:
        fail('%s raised %s' % (expr, ex))
        continue
    st = steps_of(r)
    if not r.get('ok'):
        fail('%s did not solve' % expr)
        continue
    if marker and not any(marker in s for s in st):
        fail('%s lost its real step (%s): %s' % (expr, marker, st))
    for s in st[1:]:
        if FAKE.search(s):
            fail('%s still has a restating step: %s' % (expr, s[:90]))

# التكامل المحدد اللي ناتجه دالة خاصة
n += 1
r = engine.integral('sin(x)/x', '0', 'oo')
if not r.get('ok') or str(r.get('result')).strip() not in ('pi/2', 'π/2'):
    fail('sin(x)/x from 0 to oo gave %r' % (r.get('result'),))

# كل سطر تعريف لازم يكون له ترجمة كاملة في msgs.js
n += 1
js = io.open(os.path.join(ROOT, 'app', 'src', 'main', 'assets', 'msgs.js'), encoding='utf-8').read()
for cls, name, dfn, canon in engine._SPEC_INFO:
    sent = engine.spec_sentence(cls)
    if '"%s":"' % sent.replace('"', '\\"') not in js:
        fail('no English row in msgs.js for the %s definition line' % cls.__name__)

print(n, 'checks, bad', bad)
