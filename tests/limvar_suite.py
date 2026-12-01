"""Limits in a variable other than x. The app used to compute EVERY limit w.r.t. x because the variable letter was dropped
between parsing and engine.limit: lim h->0 (2(x+h)^2-(2x^2))/h wrongly gave 2*h (the x->0 limit). Now the letter drives the limit.
Generated dev set: polynomial difference quotients (result must equal f'(x) and must not contain h), named-function quotients,
Ahmed's exact screenshot forms, standard limits in t/u/h/n, one-sided in h, and an x-variable regression guard."""
import json, sys, os, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'src', 'main', 'python'))
import sympy as sp, api
x, h = sp.symbols('x h')
random.seed(11)
bad = 0; n = 0

def run(s):
    return json.loads(api.run_limited('smart', s, '', '', '', 30))

def chk(s, want=None, deriv=None, noh=True):
    """want: exact sympy value to equal; deriv: f whose x-derivative the result must equal; noh: result must not contain h."""
    global bad, n
    n += 1
    r = run(s)
    if not r.get('ok'):
        bad += 1; print('BAD notok', s, r.get('result')); return
    res = r['result']
    try:
        e = api.PR(res)
    except Exception:
        bad += 1; print('BAD parse', s, res); return
    if noh and e.has(h):
        bad += 1; print('BAD h-in-result', s, res); return
    if deriv is not None:
        if sp.simplify(e - sp.diff(deriv, x)) != 0:
            bad += 1; print('BAD deriv', s, res, '!= d/dx', sp.sstr(deriv)); return
    if want is not None and sp.simplify(e - want) != 0:
        bad += 1; print('BAD value', s, res, '!=', sp.sstr(want)); return
    print('OK ', s, '->', res)

# 1) polynomial difference quotients, both unbracketed and bracketed-subtrahend forms (Ahmed's screenshot shape)
for _ in range(12):
    deg = random.randint(2, 4)
    co = [random.randint(-5, 5) for _ in range(deg)] + [random.randint(1, 5)]
    terms = [(k, c) for k, c in enumerate(co) if c]
    if not terms or max(k for k, _ in terms) < 2: continue
    fx = '+'.join('%d*x^%d' % (c, k) if k > 1 else ('%d*x' % c if k == 1 else '%d' % c) for k, c in terms).replace('+-', '-')
    fh = '+'.join('%d*(x+h)^%d' % (c, k) if k > 1 else ('%d*(x+h)' % c if k == 1 else '%d' % c) for k, c in terms).replace('+-', '-')
    f = sum(c * x**k for k, c in terms)
    fxneg = '+'.join(('%d*x^%d' % (-c, k) if k > 1 else ('%d*x' % -c if k == 1 else '%d' % -c)) for k, c in terms).replace('+-', '-')
    chk('lim h->0 (%s-(%s))/h' % (fh, fx), deriv=f)          # bracketed (2x^2) shape
    chk('lim h->0 (%s%s)/h' % (fh, ('+' + fxneg) if not fxneg.startswith('-') else fxneg), deriv=f)   # per-term negated, unbracketed

# 2) Ahmed's exact screenshot input
chk('lim h->0 (2(x+h)^2-(2x^2))/h', want=4 * x)
chk('lim h->0 (2(x+h)^2-2x^2)/h', want=4 * x)

# 3) named-function difference quotients
chk('lim h->0 (sin(x+h)-sin(x))/h', want=sp.cos(x))
chk('lim h->0 (cos(x+h)-cos(x))/h', want=-sp.sin(x))
chk('lim h->0 (e^(x+h)-e^x)/h', want=sp.exp(x))
chk('lim h->0 (ln(x+h)-ln(x))/h', want=1 / x)
chk('lim h->0 (sqrt(x+h)-sqrt(x))/h', want=1 / (2 * sp.sqrt(x)))
chk('lim h->0 ((x+h)^3-x^3)/h', want=3 * x**2)
chk('lim h->0 (a*(x+h)-a*x)/h', want=sp.Symbol('a'), noh=True)

# 4) standard limits in other variables
chk('lim t->0 sin(t)/t', want=sp.Integer(1), noh=False)
chk('lim u->0 (e^u-1)/u', want=sp.Integer(1), noh=False)
chk('lim h->0 (1-cos(h))/h^2', want=sp.Rational(1, 2), noh=False)
chk('lim n->oo (2n^2+1)/(n^2+3)', want=sp.Integer(2), noh=False)
chk('lim t->3 (t^2-9)/(t-3)', want=sp.Integer(6), noh=False)

# 5) one-sided in h (string compare for the infinity results)
for s, w in [('lim h->0+ 1/h', '∞'), ('lim h->0- 1/h', '-∞')]:
    n += 1; r = run(s)
    if not r.get('ok') or r['result'] != w:
        bad += 1; print('BAD dir', s, r.get('result'))
    else: print('OK ', s, '->', r['result'])

# 6) x-variable regression guard (the classic path must be unchanged)
chk('lim x->0 sin(x)/x', want=sp.Integer(1), noh=False)
chk('lim x->2 (x^2-4)/(x-2)', want=sp.Integer(4), noh=False)

print('limvar_suite', 'ALL GREEN %d' % n if not bad else 'FAIL %d/%d' % (bad, n))
sys.exit(1 if bad else 0)
