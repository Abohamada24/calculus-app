"""Writes /tmp/appeval/{n}.pgm + meta.json (sans/serif/mono/math-italic clean+photo eval_scan renders + KaTeX lines) for the JS app path."""
import sys,os,json,numpy as np
sys.path.insert(0,os.path.dirname(__file__))
import eval_scan as E, scanfonts as F, gen_katex as K
out='/tmp/appeval'; os.makedirs(out,exist_ok=True); meta=[]; n=0
def put(g,exp,tag):
    global n
    h,w=g.shape; open('%s/%03d.pgm'%(out,n),'wb').write(b'P5 %d %d 255\n'%(w,h)+g.astype(np.uint8).tobytes()); meta.append(dict(i=n,exp=exp,tag=tag)); n+=1
for cls,fams in F.TEST.items():
    if cls=='script': continue
    for cn in ('clean','photo'):
        np.random.seed(7)
        for fam in fams:
            for e in E.EXPR:
                try: g=E.one(e,fam,E.COND[cn])
                except Exception: continue
                put(g,E.norm(e),cls+'-'+cn)
ex=['x+y=4,x-y=2','a+b=7,a-b=1','3x+2=11','12*45-7','(x+1)*(x-2)','x-5x+6=0','2x+4x-x+9','15/3+8','100-37*2','y=3x-4','z=x+y','p+q=10','u-v=w','f(x)=x+1','56-12=44','x>3','2.5+3.5=6','8*7=56','sin(x)+cos(x)','ln(x)*e']
for size in (24,36,52):
    for s,g in K.render(ex,size,tag='ae%d'%size): put(g,s,'katex%d'%size)
json.dump(meta,open(out+'/meta.json','w')); print(n)
