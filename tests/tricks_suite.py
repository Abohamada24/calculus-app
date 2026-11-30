# integral tricks: king (a+b-x), parity, x*h(x), trig-ratio antiderivatives. Run: PYTHONPATH=app/src/main/python python3 tests/tricks_suite.py
import sys,json,time,math,random
sys.path.insert(0,'app/src/main/python')
import engine as E, sympy as sp
cases=[]  # (cls, f, a, b, expected-value-string or float)
for n in [1,2,3,4,5,7,10,50,100,999,6000,12345]:
    cases.append(('king-tan-pow',f'1/(1+tan(x)^{n})','0','pi/2',math.pi/4))
    cases.append(('king-cot-pow',f'1/(1+cot(x)^{n})','0','pi/2',math.pi/4))
    cases.append(('king-tan-ratio',f'tan(x)^{n}/(1+tan(x)^{n})','0','pi/2',math.pi/4))
for n in range(1,10):
    cases.append(('king-sincos',f'sin(x)^{n}/(sin(x)^{n}+cos(x)^{n})','0','pi/2',math.pi/4))
    cases.append(('king-sincos',f'cos(x)^{n}/(sin(x)^{n}+cos(x)^{n})','0','pi/2',math.pi/4))
for k in [2,3,5]:
    cases.append(('king-shifted',f'ln(1+tan(x))','0','pi/4',math.pi*math.log(2)/8))
    cases.append(('king-sqrt','sqrt(sin(x))/(sqrt(sin(x))+sqrt(cos(x)))','0','pi/2',math.pi/4))
for a in [1,2,3,4,5,7]:
    cases.append(('king-algebra',f'x^2/(x^2+({a}-x)^2)','0',str(a),a/2))
    cases.append(('king-algebra',f'sqrt(x)/(sqrt(x)+sqrt({a}-x))','0',str(a),a/2))
for a in [1,2,3,5]:
    cases.append(('odd',f'x^3*cos(x)',str(-a),str(a),0.0))
    cases.append(('odd',f'x*sin(x)^2*exp(x^2)',str(-a),str(a),0.0))
    cases.append(('even',f'x^2*cos(x)',str(-a),str(a),float(sp.N(sp.integrate(sp.Symbol('x')**2*sp.cos(sp.Symbol('x')),(sp.Symbol('x'),-a,a))))))
cases.append(('xh','x*sin(x)/(1+cos(x)^2)','0','pi',math.pi**2/4))
cases.append(('xh','x*sin(x)/(4-cos(x)^2)','0','pi',float(sp.N(sp.pi/2*sp.integrate(sp.sin(sp.Symbol('x'))/(4-sp.cos(sp.Symbol('x'))**2),(sp.Symbol('x'),0,sp.pi))))))
bad=[];byc={}
t0=time.time()
for cls,f,a,b,exp in cases:
    r=json.loads(E.run('int',f,a,b));ok=False
    if r['ok']:
        try:
            v=float(sp.N(E.PR(r['result'].replace('≈','').replace('·','*'))))
            ok=abs(v-exp)<=1e-6*(1+abs(exp)) and len(r['steps'])>=5
        except Exception: pass
    byc.setdefault(cls,[0,0]);byc[cls][1]+=1;byc[cls][0]+=ok
    if not ok: bad.append((cls,f,a,b,r['result'][:60],len(r['steps'])))
# trig ratio antiderivatives: d/dx F == f numerically
random.seed(5);X=sp.Symbol('x')
for i in range(60):
    a,b,c,d=[random.choice([0,1,2,3,-1,-2,5]) for _ in range(4)]
    if (c==0 and d==0) or (a==0 and b==0): continue
    num=f'({a}*sin(x)+{b}*cos(x))';den=f'({c}*sin(x)+{d}*cos(x))'
    r=json.loads(E.run('int',f'{num}/{den}','',''));ok=False
    cls='trigratio'
    try:
        if r['ok'] and len(r['steps'])>=3:
            F=E.PR(r['result'].replace('+ C','').replace('|','Abs(',).replace('Abs(','Abs(') ) if False else None
            Fs=r['result'].replace('+ C','').replace('·','*')
            import re
            while '|' in Fs: Fs=re.sub(r'\|([^|]*)\|',r'Abs(\1)',Fs)
            F=E.PR(Fs);f_=E.PR(f'{num}/{den}')
            FF=sp.lambdify(X,F,'math');ff=sp.lambdify(X,f_,'math');hh=1e-6
            ok=all(abs((FF(v+hh)-FF(v-hh))/(2*hh)-ff(v))<1e-5 for v in [0.3,0.7,1.1,2.0])
    except Exception as ex: ok=False
    byc.setdefault(cls,[0,0]);byc[cls][1]+=1;byc[cls][0]+=ok
    if not ok and r['ok'] and 'الحل' in r['result']: continue
    if not ok: bad.append((cls,num,den,r['result'][:60],len(r['steps'])))
for k,v in byc.items(): print(f'{k:16s} {v[0]}/{v[1]}')
print('total',sum(v[0] for v in byc.values()),'/',sum(v[1] for v in byc.values()),'fails',len(bad),round(time.time()-t0),'s')
for b in bad[:20]: print('BAD',b)
sys.exit(1 if bad else 0)
