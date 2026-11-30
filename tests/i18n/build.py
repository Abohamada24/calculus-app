import json,re,sys
ks=json.load(open('/tmp/rk.json'))
def load(f,tr):
    try:
        for l in open(f'/tmp/tr/{f}.txt',encoding='utf8'):
            l=l.rstrip('\n')
            if '=' in l and l.split('=',1)[0].isdigit():
                i,v=l.split('=',1); tr[ks[int(i)]]=v
    except FileNotFoundError: pass
D={}
en={}
for f in ['en1','en2','en3','en4','en5','en6']: load(f,en)
en.update(json.load(open('/tmp/tr/en_extra.json',encoding='utf8')))
D['en']=en
for lg in ['es','fr','de','pt','tr']:
    d={}
    for f in [lg+str(n) for n in range(1,8)]: load(f,d)
    D[lg]=d
ren=json.load(open('/tmp/tr/rules_en.json'))
rules={}
for l in open('/tmp/tr/rules.txt',encoding='utf8'):
    p=l.rstrip('\n').split('|'); lg=p[0]; v=p[1:]
    assert len(v)==len(ren),(lg,len(v),len(ren))
    rules[lg]=dict(zip(ren,v))
D['rules']=rules
D['ar']={}
out='window.I18N_DATA='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n'
open('/home/sandbox/calc/app/src/main/assets/i18n_data.js','w',encoding='utf8').write(out)
print({k:len(v) for k,v in D.items()},len(out))
