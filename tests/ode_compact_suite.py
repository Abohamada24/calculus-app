"""Compact final answers: (1) unit cases incl. domain negatives that must NOT change,
(2) ODE level: for generated ODEs, compaction on vs off. Every case must keep its check mark,
the compact answer must be equivalent to the plain one (real domain preserved) and never longer."""
import sys,json,itertools,os
sys.path.insert(0,'app/src/main/python')
import sympy as sp, compact as CP, api, engine as E
x,y,C1,C2=sp.symbols('x y C1 C2')
bad=0
def fail(*a):
    global bad; bad+=1; print('FAIL',*a)
# 1. units: (expr, must_change)
U=[(C1*(x**2+2*x+1),True),(C1*x**2+2*C1*x+C1,True),(sp.sin(x)**2+sp.cos(x)**2+C1,True),(sp.cos(x)**2-sp.sin(x)**2,True),
   (3*sp.exp((C1-x)/3)+3*sp.exp(2*(C1-x)/3)+sp.exp(C1-x)+1,True),(sp.exp(2*x)+2*sp.exp(x)+1,True),
   (sp.log(sp.Abs(x))+sp.log(sp.Abs(x-3)),True),
   # domain negatives: must stay as is
   (sp.log(x)+sp.log(x-3),False),(sp.sqrt(x-1)*sp.sqrt(x+1),False),(sp.sqrt(x**2),False),(2*sp.log(x),False),
   (C1*x+C2*x*sp.log(x)+sp.log(x)+2,False),(sp.log(x)+sp.log(2-x),True),   # same real domain (0,2) before and after: allowed
   (sp.log(x)+sp.log(x-3),False),(sp.sqrt(x)*sp.sqrt(1-x),False),
   (sp.sqrt(x**2-4),False),(sp.asin(sp.sin(x)),False),(sp.log(x**2),False),(sp.sqrt(x)**2*0+x**2-1,False)]
for e,ch in ([] if os.environ.get('CMP_DUMP') else U):
    r,k=CP.compact(e)
    if bool(k)!=ch: fail('unit change flag',e,r,k)
    if k and not CP.equivalent(e,r): fail('unit not equivalent',e,r)
# 2. ODE level
gen=[]
if len(sys.argv)>1 and sys.argv[1]=='new': pass
for a,b in itertools.product([1,2],[1,2]):
    gen+=["y'=%d*y/(x+%d)"%(a,b),"y'=y*(x+%d)^%d"%(b,a) if False else "y'+%d*y=x^%d"%(a,b),"y''+%d*y'+%d*y=0"%(a+b+1,a*b+1+0*a) ]
gen+=["y'=-y/3*(1+y^(-1/3))*0+y","dy-(y-1)^2*dx=0","y'=x/y","y'=y*(1-y),y(0)=1/2","y'=y^2,y(0)=1","x^2*y''-x*y'+y=ln(x)",
      "y''+y=0","y''-2y'+y=exp(x)","y'=y*(x+1)^2/(x+1)","y'=y^(1/3)","y'=(x+y)/x","x*dx+(y-2*x)*dy=0","y'=y*sin(x)^2+y*cos(x)^2"]
gen+=["y''+5*y'+5*y=0","y''+3*y'+y=0","y'=y^(2/3)-y","y'=y^(1/2)-y","y'+y=y^2","y'+2*y=y^3","y'=y^2-y","y'=(x+1)*y^2-y"]
CHG_MIN=1  # at least this many generated ODEs must actually be compacted (guards against a dead mechanism)
import os,subprocess
def solve(c):
    sm=api.smart(c); sm=json.loads(sm) if isinstance(sm,str) else sm
    r=api.run_limited('live',c,sm['route'],'','',25); return json.loads(r) if isinstance(r,str) else r
if os.environ.get('CMP_DUMP'):   # worker mode: solve the list, dump results (one process per mode, the solver worker is reused inside a process)
    json.dump({c:{k:solve(c).get(k) for k in ('result','check','ok')} for c in gen},open(os.environ['CMP_DUMP'],'w'),ensure_ascii=False); sys.exit(0)
env=dict(os.environ); 
procs=[]
for mode,extra in (('off',{'CALC_NO_COMPACT':'1'}),('on',{})):
    procs.append(subprocess.Popen([sys.executable,__file__],env=dict(env,CMP_DUMP='/tmp/cmp_%s.json'%mode,**extra)))
for q in procs: q.wait()
A=json.load(open('/tmp/cmp_off.json')); B=json.load(open('/tmp/cmp_on.json')); n=len(gen); chg=0
for c in gen:
    a,b=A[c],B[c]
    if not a.get('result'): print('skipped (no baseline result)',c); continue
    if not b.get('result'): fail('compaction lost the result',c); continue
    if a['result']!=b['result']: chg+=1; print('changed',c,'|',a['result'],'->',b['result'],'|',a.get('check'),'->',b.get('check'))
    if '✓' in (a.get('check') or '') and '✓' not in (b.get('check') or ''): fail('lost check',c,b['result'])
    if len(b['result'])>len(a['result']): fail('longer',c,a['result'],b['result'])
if chg<CHG_MIN: fail('mechanism never fired')
print(n,'ODEs,',chg,'changed,',bad,'fails'); sys.exit(1 if bad else 0)
