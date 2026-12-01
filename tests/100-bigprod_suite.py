# Regression class: heavy products/quotients of many factors, nested roots,
# composite logs / inverse trig (the Dec-2025 WhatsApp long function).
# Checks: engine.derivative returns ok=True, result matches sympy.diff
# numerically at complex points, and completes fast (no full-simplify blowup).
import sys, time, random
sys.path.insert(0, 'app/src/main/python')
import engine as E, sympy as sp

x = sp.Symbol('x')

POOL = [
    "(2x^2+3)", "(-7x^2+(4/3)x)", "(x^2+2x-5)^(1/4)", "(3x^3-x+2)",
    "sqrt(sqrt(sqrt(sqrt(x+1))))", "sqrt(sqrt(x^2+1))", "(x+1)^(1/16)",
    "(2ln(cos(x))+sqrt(2)/x)^(1/3)", "ln(sin(cos(x)+(x^2)^(1/3)))",
    "arcsin(ln(x^2)+2x+1)", "sin(sqrt(x^2+1))", "arctan(x^2+1)",
    "cos(ln(x^2+1))", "e", "pi", "(5x-2)^(3/2)", "exp(2x)",
    "ln(x^2+3)", "sec(x^2)", "(x^4+2x)^(1/5)", "sqrt(x^3+2x)",
]

def gen(rng):
    n = rng.randint(4, 7); m = rng.randint(1, 3)
    num = "*".join(rng.choice(POOL) for _ in range(n))
    den = "*".join(rng.choice(POOL) for _ in range(m))
    return f"(({num})/({den}))"

BIG_F = "((2x^2+3)(-7x^2+(4/3)x)*(2ln(cos(x))+sqrt(2)/x)^(1/3)*sqrt(sqrt(sqrt(sqrt(x+1))))*e*(x^2+2x-5)^(1/4))/(ln(sin(cos(x)+(x^2)^(1/3)))*arcsin(ln(x^2)+2x+1)*sin(sqrt(x^2+1)))"
PTS = [2+1j, 1.5+2j, -2+1j]

def numok(f, d):
    dt = sp.diff(f, x)
    for p in PTS:
        a = complex(dt.subs(x, p).evalf(25)); b = complex(d.subs(x, p).evalf(25))
        if abs(a-b)/max(1e-30, abs(a)) > 1e-10: return False
    return True

def main():
    start = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    count = int(sys.argv[2]) if len(sys.argv) > 2 else 100
    rng = random.Random(20251130)
    cases = [BIG_F] + [gen(rng) for _ in range(399)]
    cases = cases[start:start+count]
    fails = []; tmax = 0.0; t0 = time.time()
    for i, F in enumerate(cases):
        t = time.time()
        try:
            r = E.derivative(F, 1, 'x')
            el = time.time()-t; tmax = max(tmax, el)
            d = E.P(r['result'])
            if not r['ok'] or not numok(E.P(F), d):
                fails.append((start+i, 'check', F[:80]))
        except Exception as ex:
            fails.append((start+i, str(ex)[:60], F[:80]))
    print(f"bigprod cases {start}..{start+len(cases)-1}: {len(cases)-len(fails)}/{len(cases)} ok, "
          f"tmax={tmax:.1f}s total={time.time()-t0:.1f}s")
    for f_ in fails[:10]: print('FAIL', f_)
    return 1 if fails else 0

sys.exit(main())
