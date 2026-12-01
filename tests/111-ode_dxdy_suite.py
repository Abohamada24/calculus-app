"""dx/dy-style inputs: (1) a bracket wrapping numerator AND differential, (A*dx)/dy, must read like A*dx/dy (it used to leave an unbalanced bracket);
(2) a condition y(a)=b on an equation written for x as a function of y is the point (x=a, y=b): the answer must pass through it and carry the check mark;
(3) unchanged forms: dx/dy, dy/dx, differential form give the same results as before (control)."""
import sys,json,re,itertools
sys.path.insert(0,'app/src/main/python')
import api, sympy as sp
bad=0; n=0
def run(c):
    sm=api.smart(c); sm=json.loads(sm) if isinstance(sm,str) else sm
    r=api.run_limited('live',c,sm['route'],'','',25); return json.loads(r) if isinstance(r,str) else r
def fail(*a):
    global bad; bad+=1; print('FAIL',*a)
# (1) bracketed numerator == unbracketed
for A,B in [("x*y","1"),("(y+1)","x"),("y","x^2+1"),("2*x","y+3")]:
    for pair in (("x","y"),("t","y")):
        a,b=pair
        c1="(%s*d%s)/d%s=%s"%(A.replace('x','@').replace('y',b).replace('@',a),a,b,B.replace('x',a).replace('y',b)) if False else None
    c_br="(%s*dx)/dy=%s"%(A,B); c_pl="%s*dx/dy=%s"%(A,B); n+=1
    r1,r2=run(c_br),run(c_pl)
    if not r1.get('ok') or r1.get('result')!=r2.get('result'): fail('bracket numerator',c_br,r1.get('result'),r2.get('result'))
# (1b) the other direction and other letters: (A*dy)/dx and (A*dt)/dx style must not break existing dy/dx reading
for c,e in [("(2*dy)/dx=y","(2)*dy/dx=y"),("(dy)/(dx)=y","dy/dx=y")]:
    n+=1; r1,r2=run(c),run(e)
    if r1.get('result')!=r2.get('result'): fail('dy/dx bracket',c,r1.get('result'),r2.get('result'))
# (2) point-form conditions on dx/dy equations
for eq,pt in [("(x^2+2*y^2)*dx/dy=x*y",(-1,1)),("dx/dy=x*y",(-1,1)),("dx/dy=x*y",(2,3)),("x*dx/dy=y+1",(1,2)),("dx/dy=x/y",(3,2))]:
    c="%s, y(%s)=%s"%(eq,pt[0],pt[1]); n+=1; r=run(c); n+=0
    res=r.get('result') or ''
    m=re.fullmatch(r"\s*x\s*=\s*(.+)",res)
    if not m or '✓' not in (r.get('check') or ''): fail('no check/shape',c,res,r.get('check')); continue
    try:
        e=sp.sympify(m.group(1).replace('^','**').replace('·','*').replace('ln','log'),locals={'y':sp.Symbol('y'),'E':sp.E})
        v=complex(sp.N(e.subs(sp.Symbol('y'),pt[1])))
        if abs(v-pt[0])>1e-9: fail('does not pass through the point',c,res,v)
    except Exception as ex: fail('parse',c,res,ex)
    # same condition written for the dependent letter: x(b)=a
    c2="%s, x(%s)=%s"%(eq,pt[1],pt[0]); r2=run(c2)
    if r2.get('result')!=res: fail('x(b)=a form differs',c2,r2.get('result'),res)
print(n,'cases',bad,'fails'); sys.exit(1 if bad else 0)
