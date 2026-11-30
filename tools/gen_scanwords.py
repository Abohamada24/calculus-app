import numpy as np,json,base64
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import scanlib as S,scanfonts as F
L=[];V=[];R=[]
for f in F.TRAIN_UP+F.TRAIN_MATH+F.TRAIN_BOLD:
 for word in ('ln','sin','cos','tan','arcsin','arccos','arctan','log'):
  for sz in (12,18,28,40):
   for blur in (0,.6):
    im=Image.new('L',(sz*8,sz*3),255);ImageDraw.Draw(im).text((10,10),word,font=ImageFont.truetype(f[1],sz),fill=0);g=np.array(im.filter(ImageFilter.GaussianBlur(blur)));a=g<160;y,x=np.where(a)
    if not len(x):continue
    b=[x.min(),y.min(),x.max()+1,y.max()+1];v,e=S.feat(a,b,b[1],b[3]);L.append(word);V.append(v);R.append((b[2]-b[0])/(b[3]-b[1]))
q=np.clip(np.round(np.array(V)*255),0,255).astype(np.uint8);open('app/src/main/assets/scanwords.js','w').write('window.SCANWORDS='+json.dumps(dict(labels=L,v=base64.b64encode(q.tobytes()).decode(),r=R),separators=(',',':'))+';')
print(len(L))
import gen_katex as K
for size in (12,14,16,18,20,24,28,32,36,44,52):
 words=('ln','sin','cos','tan','arcsin','arccos','arctan','log')
 for word,(_,g) in zip(words,K.render(['\\operatorname{'+w+'}' for w in words],size,tag='words%d'%size,raw=True)):
  a=g<160;y,x=np.where(a)
  if not len(x):continue
  b=[x.min(),y.min(),x.max()+1,y.max()+1];v,e=S.feat(a,b,b[1],b[3]);L.append(word);V.append(v);R.append((b[2]-b[0])/(b[3]-b[1]))
q=np.clip(np.round(np.array(V)*255),0,255).astype(np.uint8);open('app/src/main/assets/scanwords.js','w').write('window.SCANWORDS='+json.dumps(dict(labels=L,v=base64.b64encode(q.tobytes()).decode(),r=R),separators=(',',':'))+';')
print(len(L))
