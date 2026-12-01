# unit test of the coverage helper with a deliberately incomplete family (forces the partial path)
import sys; sys.path.insert(0,'.')
import sympy as sp, odes
x=sp.Symbol('x'); Y0,Y1=sp.symbols('Y0 Y1'); C=sp.Symbol('C1')
F=Y1-(Y0**2-1)*x
full=-1/sp.tanh(C+x**2/2)          # only |y|>1
ex,part=odes._real_cover(full,Y0**2-1,[Y0,Y1],x,F)
print('branches added',len(ex),'partial',part)
bogus=sp.exp(C+x)                 # wrong family: nothing fixes it
ex2,part2=odes._real_cover(bogus,Y0**2-1,[Y0,Y1],x,F)
print('bogus family: added',len(ex2),'partial',part2)
assert len(ex)==1 and not part and part2
print('ok')
