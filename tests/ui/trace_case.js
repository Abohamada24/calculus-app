(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};await W(1500);
mf.setValue('\\int x e^{x}\\,dx');OP='';solve();await W(5000);
var cv=document.querySelector('#out_calc canvas');var b=[].find.call(document.querySelectorAll('#out_calc button'),function(b){return /Trace/.test(b.textContent)});b.click();
var rc=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:rc.left+rc.width*0.75,clientY:rc.top+50,bubbles:true}));await W(300);
var o=document.createElement('pre');o.id='out';o.textContent=JSON.stringify({trx:cv.TRX,vals:traceVals(cv._r.curves,cv.TRX)});document.body.appendChild(o);
cv.scrollIntoView()})()
