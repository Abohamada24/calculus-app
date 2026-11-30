var out=[];
(async function(){
 var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 await W(1200);showTab('calc');
 var cs=['(\\frac{\\mathrm{d}x}{\\mathrm{d}t})=2x-y,\\left(\\frac{\\mathrm{d}y}{\\mathrm{d}t}\\right)=x','\\int_{0}^{\\frac{\\pi}{2}}\\frac{1}{1+\\tan^{6000}\\left(x\\right)}\\mathrm{d}x','\\int\\frac{1}{1+\\tan^{6000}x}dx','\\int_{0}^{\\frac{\\pi}{2}}\\frac{1}{1+\\tan^{6}x}dx','\\int_{0}^{\\pi/2}\\frac{1}{1+\\tan^{6000}\\left(x\\right)}dx'];
 for(var c of cs){mf.setValue(c);await W(100);var e=E();OP='';solve();await W(4000);out.push([c,e,($('ansbox').innerText||'').replace(/\s+/g,' ').slice(0,200)])}
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);
})();
