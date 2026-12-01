"""Input path for ODEs: every way of writing dy/dx, d2y/dx2 and y', y'' must give the SAME preview and the SAME solution as the
canonical y' form. Class generated (templates x wrappers x extra forms), nothing tuned on one example. Also (dy/dx)^n keeps its power,
y'(x) is a derivative with its argument, y'(x+1) is a product. Runs the real api.run entry used by the app."""
import sys, os, json, re
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'src', 'main', 'python'))
import api
def run(k, a):
    r = api.run(k, a); return json.loads(r) if isinstance(r, str) else r
# templates: D1 = dy/dx, D2 = d2y/dx2 ; canonical form uses y' and y''
T1 = ["x*D1=4*y", "D1+2*y=e^(-x)", "(x+1)*D1=y", "x*D1+y=x^2", "D1=y/x", "D1*cos(x)+y*sin(x)=1", "2*x*D1=y", "D1=3*x^2*y"]
T2 = ["D2+D1=0", "x*D2+D1=0", "D2-3*D1+2*y=0", "x^2*D2-3*x*D1+3*y=2*x^4*e^x"]
W1 = ["dy/dx", "(dy/dx)", "(dy)/(dx)", "((dy)/(dx))", "(((dy)/(dx)))", "y'", "dy/dx"]
W2 = ["d^2y/dx^2", "(d^2y)/(dx^2)", "((d^2y)/(dx^2))", "(d^2y/dx^2)", "y''"]
def forms(t, d1, d2):
    return t.replace('D2', d2).replace('D1', d1)
fails = 0; n = 0
def check(s, canon, cache={}):
    global fails, n
    n += 1
    if canon not in cache: cache[canon] = (run('preview', canon), run('smart', canon))
    cp, cs = cache[canon]
    p, r = run('preview', s), run('smart', s)
    bad = []
    if not p.get('ok'): bad.append('preview not ok')
    elif p.get('latex') != cp.get('latex'): bad.append('preview %r != canonical %r' % (p.get('latex'), cp.get('latex')))
    elif re.search(r"(?<![a-z])d\s*y|\\frac\{y\}", p.get('latex', '')): bad.append('d-artifact in preview')
    if not r.get('ok') and not cs.get('ok'): pass  # solver limit, same as canonical form (not an input problem)
    elif not r.get('ok'): bad.append('solve not ok')
    elif r.get('result') != cs.get('result'): bad.append('result %r != canonical %r' % (str(r.get('result'))[:60], str(cs.get('result'))[:60]))
    if bad: fails += 1; print('FAIL', repr(s), bad)
for t in T1:
    canon = forms(t, "y'", "y''")
    for w in W1: check(forms(t, w, "y''"), canon)
for t in T2:
    canon = forms(t, "y'", "y''")
    for w2 in W2:
        for w1 in ["dy/dx", "((dy)/(dx))", "y'"]:
            check(forms(t, w1, w2), canon)
# powers keep the power on the derivative
for base, canon in [("((dy)/(dx))^2=4*y", "(y')^2=4*y"), ("(dy/dx)^2=4*y", "(y')^2=4*y"), ("y+((dy)/(dx))^2=x", "y+(y')^2=x"), ("((d^2y)/(dx^2))^2+y=0", "(y'')^2+y=0")]:
    check(base, canon)
# argument and product forms
check("y'(x)+y=0", "y'+y=0"); check("y''(x)-y(x)=0", "y''-y=0"); check("y'(x+1)=y", "(x+1)*y'=y"); check("y' (x + 1)=y", "(x+1)*y'=y")
print('input_ode', n - fails, '/', n)
print('input_ode_suite', 'FAIL' if fails else 'ALL GREEN'); sys.exit(1 if fails else 0)
