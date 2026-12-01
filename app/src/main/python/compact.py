"""Compact final answers: factor, powers, trig identities, log laws, a common exponential base.
Every candidate must equal the original numerically on real sample points AND must not be real where the original is not
(no extended domain, no changed branch). Anything unverified is rejected and the original is kept."""
import sympy as sp

_VALS = [-2.3, -0.7, 0.4, 0.9, 1.6, 2.7, 3.4, -1.3]

def _num(e, sub):
    try:
        z = complex(sp.N(e.subs(sub), 30))
    except Exception:
        return None
    if z != z or abs(z) == float('inf'): return None
    return z

def _real(z): return z is not None and abs(z.imag) <= 1e-12 * (1 + abs(z))

def equivalent(a, b, syms=None, n=24, need=6):
    """True only if b equals a wherever a is real, and b is not real where a is not."""
    syms = sorted((a.free_symbols | b.free_symbols) if syms is None else syms, key=str)
    good = 0
    for j in range(n):
        sub = {s: _VALS[(j * (i + 3) + i) % len(_VALS)] + 0.013 * j for i, s in enumerate(syms)}
        za, zb = _num(a, sub), _num(b, sub)
        if _real(za):
            if not _real(zb) or abs(za - zb) > 1e-9 * (1 + abs(za)): return False
            good += 1
        elif za is not None and zb is not None and _real(zb) and abs(za.imag) > 1e-9: return False   # b real where a is genuinely complex
        elif za is None and _real(zb): return False                                                    # a undefined, b defined
    return good >= need

def exp_factor(e):
    """polynomial in one exponential: exp((c-x)/3) powers -> factor in z = exp((c-x)/3)."""
    ex = sp.expand(e, power_exp=False)
    exps = list(ex.atoms(sp.exp))
    if not exps: return e
    args = [a.args[0] for a in exps]
    for u0 in sorted(args, key=lambda a: sp.count_ops(a)):
        try:
            rs = [sp.nsimplify(sp.simplify(a / u0)) for a in args]
        except Exception:
            continue
        if not all(r.is_Rational and r > 0 for r in rs): continue
        D = sp.ilcm(*[r.q for r in rs]) if rs else 1
        u = u0 / D; z = sp.Dummy('z', positive=True)
        sub = ex.replace(lambda q: isinstance(q, sp.exp), lambda q: z ** sp.simplify(q.args[0] / u))
        if sub.has(sp.exp): continue
        f = sp.factor(sub)
        if f != sub: return f.subs(z, sp.exp(u))
    return e

def _log_combine(e): return sp.logcombine(e, force=True)

TRANSFORMS = [('factor', sp.factor), ('exp', exp_factor), ('trig', sp.trigsimp), ('log', _log_combine),
              ('powers', sp.powsimp), ('simp', sp.simplify)]

def _funcs(e): return {type(a) for a in sp.preorder_traversal(e) if isinstance(a, sp.Function)}

def _const_nest(e):
    """how many times an arbitrary constant (C, C1, ...) sits inside an exponent or a log argument"""
    n = 0
    for a in sp.preorder_traversal(e):
        if isinstance(a, sp.Pow) and any(str(f).startswith('C') for f in a.exp.free_symbols): n += 1
        elif isinstance(a, sp.log) and any(str(f).startswith('C') for f in a.args[0].free_symbols): n += 1
    return n

def _mixed(e):
    """a product that has a sum of different arbitrary constants as a factor: (C1*a + C2)*b hides the C1*.. + C2*.. shape of the book answer"""
    for a in sp.preorder_traversal(e):
        if isinstance(a, sp.Mul):
            for f in a.args:
                if isinstance(f, sp.Add) and len({str(q) for q in f.free_symbols if str(q).startswith('C')}) >= 2: return True
    return False

def compact(e, rounds=2):
    """returns (new_expr, [kinds applied]); (e, []) when nothing safe and shorter exists"""
    import os
    if os.environ.get("CALC_NO_COMPACT"): return e, []   # test switch: baseline run for before/after comparisons
    cur, kinds = e, []
    base = sp.count_ops(e)
    for _ in range(rounds):
        changed = False
        for name, f in TRANSFORMS:
            try:
                c = f(cur)
            except Exception:
                continue
            if c == cur: continue
            if _mixed(c) and not _mixed(e): continue
            if _const_nest(c) > _const_nest(e): continue   # no constants hidden in exponents or logs (C2*x*ln x must not become ln(x^(C2 x)))
            if not _funcs(c) <= (_funcs(e) | {sp.Abs}): continue   # never introduce a new kind of function (sinh from exp, ...)
            if sp.count_ops(c) < sp.count_ops(cur) and equivalent(e, c):
                cur = c; changed = True
                kinds.append((name, c))
        if not changed: break
    if sp.count_ops(cur) >= base: return e, []
    return cur, kinds

REASON = {'factor': "نجمع الحدود ونحلل لعوامل ونكتب العوامل المكررة كقوة",
          'exp': "نكتب التعبير بدلالة الأس المشترك ثم نحلله لعوامل",
          'trig': "نستخدم المتطابقات المثلثية للتبسيط",
          'log': "نستخدم قوانين اللوغاريتم لدمج الحدود",
          'powers': "نجمع القوى المتشابهة",
          'simp': "نبسط التعبير"}
def reason(k): return REASON[k]
