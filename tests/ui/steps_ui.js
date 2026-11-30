(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
function fl(){pre.textContent=JSON.stringify(out)}
await W(1500);S.lang='ar';applySet();await W(300);
var cases=[['\\int x e^{x}\\,dx','بالأجزاء'],['\\frac{d}{dx}\\left(x^{2}\\sin x\\right)','قاعدة'],['\\lim_{x\\to 0}\\frac{\\sqrt{x+1}-1}{x}','المرافق'],['x^{2}-5x+6=0','تحقق']];
for(var i=0;i<cases.length;i++){
 mf.setValue(cases[i][0]);OP='';solve();await W(4000);
 var t=($('out_calc').innerText||'');
 out.push(['T',t.slice(0,300),S.mode]);out.push([t.indexOf(cases[i][1])>=0?'ok':'missing '+cases[i][1]+' in '+cases[i][0],t.length]);
 var bad=/NaN|undefined|\[object|\\\\frac|\\\\int/.test(t);if(bad)out.push(['leak',cases[i][0]]);
}
S.mode='exam';try{setSet&&0}catch(e){}
fl()})();
