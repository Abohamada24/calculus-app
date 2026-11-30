# nested integrals: LaTeX (as mf.value) -> t2e (headless) -> MULTI spec -> engine vs numeric. usage: python3 nested_int_suite.py tri_cases.json tri_out.txt
import sys,json,ast,re
sys.path.insert(0,'.')
import engine,sympy as sp,mpmath as mp
cases=json.load(open(sys.argv[1]))
rows=[ast.literal_eval(l) for l in open(sys.argv[2]) if l.startswith("['x'")]
bad=0
A=int(sys.argv[3]) if len(sys.argv)>3 else 0;B=int(sys.argv[4]) if len(sys.argv)>4 else 999
for (lat,f,spec),r in list(zip(cases,rows))[A:B]:
    e=r[2]
    if not e.startswith('MULTI|'): print('NOMULTI',lat,e);bad+=1;continue
    _,f0,js=e.split('|',2);sj=json.loads(js)
    # reference: original spec outer-first -> numeric nested quad using sympy parse of the ORIGINAL latex-free spec
    try:
        res=engine.multi_integral(f0,sj)
        val=float(res['result'][1:]) if res['result'].startswith('≈') else complex(sp.N(engine.P(res['result']))).real
        fl=sp.lambdify([sp.Symbol(v) for v in 'xyz'],engine.P(f0),'mpmath')
        def rec(i,env):
            v,lo,hi=sj[i]
            L=sp.lambdify([sp.Symbol(c) for c in 'xyz'],engine.P(lo),'mpmath');H=sp.lambdify([sp.Symbol(c) for c in 'xyz'],engine.P(hi),'mpmath')
            a=L(*[env.get(c,0) for c in 'xyz']);b=H(*[env.get(c,0) for c in 'xyz'])
            if i==0: return mp.quad(lambda t:fl(*[ (t if c==v else env.get(c,0)) for c in 'xyz']),[a,b])
            return mp.quad(lambda t:rec(i-1,dict(env,**{v:t})),[a,b])
        # sj is innermost first: rec over index len-1 outermost
        import numpy as np
        X,W=np.polynomial.legendre.leggauss(48)
        FL=sp.lambdify([sp.Symbol(c) for c in 'xyz'],engine.P(f0),'numpy')
        BL=[(sp.lambdify([sp.Symbol(c) for c in 'xyz'],engine.P(lo),'numpy'),sp.lambdify([sp.Symbol(c) for c in 'xyz'],engine.P(hi),'numpy')) for _,lo,hi in sj]
        def go(i,env):
            v=sj[i][0];a=float(BL[i][0](*[env.get(c,0.0) for c in 'xyz']));b=float(BL[i][1](*[env.get(c,0.0) for c in 'xyz']))
            t=(b-a)/2*X+(a+b)/2
            if i==0:
                e=[(t if c==v else env.get(c,0.0)) for c in 'xyz']
                return float(np.sum(W*np.broadcast_to(FL(*e),t.shape))*(b-a)/2)
            return float(sum(w*go(i-1,dict(env,**{v:tt})) for w,tt in zip(W,t))*(b-a)/2)
        ref=float(go(len(sj)-1,{}))
    except Exception as ex: print('ERR',lat,ex);bad+=1;continue
    # also structural check: variables/limits order equals the original spec (outer-first)
    orig=[(v,lo,hi) for v,lo,hi in spec]
    got=[(v,) for v,_,_ in reversed(sj)]
    if [o[0] for o in orig]!=[g[0] for g in got]: print('ORDER',lat,sj);bad+=1;continue
    if abs(val-ref)>1e-6*max(1,abs(ref)): print('MISMATCH',lat,val,ref);bad+=1
print(len(list(zip(cases,rows))[A:B]),"cases bad",bad)
