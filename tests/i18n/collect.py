import sys,json,signal,re
sys.path.insert(0,'/home/sandbox/calc/app/src/main/python')
src=open('/home/sandbox/calc/tests/campaign.py',encoding='utf8').read()
i=src.index('\nfor cat, name, q, ck in')
ns={}
exec(compile(src[:i],'campaign','exec'),ns)
import api,engine as E
qs=[c[2] for c in ns['CASES']]
extra=['2+3','sin(','hello','1/0','solve x^2+1=0','diff sin(x)','integral x^2 dx from 0 to 3','limit (sin x)/x as x to 0','[[1,2],[3,4]]','det [[1,2],[3,4]]','5 kN * 3 m','5 kN + 3 m','laplace sin(t)','ode y\'\'-3y\'+2y=0','series sum 1/n^2','x^2-5x+6=0','factor x^2-1','stats 1,2,3,4','C(10,3)','taylor e^x','crit x^3-3x','plot sin(x)','10 to base 2','(x+1)^5','x^2>4','x+y=5; x-y=1','sqrt(','2(','5!!!','e^(1000000)']
qs+=extra
class TO(Exception):pass
def h(*a):raise TO()
signal.signal(signal.SIGALRM,h)
out=[]
for q in qs:
    if q.startswith(('DEG:','LIVE:')):continue
    signal.alarm(20)
    try: out.append(json.loads(api.run_limited('smart',q,'','','',15)))
    except Exception as e: pass
    finally: signal.alarm(0)
json.dump(out,open('/tmp/tr/results.json','w'),ensure_ascii=False)
open('/tmp/tr/collect.done','w').write(str(len(out)))
