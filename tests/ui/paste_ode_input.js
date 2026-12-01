var out=[];function W(ms){return new Promise(function(r){setTimeout(r,ms)})}
var cases=["x((dy)/(dx))=4y","x*(dy/dx)=4y","(dy)/(dx)=4y","x^2y''-3xy'+3y=2x^4e^x","y''-6y'+9y=6x^2+2-12e^(3x)","(x+1)((dy)/(dx))=y","x((d^2y)/(dx^2))+((dy)/(dx))=0","y''+y=0, y(0)=1, y'(0)=0"];
(async function(){for(var c of cases){try{mf.setValue('')}catch(e){}pasteIn(c);await W(1500);out.push([c,E(),TXT?'TXT':'MATH',(mf.getValue('latex')||'').slice(0,90)])}
var p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(out);document.body.appendChild(p)})();
