"""Fresh evaluation set: fonts never in TRAIN/TEST, expressions written after the tuning, sizes 30/44. Do NOT diagnose on it."""
import sys,os,json,random,numpy as np
sys.path.insert(0,os.path.dirname(__file__))
import scanrender as R
import eval_scan as E
T='/usr/share/texmf/fonts/opentype/public/'; TT='/usr/share/fonts/truetype/noto/'
U='/usr/share/fonts/opentype/urw-base35/'; L='/usr/share/fonts/truetype/'
FR={'sans':[('nimbus-narrow',U+'NimbusSansNarrow-Regular.otf',None),('lib-narrow',L+'liberation/LiberationSansNarrow-Regular.ttf',None),('ubuntu',L+'ubuntu/Ubuntu-R.ttf',None)],
    'serif':[('nimbus-roman-bold',U+'NimbusRoman-Bold.otf',None),('ubuntu-light',L+'ubuntu/Ubuntu-L.ttf',None)],
    'math-italic':[('nimbus-bold-it',U+'NimbusRoman-Bold.otf',U+'NimbusRoman-BoldItalic.otf'),('ubuntu-it',L+'ubuntu/Ubuntu-R.ttf',L+'ubuntu/Ubuntu-RI.ttf')]}
EXP=['y=3x-8','6a+2b=30','(x+5)*(x-5)','x/7+3y/5','63*14+9','4(x-2)=12','p+q+r=15','s=d/t','8x-3y=2','(a+b)*c','tan(t)*sin(t)','ln(x)=3y','36/6-2','m*n=48','q=3h+4k','12-y=7','abs(w)<8','9*6=54','v=15-2t','c+d=k-3','2.5y+1.5=9','x-2y=5,x+y=11','g*h=j','144/12=12']
out='/tmp/freshset2'; os.makedirs(out,exist_ok=True); meta=[]; n=0
CONDS={'clean':dict(sz=44),'photo':dict(sz=30,blur=1.0,noise=18,jpeg=70)}
for cls,fams in FR.items():
    for cn,c in CONDS.items():
        np.random.seed(23)
        for fam in fams:
            for e in EXP:
                try: g=E.one(e,fam,c)
                except Exception as ex: print('skip',fam[0],e,ex); continue
                h,w=g.shape; open('%s/%03d.pgm'%(out,n),'wb').write(b'P5 %d %d 255\n'%(w,h)+g.astype(np.uint8).tobytes()); meta.append(dict(i=n,exp=E.norm(e),tag=cls+'-'+cn)); n+=1
json.dump(meta,open(out+'/meta.json','w')); print(n)
