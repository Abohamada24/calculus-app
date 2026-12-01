"""Fresh evaluation set: fonts never in TRAIN/TEST, expressions written after the tuning, sizes 30/44. Do NOT diagnose on it."""
import sys,os,json,random,numpy as np
sys.path.insert(0,os.path.dirname(__file__))
import scanrender as R
import eval_scan as E
T='/usr/share/texmf/fonts/opentype/public/'; TT='/usr/share/fonts/truetype/noto/'
FR={'sans':[('nsd',TT+'NotoSansDisplay-Regular.ttf',None),('heroscn',T+'tex-gyre/texgyreheroscn-regular.otf',None)],
    'serif':[('nserd',TT+'NotoSerifDisplay-Regular.ttf',None)],
    'math-italic':[('nserd-it',TT+'NotoSerifDisplay-Regular.ttf',TT+'NotoSerifDisplay-Italic.ttf'),('nsmath',TT+'NotoSansMath-Regular.ttf','MATH')]}
EXP=['y=2x+5','3a-4b=12','(x-3)*(x+3)','x/4+2y/3','45*12+8','2(x+1)=10','a+b+c=9','t=v/a','5x-7y=1','(m+n)*k','sin(t)*cos(t)','ln(y)=2x','20/4-3','x*y=36','p=2l+2w','9-x=4','abs(z)>5','7*8=56','h=12-3t','u+v=w-1','1.5x+0.5=8','x-y=3,x+y=9','e*f=g','100/25=4']
out='/tmp/freshset'; os.makedirs(out,exist_ok=True); meta=[]; n=0
CONDS={'clean':dict(sz=44),'photo':dict(sz=30,blur=1.0,noise=18,jpeg=70)}
for cls,fams in FR.items():
    for cn,c in CONDS.items():
        np.random.seed(11)
        for fam in fams:
            for e in EXP:
                try: g=E.one(e,fam,c)
                except Exception as ex: print('skip',fam[0],e,ex); continue
                h,w=g.shape; open('%s/%03d.pgm'%(out,n),'wb').write(b'P5 %d %d 255\n'%(w,h)+g.astype(np.uint8).tobytes()); meta.append(dict(i=n,exp=E.norm(e),tag=cls+'-'+cn)); n+=1
json.dump(meta,open(out+'/meta.json','w')); print(n)
