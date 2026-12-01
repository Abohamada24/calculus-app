# Class: equivalence checker. (1) identities in ANY symbol names (not only x,y,z) must be recognised; (2) identities that hold only for positive values must never be called plain equivalent;
# (3) different expressions must never be called equivalent. Generated over symbol names.
import sys,os,random
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..','app','src','main','python'))
import adv
EQ='متكافئتان ✓';POS='متكافئتان للقيم الموجبة فقط ⚠';NO='غير متكافئتين ✗'
T=[ # (a,b,expected set) templates with {s},{t}
 ('(({s}+{t})^2)','{s}^2+2*{s}*{t}+{t}^2',{EQ}),
 ('({s}^2-{t}^2)','({s}-{t})*({s}+{t})',{EQ}),
 ('sin({s})^2+cos({s})^2','1',{EQ}),
 ('({s}^2-1)/({s}-1)','{s}+1',{EQ}),
 ('ln({s}^2)','2*ln({s})',{POS}),
 ('ln({s}*{t})','ln({s})+ln({t})',{POS}),
 ('ln({s}/{t})','ln({s})-ln({t})',{POS}),
 ('sqrt({s}^2)','{s}',{POS}),
 ('sqrt({s}^2)','abs({s})',{EQ}),
 ('e^({s}+{t})','e^{s}*e^{t}',{EQ}),
 ('({s}^2)^(1/2)','{s}',{POS}),
 ('{s}^2+{t}','{s}*{t}+{t}',{NO}),
 ('sin({s})','sin({t})',{NO}),
 ('ln({s}+{t})','ln({s})+ln({t})',{NO}),
 ('({s}+{t})^2','{s}^2+{t}^2',{NO}),
 ('sqrt({s}+{t})','sqrt({s})+sqrt({t})',{NO}),
 ('{s}/{t}','{t}/{s}',{NO}),
 ('sin(2*{s})','2*sin({s})',{NO}),
 ('({s}+{t})^3','{s}^3+{t}^3',{NO}),
 ('{s}^2+1e-9','{s}^2',{'تختلفان بثابت (1e-9) فقط'}),
 ('sqrt({s}*{t})','sqrt({s})*sqrt({t})',{POS}),
 ('({s}^{t})^2','{s}^(2*{t})',{POS,EQ}),
 ('tan({s})','sin({s})/cos({s})',{EQ}),
 ('abs({s}*{t})','abs({s})*abs({t})',{EQ}),
]
names=['x','y','z','a','b','c','t','u','v','p','q','r','m','n','k']
random.seed(5);bad=[];n=0
for a,b,ok in T:
    for _ in range(8):
        s,t=random.sample(names,2)
        A,B=a.format(s=s,t=t),b.format(s=s,t=t);n+=1
        try: r=adv.equiv(A,B)['result']
        except Exception as e: bad.append((A,B,'EXC '+str(e)[:40]));continue
        if r not in ok: bad.append((A,B,r,'expected',sorted(ok)[0]))
print('cases',n,'bad',len(bad))
for b in bad[:25]:print(b)
sys.exit(1 if bad else 0)
