// Class: LaTeX spacing commands (\, \; \! \ ) between a bare function argument and the differential must not merge tokens ("cos x\,dx" -> cos(xdx)).
(function(){var o=document.createElement('pre');o.id='out';document.body.appendChild(o);
setTimeout(function(){var F=['\\sin','\\cos','\\tan','\\ln','\\sinh','\\cosh','\\arctan','\\exp','\\sec','\\csc','\\cot','\\tanh'],A=['x','t','2'],P=['','x','e^{x}','2','x^{2}'],S=['\\,','\\;','\\ ',' ','\\!\\,','\\,\\mathrm{d}'];
var n=0,bad=0,ex=[];F.forEach(function(f){A.forEach(function(a){P.forEach(function(p){S.forEach(function(s){
 var d=/mathrm/.test(s)?'x':'dx';var v=A[0]=='x'&&a=='x'?'x':'x';
 var l1='\\int '+p+f+' '+a+s+d,l2='\\int '+p+f+'\\left('+a+'\\right)'+s+d;n++;
 var e1=t2e(l1).replace(/\s+/g,''),e2=t2e(l2).replace(/\s+/g,'');if(e1!==e2){bad++;if(ex.length<6)ex.push([l1,e1,e2])}})})})});
 var dg=[['1\\,000+x','1000+x'],['2\\,x','2 x']].map(function(c){return[c[0],t2e(c[0]),c[1]]});
 o.textContent=JSON.stringify({cases:n,bad:bad,ex:ex,digits:dg})},1500)})()
