import sys; sys.path.insert(0,'.')
import sympy as sp, odes
x=sp.Symbol('x'); Y0,Y1=sp.symbols('Y0 Y1'); C=sp.Symbol('C1')
F=Y1-Y0*x; good=C*sp.exp(x**2/2); bad=C*sp.exp(x)
r=[odes._fam_ok(F,[Y0,Y1],x,[good]), odes._fam_ok(F,[Y0,Y1],x,[good,bad]), odes._fam_ok(F,[Y0,Y1],x,[good,sp.Integer(0)]), odes._fam_ok(F,[Y0,Y1],x,[good,sp.Integer(1)]), odes._fam_ok(F,[Y0,Y1],x,[sp.I*good])]
print(r); assert r==[True,False,True,False,False]; print('ok')
# implicit relation check: right relation passes, wrong relation fails
yf=sp.Function('y')(x)
F2=Y1-sp.sin(Y0)*x
good=sp.Eq(sp.log(sp.Abs(sp.tan(yf/2))),x**2/2+sp.Symbol('C'))
bad=sp.Eq(sp.log(sp.Abs(sp.tan(yf/2))),x**3/2+sp.Symbol('C'))
print(odes._rel_ok(F2,[Y0,Y1],x,good),odes._rel_ok(F2,[Y0,Y1],x,bad))
assert odes._rel_ok(F2,[Y0,Y1],x,good) and not odes._rel_ok(F2,[Y0,Y1],x,bad); print('rel ok')
# domain-limited sqrt family keeps the sampling status (same constant, real points inside its domain)
F3=Y1+(x+4)/(5*Y0-4); dom=sp.sqrt(C-5*x**2-40*x)/5+sp.Rational(4,5)
print('domain-limited',odes._fam_ok(F3,[Y0,Y1],x,[dom])); assert odes._fam_ok(F3,[Y0,Y1],x,[dom])
# saturating complex family (1/tanh>1 inside arcsin): never real, sampling status fails
satf=-sp.asin(1/sp.tanh(C+x**2/2))+3*sp.pi/2
print('saturating',odes._fam_ok(F2,[Y0,Y1],x,[satf])); assert not odes._fam_ok(F2,[Y0,Y1],x,[satf])
# integration (0.31.5): the fast separable path returns the verified implicit relation directly - the asin branches are real for
# no constant, so no unverified explicit family is shown - plus the constant solutions, with the green check. Before: the never-real
# asin family was kept, the relation added, no check. Strictly stronger pinning of the same class.
r=odes._solve_ode("y'=sin(y)*x"); print('relation',('Abs' in r['result']),'constants',('y = 0' in r['result']),'no-unverified-explicit',('arcsin' not in r['result']),'check',r['check']); assert 'Abs' in r['result'] and 'y = 0' in r['result'] and 'arcsin' not in r['result'] and r['check']=='✓'
# same-constant IVP: the IVP answer is one function with the constant fitted, not different constants per point
r=odes._solve_ode("y'=(y^2-1)*x, y(0)=2"); print('ivp',r['result']); assert 'C1' not in r['result'] and r['check']
print('ok2')
