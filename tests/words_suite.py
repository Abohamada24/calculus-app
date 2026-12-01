# Class: unknown multi-letter words (also after a number/coefficient) must give a clear error, never be split into letters and multiplied.
# Negative controls: valid coefficient+function/greek/constant forms must still work. Generated cases.
import sys,os,json,random
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..','app','src','main','python'))
import api
random.seed(11)
def run(t):
    r=api.run_limited('live',t,'','','',40);return json.loads(r) if isinstance(r,str) else r
WORDS=['hello','area','velocity','volume','radius','speed','answer','height','number','value','total','derivative','slope','circle','length','width','mass','force','energy','rate']
bad=[];n=0
for w in WORDS:
    forms=[w,'2'+w,'3.5'+w,'x+2'+w,'2'+w+'+1','10'+w+'*x','x^2+7'+w,'('+'5'+w+')^2']
    for f in forms:
        n+=1;d=run(f)
        if d.get('ok'): bad.append(('should-error',f,str(d.get('result'))[:40]))
# NOTE: 'lambda' is blocked on purpose (python keyword, in _BAD_WORDS): known unsupported, separate from this class.
VALID=['2sin(x)','3pi','2alpha','5sqrt(x)','3exp(x)','2ln(x)','4cos(x)','2abc','3xyz','2xy','5theta','2arctan(x)','7cosh(x)','2e^x','3sin(x)^2','2sqrt(3)','4tan(x)','2log(x)']
for f in VALID:
    n+=1;d=run(f)
    if not d.get('ok'): bad.append(('should-work',f,str(d.get('error') or d.get('msg') or d)[:50]))

# Held-out words (not used when the fix was written): common English words from outside the tuning list.
HELD=['separable','symmetric','principle','position','container','phase','product','elongation','parallel','problem','extreme','proportional','components','system','possible','angle','consider','terminal','impact','recurrence','bottom','negative','liquid','single','accurate','summations','associated','plane','third','descent']
for w in HELD:
    for f in [w,'2'+w,'3.5'+w,'x+2'+w+'+1','7'+w+'*x']:
        n+=1;d=run(f)
        if d.get('ok'): bad.append(('held-out should-error',f,str(d.get('result'))[:40]))
# Regression controls for the boundary rewrite: scientific notation, implicit products, decimals, known functions after a coefficient.
CTRL=['1e5','2.5e-3','3x','2x^2+1','10sin(x)','1.5e3*x','2e^x','2pi','2sinh(x)','3tanh(x)','2cosh(x)','4sqrt(x)','2log10(x)','3atan(x)','2exp(x)','2abs(x)','2Heaviside(t)','12abc','0.5xyz','3.14159r^2','2arcsin(x)','5ln(x)','1e-3x','2ab+3cd']
for f in CTRL:
    n+=1;d=run(f)
    if not d.get('ok'): bad.append(('control should-work',f,str(d.get('error') or d.get('msg'))[:50]))
print('cases',n,'bad',len(bad))
for b in bad[:40]:print(b)
sys.exit(1 if bad else 0)
