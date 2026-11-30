(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];await W(1500);
var C=['\\int x e^{x}\\,dx','\\frac{d}{dx}\\left(x^{2}\\sin x\\right)','\\lim_{x\\to 0}\\frac{\\sin x}{x}','x^{2}-5x+6=0','\\int_{0}^{1}x^{2}dx','\\frac{d}{dx}\\ln x','x^{3}-2x-5=0','\\int \\frac{1}{x^{2}+1}dx','\\lim_{x\\to\\infty}\\left(1+\\frac{1}{x}\\right)^{x}','\\frac{d}{dx}\\left(\\frac{x}{x+1}\\right)','\\int \\sin^{2}x\\,dx','\\frac{d}{dx}e^{x^{2}}'];
for(var i=0;i<C.length;i++){mf.setValue(C[i]);OP='';solve();await W(4500);var tl=document.querySelector('#out_calc .tl');if(!tl){out.push([C[i],'notl']);continue}
 var h=exportPdfHtml(E(),LAST,tl);var ks=(h.match(/class="katex"/g)||[]).length;var bad=/<button|NaN|undefined|\[object|\\frac|\\int/.test(h.replace(/<annotation[^>]*>[\s\S]*?<\/annotation>/g,''));
 var hasbtn=!![].find.call(document.querySelectorAll('#out_calc button'),function(b){return /Export|PDF/.test(b.textContent)});
 out.push([C[i],ks>0&&!bad&&hasbtn?'ok':'FAIL ks='+ks+' bad='+bad+' btn='+hasbtn])}
var o=document.createElement('pre');o.id='out';o.textContent=JSON.stringify(out);document.body.appendChild(o)})()
