(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];await W(1500);
var C=['\\int x e^{x}\\,dx','\\int e^{x}\\sin x\\,dx','\\int x^{2}e^{x}dx','\\int e^{2x}dx','\\int x\\cos x\\,dx','\\int x\\ln x\\,dx','\\frac{d}{dx}\\left(x e^{x}\\right)','\\int \\ln x\\,dx','\\int e^{-x}dx','\\int x e^{-x^{2}}dx'];
for(var i=0;i<C.length;i++){mf.setValue(C[i]);OP='';solve();await W(4500);var tl=document.querySelector('#out_calc .tl');if(!tl){out.push([C[i],'notl']);continue}
 var tx=[].map.call(tl.querySelectorAll('.tx'),function(e){var c=e.cloneNode(true);[].forEach.call(c.querySelectorAll('.katex'),function(k){k.remove()});return c.textContent}).join(' | ');var bad=/\b(exp|sin|cos|ln|sqrt)\s*\(|\b[a-z] [a-z]:|\^/.test(tx);
 out.push([C[i],bad?'FAIL '+tx.slice(0,120):'ok'])}
var o=document.createElement('pre');o.id='out';o.textContent=JSON.stringify(out);document.body.appendChild(o)})()
