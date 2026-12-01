var out=[];function W(ms){return new Promise(function(r){setTimeout(r,ms)})}
var cases=["x((dy)/(dx))=4y","((dy)/(dx))^2=4y","x^2y''-3xy'+3y=2x^4e^x","(x+1)((dy)/(dx))=y"];
(async function(){for(var c of cases){try{mf.setValue('')}catch(e){}pasteIn(c);await W(1500);try{solve()}catch(e){out.push(['solve err',String(e)])}await W(9000);out.push([c,E(),($('ansbox').innerText||'').replace(/\s+/g,' ').slice(0,120)])}
var p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(out);document.body.appendChild(p)})();
