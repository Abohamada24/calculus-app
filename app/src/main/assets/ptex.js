/* ptex: plain math text -> LaTeX, offline. Used so no expression is shown as plain text. */
(function(){
var GREEK={alpha:1,beta:1,gamma:1,delta:1,epsilon:1,theta:1,lambda:1,mu:1,omega:1,phi:1,sigma:1,tau:1,rho:1,eta:1,zeta:1,kappa:1,nu:1,xi:1,psi:1,chi:1,Delta:1,Omega:1,Sigma:1,Gamma:1,Phi:1,Pi:0};
var FN={sin:1,cos:1,tan:1,cot:1,sec:1,csc:1,sinh:1,cosh:1,tanh:1,coth:1,ln:1,log:1,exp:1,arcsin:1,arccos:1,arctan:1,arccot:1,det:1,gcd:1,lcm:1,max:1,min:1,sign:1,lim:1};
var UNIT=/^(kN|N|m|s|kg|g|mm|cm|km|Pa|kPa|MPa|GPa|J|kJ|W|kW|V|A|Hz|K|mol|L|mL|h|min|rad|deg|Nm|N\.m|m\/s|m\/s\^2|ft|in|lb|psi|bar|C|F|ohm)$/;
function tk(s){var t=[],i=0,m;s=String(s);
 while(i<s.length){var c=s[i];
  if(/\s/.test(c)){i++;continue}
  if(m=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i))){t.push({k:'n',v:m[1]});i+=m[1].length;continue}
  if(m=/^[A-Za-z\u0370-\u03ff\u0600-\u06ff]+/.exec(s.slice(i))){t.push({k:'w',v:m[0]});i+=m[0].length;continue}
  if(s.substr(i,2)=='->'||s.substr(i,2)=='→'){t.push({k:'o',v:'->'});i+=2;continue}
  if(c=='→'){t.push({k:'o',v:'->'});i++;continue}
  if(/^(<=|>=|!=|==)/.test(s.substr(i,2))){t.push({k:'o',v:s.substr(i,2)});i+=2;continue}
  t.push({k:'o',v:c});i++}
 return t}
function P(tokens){var p=0;
 function pk(){return tokens[p]}
 function isO(v){var t=tokens[p];return t&&t.k=='o'&&t.v==v}
 function strip(x){var m=/^\\left\(([\s\S]*)\\right\)$/.exec(x);if(m&&bal(m[1]))return m[1];return x}
 function bal(x){var d=0;for(var i=0;i<x.length;i++){if(x.substr(i,6)=='\\left(')d++;else if(x.substr(i,7)=='\\right)')d--;if(d<0)return false}return d==0}
 function expr(){var l=term();
  while(p<tokens.length){var t=pk();
   if(t.k=='o'&&(t.v=='+'||t.v=='-'||t.v=='−')){p++;var r=term();l+=(t.v=='+'?'+':'-')+r}
   else if(t.k=='o'&&/^(=|<|>|<=|>=|!=|==|≈|≤|≥|≠)$/.test(t.v)){p++;var rr=term();var m={'<=':'\\le ','>=':'\\ge ','!=':'\\ne ','==':'=','≤':'\\le ','≥':'\\ge ','≠':'\\ne ','≈':'\\approx '}[t.v]||t.v;l+=m+rr}
   else if(t.k=='o'&&t.v=='->'){p++;var r2=term();l+='\\to '+r2}
   else break}
  return l}
 function term(){var l=unary();
  while(p<tokens.length){var t=pk();
   if(t.k=='o'&&(t.v=='*'||t.v=='·'||t.v=='×')){p++;var r=unary();l+=(/\d$/.test(l)&&/^\d/.test(r)||t.v=='×'||/^\\mathrm/.test(r)&&/\}$/.test(l)||/^[\d.]/.test(r))?'\\cdot '+r:' '+r}
   else if(t.k=='o'&&(t.v=='/'||t.v=='÷')){p++;var r2=unary();l='\\frac{'+strip(l)+'}{'+strip(r2)+'}'}
   else if(t.k=='n'||t.k=='w'||(t.k=='o'&&(t.v=='('||t.v=='['||t.v=='|'||t.v=='√'||t.v=='π'||t.v=='∞'))){
    if(t.k=='o'&&t.v=='|'&&absOpen)break;
    var r3=power();l+=(/\d$/.test(l)&&/^\d/.test(r3)?'\\cdot ':(/^\\left\(/.test(r3)&&/[A-Za-z}]$/.test(l)&&!/\\(sin|cos|tan|ln|log)/.test(l.slice(-8))?'':' '))+r3}
   else break}
  return l}
 var absOpen=0;
 function unary(){var t=pk();if(t&&t.k=='o'&&(t.v=='-'||t.v=='−')){p++;return '-'+unary()}if(t&&t.k=='o'&&t.v=='+'){p++;return unary()}return power()}
 function power(){var b=atom();
  while(isO('!')){p++;b+='!'}
  if(b==='')b='{}';if(isO('^')){p++;var e;if(isO('-')||isO('−')){p++;e='-'+power()}else e=power();b=b+'^{'+strip(e)+'}'}
  while(isO("'")){p++;b+="'"}
  if(isO('^')){p++;var e2=atom();b=b+'^{'+strip(e2)+'}'}
  return b}
 function args(){var a=[],cur=0;p++;
  if(isO(')')){p++;return a}
  while(p<tokens.length){a.push(expr());if(isO(',')){p++;continue}if(isO(')')){p++;break}if(p<tokens.length&&!isO(')')){p++}}
  return a}
 function atom(){var t=pk();if(!t)return '';
  if(t.k=='n'){p++;return t.v}
  if(t.k=='o'){
   if(t.v=='('){p++;var a=expr();while(isO(',')){p++;a+=',\\,'+expr()}if(isO(')'))p++;return '\\left('+a+'\\right)'}
   if(t.v=='['){p++;var items=[];while(p<tokens.length&&!isO(']')){if(isO(',')){p++;continue}items.push(isO('[')?atom():expr())}if(isO(']'))p++;
     if(items.length&&items.every(function(x){return /^\\begin\{bmatrix\}/.test(x)&&x.indexOf('\\\\')<0&&true})){return '\\begin{bmatrix}'+items.map(function(x){return x.replace(/^\\begin\{bmatrix\}|\\end\{bmatrix\}$/g,'')}).join('\\\\')+'\\end{bmatrix}'}
     return '\\begin{bmatrix}'+items.join('&')+'\\end{bmatrix}'}
   if(t.v=='|'){p++;absOpen++;var a2=expr();absOpen--;if(isO('|'))p++;return '\\left|'+a2+'\\right|'}
   if(t.v=='√'){p++;return '\\sqrt{'+strip(atom())+'}'}
   if(t.v=='π'){p++;return '\\pi '}
   if(t.v=='∞'){p++;return '\\infty '}
   if(t.v=='∫'){p++;return '\\int '}
   p++;return t.v=='%'?'\\%':(/[{}#$&_~\\]/.test(t.v)?'':t.v)}
  var w=t.v;p++;
  if(/[\u0600-\u06ff]/.test(w))return '\\text{'+w+'}';
  var nx=pk();
  if(w=='sqrt'&&nx&&nx.k=='o'&&nx.v=='('){var a3=args();return '\\sqrt{'+(a3[0]||'')+'}'}
  if(w=='root'&&nx&&nx.v=='('){var a4=args();return '\\sqrt['+(a4[0]||'')+']{'+(a4[1]||'')+'}'}
  if(w=='abs'&&nx&&nx.v=='('){var a5=args();return '\\left|'+(a5[0]||'')+'\\right|'}
  if((w=='C'||w=='nCr')&&nx&&nx.v=='('){var a6=args();if(a6.length==2)return '\\binom{'+a6[0]+'}{'+a6[1]+'}'}
  if(w=='P'&&nx&&nx.v=='('){var a7=args();if(a7.length==2)return 'P\\left('+a7[0]+','+a7[1]+'\\right)'}
  if(w=='exp'&&nx&&nx.v=='('){var a8=args();return 'e^{'+(a8[0]||'')+'}'}
  if(w=='pi'||w=='Pi')return '\\pi ';
  if(w=='oo'||w=='inf'||w=='infinity')return '\\infty ';
  if(w=='e')return 'e';
  if(w=='i'&&false)return 'i';
  if(GREEK[w])return '\\'+w+' ';
  if(FN[w]&&w!='lim'){var nm=(w=='sign')?'\\operatorname{sign}':'\\'+w;if(nx&&nx.k=='o'&&nx.v=='('){var ar=args();return nm+'\\left('+ar.join(',')+'\\right)'}
    if(nx&&(nx.k=='n'||nx.k=='w')){var ar2=power();return nm+' '+ar2}
    return nm+' '}
  var pv=tokens[p-2];if(UNIT.test(w)&&(w.length>1||(pv&&(pv.k=='n'||(pv.k=='w'&&UNIT.test(pv.v))))))return '\\mathrm{'+w+'}';
  if(w.length>1&&/^[A-Za-z]+$/.test(w)){if(nx&&nx.k=='o'&&nx.v=='('){var a9=args();return '\\mathrm{'+w+'}\\left('+a9.join(',')+'\\right)'}
    if(/^(d[a-z]|dx|dy|dt|dz)$/.test(w))return '\\mathrm{d}'+w.slice(1);
    if(w.length<=3&&/^[a-z]+$/.test(w)&&!/^(and|or|of|to|if|by|the|for|on|at|is|in)$/.test(w))return w.split('').join(' ');
    return '\\text{'+w+'}'}
  if(nx&&nx.k=='o'&&nx.v=='('&&w.length==1&&/[a-zA-Z]/.test(w)&&false){}
  return w}
 var r=expr();
 while(p<tokens.length){var t=pk();p++;if(t.k=='o'&&(t.v==','||t.v==';')){r+=t.v+'\\;';if(p<tokens.length)r+=expr()}else if(t.k=='o')r+=t.v;else r+=' '+(t.v)}
 return r}
/* command forms */
function conv(s){s=String(s==null?'':s).replace(/[$\\]/g,'').trim();if(!s)return '';var m;
 if(/∪/.test(s)||/^[\[(]\s*[^\[\]()]*,[^\[\]()]*[\])]$/.test(s)&&/[\[\]]/.test(s)){var us=s.split(/\s*∪\s*/),okI=true,outI=[];us.forEach(function(u){var mi=/^([\[(])\s*([^,;\[\]()]+?)\s*,\s*([^,;\[\]()]+?)\s*([\])])$/.exec(u.trim());if(!mi){okI=false;return}outI.push('\\left'+mi[1]+conv(mi[2])+',\\,'+conv(mi[3])+'\\right'+mi[4])});if(okI&&outI.length)return outI.join('\\cup ')}
 if(m=/^(?:∫|integral(?:\s+of)?|int)\s*(.*?)\s*(?:from|من)\s*(\S+)\s*(?:to|الى|إلى|لـ)\s*(\S+)\s*(?:dx)?$/i.exec(s)){return '\\int_{'+conv(m[2])+'}^{'+conv(m[3])+'}'+conv(m[1].replace(/\s*dx\s*$/,''))+'\\,\\mathrm{d}x'}
 if(m=/^(?:∫|integral(?:\s+of)?|int)\s*(.*?)\s*d([a-z])\s*$/i.exec(s)){return '\\int '+conv(m[1])+'\\,\\mathrm{d}'+m[2]}
 if(m=/^lim\s+([a-z])\s*(?:->|→)\s*(\S+)\s+(.*)$/i.exec(s)){return '\\lim_{'+m[1]+'\\to '+conv(m[2])+'}'+conv(m[3])}
 if(m=/^(?:اشتق|diff|derivative(?:\s+of)?|differentiate|d\/dx)\s+(.*)$/i.exec(s)){return '\\frac{\\mathrm{d}}{\\mathrm{d}x}\\left('+conv(m[1])+'\\right)'}
 if(m=/^(?:تايلور|taylor)\s+(.*)$/i.exec(s)){return '\\text{Taylor}\\;'+conv(m[1])}
 if(m=/^(.*[^;]);\s*(.*[^;])$/.exec(s)&&/=/.test(s)&&!/\[/.test(s)){var parts=s.split(';').map(function(x){return x.trim()}).filter(Boolean);if(parts.length>1)return '\\begin{cases}'+parts.map(conv).join('\\\\')+'\\end{cases}'}
 try{return P(tk(s))}catch(e){return '\\text{'+s.replace(/[\\{}#$&_^~%]/g,' ')+'}'}}
var W=(typeof window!=="undefined")?window:{};W.ptex=conv;
var KW='sqrt|sin|cos|tan|cot|sec|csc|ln|log|exp|arcsin|arccos|arctan|arccot|abs|sinh|cosh|tanh|coth|det|lim|pi|inf|oo|Taylor|diff|integral|from|to|sign|gcd|lcm|max|min|dx|dy|dz|dt';
var TXT=new RegExp('([\\u0600-\\u06ff][\\u0600-\\u06ff\\s\\u060c:]*|(?<![A-Za-z\\\\])(?!(?:'+KW+')(?![A-Za-z]))[A-Za-z]{3,}(?:\\s+(?!(?:'+KW+')(?![A-Za-z]))[A-Za-z]{3,})*:?)');

W.ptexUnits=function(el,s){s=String(s==null?'':s);var ph=[];function side(x){x=x.replace(/(\d+(?:\.\d+)?)\s*([A-Za-zµΩ°]+)(\^-?\d+)?/g,function(_,n,u,e){ph.push(n+'\\,\\mathrm{'+u+'}'+(e?'^{'+e.slice(1)+'}':''));return 'uu'+String.fromCharCode(96+ph.length)+'zz'});x=x.replace(/(^|[^A-Za-z\\])([A-Za-zµΩ°]{1,4})(\^-?\d+)?(?![A-Za-z(])/g,function(_,p0,u,e){if(/^(uu.zz)$/.test(u))return _;ph.push('\\mathrm{'+u+'}'+(e?'^{'+e.slice(1)+'}':''));return p0+'uu'+String.fromCharCode(96+ph.length)+'zz'});var t=conv(x);return t.replace(/\\text\{uu(.)zz\}|uu(.)zz/g,function(_,c1,c2){return ph[(c1||c2).charCodeAt(0)-97]}).replace(/(\\mathrm\{[A-Za-zµΩ°]+\}(?:\^\{-?\d+\})?)\s+(?=[\d\\])/g,'$1\\cdot ').replace(/(\})\s+(?=\d+\\,\\mathrm)/g,'$1\\cdot ')}
 var m=/^(.*?)\s+(?:to|الى|إلى|->)\s+(.*)$/i.exec(s);var t=m?side(m[1])+'\\;\\to\\;'+side(m[2]):side(s);try{if(!window.katex)throw 0;katex.render(t,el,{throwOnError:true,trust:false});el.setAttribute('dir','ltr')}catch(e){el.textContent=s}return t};
W.ptexMix=function(el,s){s=String(s==null?'':s);var parts=s.split(TXT);el.textContent='';el.setAttribute('dir','ltr');el.style.display='flex';el.style.flexWrap='wrap';el.style.justifyContent='center';el.style.alignItems='baseline';var any=false;
 parts.forEach(function(p,i){if(!p||!/\S/.test(p))return;var sp=document.createElement('span');if(i%2==1){sp.textContent=p.replace(/\u060c/g,',');sp.setAttribute('dir','auto');sp.style.margin='0 .3em';any=true}else{var seg=p.split(/\s\|\s/);if(seg.length>1){seg.forEach(function(g,k){var q2=document.createElement('span');q2.style.margin='0 .15em';if(g.trim())W.ptexEl1(q2,g.trim());sp.appendChild(q2);if(k<seg.length-1){var b=document.createElement('span');b.textContent='|';b.style.margin='0 .4em';sp.appendChild(b)}})}else{W.ptexEl1(sp,p.trim())}sp.style.margin='0 .15em'}el.appendChild(sp)});return s};
W.ptexEl1=function(el,s){var t=conv(s);try{if(!window.katex)throw 0;katex.render(t,el,{throwOnError:true,displayMode:false,maxExpand:1000,trust:false});el.setAttribute('dir','ltr')}catch(e){el.textContent=s}return t};
W.ptexEl=function(el,s){if(TXT.test(String(s==null?'':s))&&!/\b(integral|lim|diff|Taylor)\b/i.test(s)&&typeof document!=='undefined')return W.ptexMix(el,s);return W.ptexEl1(el,s)};
if(typeof module!=='undefined')module.exports=conv;
})();
