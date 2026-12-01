# Class: numeric tolerance of engine.same must reject small offsets at any magnitude (never looser than the old absolute 1e-8) and accept true identities.
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..','app','src','main','python'))
import engine as E
P=E.P;bad=[];n=0
NEQ=[("1e12*x+1","1e12*x"),("1e9*x^2+1e-3","1e9*x^2"),("x^2+1e-9","x^2"),("1e6*sin(x)+1e-4","1e6*sin(x)"),("1e15*x+1","1e15*x"),("x+1e-10","x"),("1e8*exp(x)+1","1e8*exp(x)"),("1e3*x^3+1e-6","1e3*x^3"),("1e15*(x+1)^2+0.01","1e15*x^2+2e15*x+1e15"),("1e12*sin(x)^2+1e12*cos(x)^2+1e-3","1e12")]
EQ=[("x^2","x^2"),("(x+1)^2","x^2+2*x+1"),("sin(x)^2+cos(x)^2","1"),("1e5*exp(x)","exp(x)*1e5"),("1e9*x","x*1e9"),("(x+y)^2","x^2+2*x*y+y^2"),("1e6*(x+1)^2","1e6*x^2+2e6*x+1e6")]
for a,b in NEQ:
    n+=1
    if E.same(P(a),P(b)): bad.append(('false accept',a,b))
for a,b in EQ:
    n+=1
    if not E.same(P(a),P(b)): bad.append(('false reject',a,b))
print('cases',n,'bad',len(bad));[print(b) for b in bad]
sys.exit(1 if bad else 0)
