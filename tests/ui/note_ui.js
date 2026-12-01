var out=[];
(async function(){
 var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 await W(1200);showTab('calc');
 var cs=["y'=\\sin(y)\\cdot x","y'=x\\cdot y"];
 for(var c of cs){mf.setValue(c);await W(100);OP='';solve();await W(7000);var tx=($('out_calc').innerText||'').replace(/\s+/g,' ');var k=tx.indexOf('⚠');out.push([c,k,tx.indexOf('✔'),k>=0?tx.slice(k,k+90):''])}
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);
})();
