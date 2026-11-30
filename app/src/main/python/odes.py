# -*- coding: utf-8 -*-
"""قسم المعادلات التفاضلية: خطوات رياضية فقط (بدون جمل شرح)، الحل بأكتر من طريقة، شروط ابتدائية عند أي نقطة."""
import re, math
import sympy as sp
import engine as E
import trans as T
from engine import InputError, PR, S

def _fx(e): return T._fx(e)
def _st(ar, *parts): return T._st(ar, *parts)

_DN = {'x': sp.Symbol('Q'), 'y': sp.Symbol('W'), 'z': sp.Symbol('V'), 't': sp.Symbol('U')}

_FORM = {}
_DRE = r'(?:(?<![A-Za-z])|(?<=[xyzt]))d([xyzt])(?![A-Za-z0-9(])'


_BACK = {}
_TOK = r"(?<![A-Za-z\\])([xyz])(?![A-Za-z])"
def _remap(s, mp):
    return re.sub(_TOK, lambda m: mp.get(m.group(1), m.group(1)), s)

def fixdp(t):
    """dx(...) و (...)dx : لو فيه تفاضلين او اكتر والمعادلة فيها = نعتبر dx تفاضل مش d*x"""
    if '=' in t and len(re.findall(r'(?<![A-Za-z])d[xyzt](?![A-Za-z0-9])', t)) >= 2:
        t = re.sub(r'((?<![A-Za-z])d[xyzt])\s*\(', r'\1*(', t)
    return t

def canon_deriv(t, partial=True):
    """يوحّد كتابة المشتقات: ((dx)/(dt)) و (dx/dt) و d/dt(x) و ∂x/∂t كلها تبقى dx/dt"""
    if partial: t = t.replace('∂', 'd')
    DN = r'd\^?\{?\d?\}?\s*\(?\s*[xyzt]\s*\)?'
    DD = r'd\s*\(?\s*[xyzt]\s*\)?\^?\{?\d?\}?'
    pat = re.compile(r'\(+\s*(' + DN + r')\s*\)*\s*/\s*\(*\s*(' + DD + r')\s*\)+')
    def core(m):
        sp_ = m.group(0); o = sp_.count('('); c = sp_.count(')')
        r = m.group(1).replace(' ', '') + '/' + m.group(2).replace(' ', '')
        r = re.sub(r'[()]', '', r)
        return '(' * max(o - c, 0) + r + ')' * max(c - o, 0)
    for _ in range(4):
        t2 = re.sub(r'(?<![A-Za-z0-9)\]])\(+\s*(' + DN + r')\s*\)*\s*/\s*\(*\s*(' + DD + r')\s*\)+', core, t)
        t2 = re.sub(r'(?<![A-Za-z0-9)\]])(' + DN + r')\s*\)*\s*/\s*\(+\s*(' + DD + r')\s*\)+', core, t2)
        if t2 == t: break
        t = t2
    if '=' in t:
        t = re.sub(r'(?<![A-Za-z])d\s*/\s*d([xyzt])\s*[\(\[]\s*([xyzt])\s*[\)\]]', lambda m: 'd' + m.group(2) + '/d' + m.group(1) if m.group(1) != m.group(2) else m.group(0), t)
        t = re.sub(r'(?<![A-Za-z])d\s*/\s*d([xyzt])\s+([xyzt])(?![A-Za-z0-9(])', lambda m: 'd' + m.group(2) + '/d' + m.group(1) if m.group(1) != m.group(2) else m.group(0), t)
    return t

def diffnorm(text):
    _BACK.clear()
    pm = re.search(r"(?<![A-Za-z])d\^?\{?\d?\}?\(?([a-z])\)?\s*/\s*\(?d\(?([xyzt])\)?(?![A-Za-z0-9(])", text)
    if pm and pm.group(1) != pm.group(2) and not (pm.group(1) == 'y' and pm.group(2) == 'x') and len(re.findall(r"(?<![A-Za-z])d\^?\{?\d?\}?\(?[a-z]\)?\s*/\s*\(?d", text)) == 1:
        N_, D_ = pm.group(1), pm.group(2)
        body = re.sub(r"(?<![A-Za-z])d\^?\{?\d?\}?\(?[a-z]\)?\s*/\s*\(?d\(?[xyzt]\)?\^?\{?\d?\}?\)?", "@", text)
        vs = set(re.findall(r"(?<![A-Za-z])([xyzt])(?![A-Za-z])", re.sub(r"[A-Za-z]{2,}", "", body)))
        if vs <= {N_, D_}:
            mp = {D_: 'x', N_: 'y'}
            def rv(m):
                return mp.get(m.group(1), m.group(1))
            t2 = re.sub(r"(?<![A-Za-z])([xyzt])(?![A-Za-z])", rv, text.replace(pm.group(0), "dy/dx", 1))
            r0 = _diffnorm(t2)
            _BACK[r0] = {'x': D_, 'y': N_}
            return r0
    return _diffnorm(text)

def _diffnorm(text):
    """dy/dx -> y' ، d2y/dx2 -> y'' ، M dx + N dy = 0 -> N y' + M = 0"""
    t = fixdp(text.replace('∂', 'd').replace('²', '2'))
    def hi(m):
        n = int(m.group(1) or 1)
        return m.group(2) + "'" * n
    t = re.sub(r"\(?\s*(?<![A-Za-z])d\^?\{?(\d?)\}?\s*\(?\s*([a-z])\s*\)?\s*/\s*\(?\s*d\s*\(?([a-z])\)?\s*\^?\{?\d?\}?\s*\)?(?![A-Za-z0-9(])", lambda m: hi(m), t)
    parts = T._split_top(t)
    out = []
    for p_ in parts:
        if '=' in p_ and re.search(_DRE, p_):
            lhs, rhs = p_.split('=', 1)
            def sub(z):
                return re.sub(_DRE, lambda m: ('*' if m.start() > 0 and (m.string[m.start() - 1].isalnum() or m.string[m.start() - 1] == ')') else '') + '(' + _DN[m.group(1)].name + ')', z)
            e = E.P(sub(lhs)) - E.P(sub(rhs))
            e = sp.expand(e)
            pres = [k for k in 'xyzt' if e.has(_DN[k])]
            if len(pres) != 2: raise InputError("⚠ dx/dy مش في صيغة مفهومة")
            I = 't' if 't' in pres else pres[0]
            D = pres[1] if pres[0] == I else pres[0]
            CD = e.coeff(_DN[D]); CI = e.coeff(_DN[I])
            if sp.expand(e - CD * _DN[D] - CI * _DN[I]) != 0: raise InputError("⚠ مش صيغة M dx + N dy")
            sy = {k: sp.Symbol(k) for k in 'xyzt'}
            tmp = {'x': sp.Symbol('Xtmp'), 'y': sp.Symbol('Ytmp')}
            mp = {sy[D]: tmp['y']}
            if I != 't': mp[sy[I]] = tmp['x']
            fin = {tmp['y']: sy['y'], tmp['x']: sy['x']}
            CD2 = CD.subs(mp, simultaneous=True).subs(fin)
            CI2 = CI.subs(mp, simultaneous=True).subs(fin)
            out.append(("(%s)*y' + (%s) = 0" % (E.S(CD2), E.S(CI2))).replace('·', '*'))
            back = {'y': D}
            if I != 't': back['x'] = I
            _BACK[out[-1]] = back
            if D == 'y' and I == 'x': _FORM[out[-1]] = (CI, CD)
            continue
        out.append(p_)
    r_ = ', '.join(out)
    if len(out) == 1 and r_ not in _BACK and not re.search(r"y'|y\s*\(", r_):
        pr = set(re.findall(r"(?<![A-Za-z])([xz])'", r_))
        if len(pr) == 1:
            a = pr.pop()
            if a == 'x' and not re.search(r'(?<![A-Za-z])t(?![A-Za-z])', r_) and re.search(r'(?<![A-Za-z])y(?![A-Za-z])', r_):
                mp = {'x': 'y', 'y': 'x'}
            else:
                mp = {a: 'y'}
            r2 = _remap(r_, mp)
            _BACK[r2] = {v_: k_ for k_, v_ in mp.items()}
            return r2
    return r_

def _prep(text):
    text = diffnorm(text)
    text = text.replace('٫', '.').replace('′', "'").replace('’', "'")
    parts = T._split_top(text)
    ics, eqs = [], []
    for p_ in parts:
        if re.match(r"^[a-z]('*)\s*\(\s*[^)]*\)\s*=", p_.replace(' ', '')) and re.match(r"^[a-z]'*\s*\(\s*[-+0-9a-z.*/^()]+\)\s*=", p_.replace(' ', '')) and not re.match(r"^[a-z]\s*\(\s*[xt]\s*\)\s*=", p_.replace(' ', '')) :
            ics.append(p_)
        elif '=' in p_: eqs.append(p_)
        else: raise InputError("⚠ ناقص")
    return eqs, ics

def _varof(text):
    return E.t if (re.search(r'(?<![A-Za-z])t(?![A-Za-z])', text) and not re.search(r'(?<![A-Za-z])x(?![A-Za-z])', re.sub(r"x'", '', text))) else E.x

def _order(eq):
    return max([len(m) for m in re.findall(r"y('*)", eq.replace('y(x)', 'y').replace('y(t)', 'y'))] or [0])

def _build(eq, v, order):
    Ys = sp.symbols('Y0:%d' % (order + 1))
    def conv(sd):
        sd = sd.replace('y(x)', 'y').replace('y(t)', 'y')
        for k in range(order, 0, -1): sd = sd.replace('y' + "'" * k, ' Y%d ' % k)
        sd = re.sub(r"(?<![A-Za-z])y(?![A-Za-z0-9])", " Y0 ", sd)
        return E.safe_parse(sd, dict(E._defs_locals(), **{'Y%d' % k: Ys[k] for k in range(order + 1)}))
    L, R = eq.split('=', 1)
    return sp.expand(conv(L) - conv(R)), Ys

def _parse_ics(ics, v):
    out = []
    for p_ in ics:
        m = re.fullmatch(r"y('*)\s*\(\s*(.+?)\s*\)\s*=\s*(.+)", p_.replace(' ', ''))
        if not m: raise InputError("⚠ شرط")
        out.append((len(m.group(1)), PR(m.group(2)), PR(m.group(3))))
    return out

def _hom(coefs, v):
    """الحل المتجانس من الجذور: (التعبير، قائمة الجذور)"""
    r = sp.Symbol('r')
    ch = sum(coefs[k] * r ** k for k in range(len(coefs)))
    rts = sp.roots(sp.Poly(ch, r))
    if sum(rts.values()) != len(coefs) - 1: return None, ch, rts
    Cs = iter(sp.symbols('C1:%d' % (len(coefs) + 1)))
    yh = 0; seen = set()
    for rt, m in rts.items():
        if rt in seen: continue
        if rt.is_real:
            for j in range(m): yh += next(Cs) * v ** j * sp.exp(rt * v)
            seen.add(rt)
        else:
            al, be = sp.re(rt), abs(sp.im(rt)); seen.add(rt); seen.add(sp.conjugate(rt))
            for j in range(m): yh += v ** j * sp.exp(al * v) * (next(Cs) * sp.cos(be * v) + next(Cs) * sp.sin(be * v))
    return yh, ch, rts

def _clean(e): return sp.simplify(e)

def _backmap(r, bk):
    r = dict(r)
    for k in ('result', 'latex'):
        if isinstance(r.get(k), str): r[k] = _remap(r[k], bk)
    st = []
    for s_ in r.get('steps', []):
        s_ = dict(s_); s_['segs'] = [dict(g, v=_remap(g['v'], bk)) if g.get('k') == 'm' and isinstance(g.get('v'), str) else g for g in s_.get('segs', [])]
        st.append(s_)
    r['steps'] = st
    return r

def solve_ode(text):
    key = diffnorm(text)
    bk = _BACK.get(key)
    r = _solve_ode(text)
    if bk and r.get('ok'): r = _backmap(r, bk)
    if key in _FORM and r.get('ok'):
        M, N = _FORM[key]
        try:
            x_, y_ = E.x, E.y
            My, Nx = sp.simplify(sp.diff(M, y_)), sp.simplify(sp.diff(N, x_))
            st0 = [_st("M dx + N dy = 0", ('m', _fx(M) + r"\,dx+\left(" + _fx(N) + r"\right)dy=0")),
                   _st("∂M/∂y , ∂N/∂x", ('m', r"M_y=" + _fx(My) + r",\ N_x=" + _fx(Nx)))]
            if sp.simplify(My - Nx) == 0:
                psi = sp.integrate(M, x_)
                st0.append(_st("تامة: ψ = ∫M dx", ('m', r"\psi=" + _fx(psi) + "+g(y)")))
            else:
                st0.append(_st("مش تامة", ('m', r"M_y\ne N_x")))
            r['steps'] = st0 + r.get('steps', [])
        except Exception:
            pass
    return r

def _solve_ode(text):
    eqs, ics = _prep(text)
    if len(eqs) > 1: return solve_system(', '.join(eqs + ics))
    eq = eqs[0]
    v = _varof(' , '.join(eqs + ics))
    order = _order(eq)
    if order == 0: raise InputError("⚠ ناقص")
    if order > 4: raise InputError("⚠ رتبة")
    F, Ys = _build(eq, v, order)
    yf = sp.Function('y'); yv = yf(v)
    sub = {Ys[0]: yv}; sub.update({Ys[k]: sp.diff(yv, v, k) for k in range(1, order + 1)})
    ode_eq = sp.Eq(F.subs(sub), 0)
    coefs = [F.coeff(Ys[k]) for k in range(order + 1)]
    g = sp.simplify(-(F - sum(coefs[k] * Ys[k] for k in range(order + 1))))
    linear = not (g.free_symbols & set(Ys)) and not any(c.free_symbols & set(Ys) for c in coefs)
    const = linear and all(not c.has(v) for c in coefs) and coefs[order] != 0
    ic_list = _parse_ics(ics, v)
    steps = [_st("المعادلة", ('m', _fx(ode_eq.lhs) + "=0"))]
    ics_at0 = ic_list and all(sp.simplify(p) == 0 for (_, p, _) in ic_list) and len(ic_list) == order and sorted(o for o, _, _ in ic_list) == list(range(order))
    # --- لابلاس: خطية بمعاملات ثابتة + شروط عند 0 + متغير t
    if const and ics_at0 and v == E.t:
        try:
            r = T.ode_ivp(text)
            r['steps'] = [_st("المعادلة", ('m', _fx(ode_eq.lhs) + "=0")), _st("طريقة لابلاس", ('m', r"\mathcal{L}\{y^{(n)}\}=s^{n}Y-\sum s^{n-1-k}y^{(k)}(0)"))] + r['steps'][2:]
            r['title'] = "معادلة تفاضلية (لابلاس)"
            return r
        except Exception:
            pass
    hints = ()
    try: hints = sp.classify_ode(ode_eq, yv)
    except Exception: pass
    sol, ex = E._run_capped(lambda: sp.dsolve(ode_eq, yv), 12)
    if sol is None:
        if ex == 'timeout': raise InputError("⏱ وقت طويل")
        raise InputError("∄ حل")
    sols = sol if isinstance(sol, list) else [sol]
    sol = sols[0]
    yh = None
    if const:
        yh, ch, rts = _hom(coefs, v)
        r_ = sp.Symbol('r')
        steps.append(_st("المعادلة المميزة", ('m', _fx(sum(coefs[k] * r_ ** k for k in range(order + 1))) + "=0")))
        steps.append(_st("الجذور", ('m', "r=" + _fx(sp.Tuple(*[rt for rt, m in rts.items() for _ in range(m)])).replace(r"\left(", "").replace(r"\right)", ""))))
        if yh is not None: steps.append(_st("الحل المتجانس", ('m', "y_h=" + _fx(yh))))
        if g != 0 and yh is not None:
            yp = _clean(sol.rhs - yh.subs({}) )
            yp = sp.simplify(sol.rhs.subs({c: 0 for c in sol.rhs.free_symbols if str(c).startswith('C')}))
            steps.append(_st("حل خاص", ('m', "y_p=" + _fx(yp))))
            steps.append(_st("الحل العام", ('m', "y=y_h+y_p")))
    elif linear and order == 1:
        a1, a0 = coefs[1], coefs[0]
        P_, Q_ = sp.simplify(a0 / a1), sp.simplify(g / a1)
        mu = sp.simplify(sp.exp(sp.integrate(P_, v)))
        steps.append(_st("خطية من الرتبة الأولى", ('m', r"y'+P(" + str(v) + r")y=Q(" + str(v) + r"),\;P=" + _fx(P_) + r",\;Q=" + _fx(Q_))))
        steps.append(_st("معامل التكامل", ('m', r"\mu=e^{\int P\,d" + str(v) + r"}=" + _fx(mu))))
        steps.append(_st("نضرب ونكامل", ('m', r"(\mu y)'=\mu Q\Rightarrow \mu y=\int " + _fx(sp.simplify(mu * Q_)) + r"\,d" + str(v))))
    elif order == 1 and any('separable' in h for h in hints):
        steps.append(_st("منفصلة المتغيرات", ('m', r"\frac{dy}{h(y)}=g(" + str(v) + r")\,d" + str(v) + r"\Rightarrow\int\frac{dy}{h(y)}=\int g\,d" + str(v))))
    elif order == 1 and any('Bernoulli' in h for h in hints):
        steps.append(_st("برنولي", ('m', r"y'+P y=Q y^{n}\Rightarrow u=y^{1-n}")))
    elif order == 1 and any('exact' in h for h in hints):
        steps.append(_st("تامة", ('m', r"M\,dx+N\,dy=0,\;M_y=N_x\Rightarrow F(x,y)=C")))
    elif order == 1 and any('homogeneous' in h for h in hints):
        steps.append(_st("متجانسة", ('m', r"y=v x\Rightarrow\frac{dv}{f(v)-v}=\frac{dx}{x}")))
    elif order == 2 and any('Euler' in h or 'euler' in h for h in hints):
        steps.append(_st("كوشي-أويلر", ('m', r"y=x^{m}\Rightarrow am(m-1)+bm+c=0")))
    gen = sol.rhs
    steps.append(_st("الحل العام", ('m', "y=" + _fx(gen))))
    res_expr = gen; chk_sol = sol; extra = []
    if ic_list:
        for cand in sols:
            gen = cand.rhs
            consts = sorted([c for c in gen.free_symbols if str(c).startswith('C')], key=str)
            conds = [sp.Eq(sp.diff(gen, v, o).subs(v, p0), val) for o, p0, val in ic_list]
            try: cs = sp.solve(conds, consts, dict=True)
            except Exception: cs = []
            if cs:
                for o, p0, val in ic_list:
                    steps.append(_st("شرط", ('m', "y" + "'" * o + "(" + _fx(p0) + ")=" + _fx(val))))
                steps.append(_st("الثوابت", ('m', _fx(sp.Tuple(*[sp.Eq(k, vv) for k, vv in cs[0].items()])).replace(r"\left(", "").replace(r"\right)", ""))))
                res_expr = sp.simplify(gen.subs(cs[0])); chk_sol = sp.Eq(yv, res_expr)
                steps.append(_st("الحل الخاص", ('m', "y=" + _fx(res_expr))))
                break
        else: raise InputError("∄ شروط")
    elif len(sols) > 1:
        extra = [s_.rhs for s_ in sols[1:]]
    chk = ""
    try:
        if sp.checkodesol(ode_eq, chk_sol)[0]: chk = "✓"
    except Exception: pass
    allr = [res_expr] + extra
    return dict(ok=True, title="معادلة تفاضلية", steps=steps, result="  ،  ".join("y = " + S(e_) for e_ in allr), latex=r",\;".join("y=" + _fx(e_) for e_ in allr), check=chk)

def solve_system(text):
    """نظام معادلات تفاضلية من الرتبة الأولى: x'=..; y'=.. مع شروط x(0)=.. اختيارية. المتغير t."""
    parts = T._split_top(text.replace('\n', ';'))
    names, rhs, ics = [], [], []
    for p_ in parts:
        pp = p_.replace(' ', '')
        m = re.fullmatch(r"([a-z])'=(.+)", pp)
        m2 = re.fullmatch(r"([a-z])\((.+?)\)=(.+)", pp)
        if m: names.append(m.group(1)); rhs.append(m.group(2))
        elif m2: ics.append((m2.group(1), PR(m2.group(2)), PR(m2.group(3))))
        else: raise InputError("⚠ نظام")
    if len(names) < 2: raise InputError("⚠ ناقص")
    tt = E.t
    fn = {n: sp.Function(n) for n in names}
    loc = dict(E._defs_locals())
    for n in names: loc[n] = fn[n](tt)
    R = [E.safe_parse(r_, loc) for r_ in rhs]
    X = [fn[n](tt) for n in names]
    eqs = [sp.Eq(sp.diff(X[i], tt), R[i]) for i in range(len(names))]
    steps = [_st("النظام", ('m', r"\begin{cases}" + r"\\".join(n + "'=" + _fx(R[i]) for i, n in enumerate(names)) + r"\end{cases}"))]
    syms = sp.symbols('u0:%d' % len(names))
    A = None
    try:
        sub = dict(zip(X, syms))
        Rs = [sp.expand(r.subs(sub)) for r in R]
        A = sp.Matrix([[sp.diff(r, s_) for s_ in syms] for r in Rs])
        Fv = sp.Matrix([sp.simplify(Rs[i] - sum(A[i, j] * syms[j] for j in range(len(names)))) for i in range(len(names))])
        if any(f.has(*syms) for f in Fv) or A.has(tt): A = None
    except Exception: A = None
    if A is not None:
        steps.append(_st("الصورة المصفوفية", ('m', r"X'=AX" + ("" if all(f == 0 for f in Fv) else "+F") + r",\;A=" + sp.latex(A))))
        try:
            ev = A.eigenvals()
            steps.append(_st("القيم الذاتية", ('m', r"\lambda=" + sp.latex(sp.Tuple(*[k for k, m in ev.items() for _ in range(m)])).replace(r"\left(", "").replace(r"\right)", ""))))
        except Exception: pass
    sol, ex = E._run_capped(lambda: sp.dsolve(eqs), 15)
    if sol is None: raise InputError("⏱ وقت طويل" if ex == 'timeout' else "∄ حل")
    steps.append(_st("الحل العام", ('m', r"\begin{cases}" + r"\\".join(_fx(s_.lhs) + "=" + _fx(s_.rhs) for s_ in sol) + r"\end{cases}")))
    final = sol
    if ics:
        consts = sorted({c for s_ in sol for c in s_.rhs.free_symbols if str(c).startswith('C')}, key=str)
        conds = []
        for n, p0, val in ics:
            s_ = [q for q in sol if q.lhs.func == fn[n]][0]
            conds.append(sp.Eq(s_.rhs.subs(tt, p0), val))
            steps.append(_st("شرط", ('m', n + "(" + _fx(p0) + ")=" + _fx(val))))
        cs = sp.solve(conds, consts, dict=True)
        if not cs: raise InputError("∄ شروط")
        steps.append(_st("الثوابت", ('m', _fx(sp.Tuple(*[sp.Eq(k, vv) for k, vv in cs[0].items()])).replace(r"\left(", "").replace(r"\right)", ""))))
        final = [sp.Eq(s_.lhs, sp.simplify(s_.rhs.subs(cs[0]))) for s_ in sol]
        steps.append(_st("الحل الخاص", ('m', r"\begin{cases}" + r"\\".join(_fx(s_.lhs) + "=" + _fx(s_.rhs) for s_ in final) + r"\end{cases}")))
    chk = ""
    try:
        okc = all(abs(complex(sp.N((sp.diff(s_.rhs, tt) - R[i].subs({X[j]: final[j].rhs for j in range(len(names))})).subs(tt, 0.83)))) < 1e-8 for i, s_ in enumerate(final))
        chk = "✓" if okc else ""
    except Exception: pass
    return dict(ok=True, title="نظام معادلات تفاضلية", steps=steps, result="  ،  ".join(S(s_.lhs) + " = " + S(s_.rhs) for s_ in final),
                latex=r",\;".join(_fx(s_.lhs) + "=" + _fx(s_.rhs) for s_ in final), check=chk)
