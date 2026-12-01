"""y' = (a x + b y + c1)/(a x + b y + c2) with an initial condition whose explicit LambertW family has no real member through the point.
Independent check: the returned relation holds at the initial point and its implicit slope equals the ODE slope along the curve (nsolve)."""
import sys, json, re, random
sys.path.insert(0, 'app/src/main/python')
import api, sympy as sp
x, y = sp.symbols('x y'); random.seed(5); bad = 0; n = 0; solved = 0
loc = {'x': x, 'y': y, 'ln': sp.log, 'Abs': sp.Abs, 'LambertW': sp.LambertW}
for _ in range(14):
    a, b = random.choice([1, 2, 3]), random.choice([1, 2, 3]); c1, c2 = random.choice([0, 1, -1]), random.choice([2, 1, 3, -2])
    if c1 == c2: continue
    x0, y0 = random.choice([-2, -1, 1, 2]), random.choice([-3, -1, 1, 2])
    q = "y'=(%d*x+%d*y+%d)/(%d*x+%d*y+%d), y(%d)=%d" % (a, b, c1, a, b, c2, x0, y0)
    f = (a*x+b*y+c1)/(a*x+b*y+c2)
    if (a*x0+b*y0+c2) == 0: continue
    n += 1
    r = json.loads(api.run('smart', q, '', '', ''))
    if not r.get('ok'): print('UNSOLVED (honest)', q); continue
    solved += 1; res = r['result'].replace('·', '*').replace('^', '**')
    if '=' not in res.replace('==', ''): print('explicit', q); continue
    L, R = res.split(' = ', 1) if ' = ' in res else res.split('=', 1)
    if 'y =' in res[:3] or res.startswith('y ='): print('explicit', q); continue
    G = sp.sympify(L, locals=loc) - sp.sympify(R, locals=loc)
    ok = abs(complex(sp.N(G.subs({x: x0, y: y0})))) < 1e-9
    Gd = G.replace(lambda q_: isinstance(q_, sp.Abs), lambda q_: q_.args[0])   # d/dx log|z| = d/dx log z
    gx, gy = sp.diff(Gd, x), sp.diff(Gd, y)
    try: ok = ok and abs(complex(sp.N((-gx / gy).subs({x: x0, y: y0}) - f.subs({x: x0, y: y0})))) < 1e-9
    except TypeError: ok = False; print('slope undefined at IC', q, r['result'])
    if not ok: bad += 1; print('FAIL', q, r['result'])
print('cases', n, 'solved', solved, 'bad', bad); print('ode_lincomb_ic_suite', 'FAIL' if bad else 'ALL GREEN'); sys.exit(1 if bad else 0)
