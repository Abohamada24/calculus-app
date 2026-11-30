(async function(){var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
try{var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};await W(1500);
var mq=document.getElementById('mq');mq.value='x^2+3x-5';await W(300);
var T=window.__lpTest;var R=mq.getBoundingClientRect();mq.value='x^2+3x-5';mq.focus();await W(1500);
var res=[];for(var k=1;k<=5;k++){mq.value='x^2+3x-5';mq.focus();await W(2500);mq.position=0;R=mq.getBoundingClientRect();T.start(R.left+10+k*22,R.top+R.height/2);await W(300);res.push([k,T.hasSel(),T.bar(),String(mq.getValue(mq.selection,'latex'))])}
out.push(['press',res]);
var good=res.filter(function(r){return r[1]&&r[2]==='flex'&&r[3].length&&res.map(function(q){return q[3]}).filter(function(v,i,a){return a.indexOf(v)===i}).length>=3}).length;out.push([good===5?'ok press '+good+'/5':'FAIL press '+good+'/5']);
mq.value='x^2+3x-5';mq.focus();await W(2500);R=mq.getBoundingClientRect();T.start(R.left+10+2*22,R.top+R.height/2);await W(250);
var sel=String(mq.getValue(mq.selection,'latex'));var bs=document.getElementById('selbar').querySelectorAll('button,span,div');
var cp=[].filter.call(bs,function(x){return x.textContent==='قص'||x.textContent==='Cut'})[0];if(cp){cp.click();await W(400)}
out.push([mq.value.length<'x^2+3x-5'.length?'ok cut '+sel+' -> '+mq.value:'FAIL cut '+mq.value]);
var pastes=['x^2+3x','sin(x)/2','sqrt(x+1)','2*x^3-4','(x+1)/(x-1)','e^(2x)','ln(x)*x','x^2/3'];var ok=0,bad=[];
for(var i=0;i<pastes.length;i++){mq.value='';await W(100);pasteIn(pastes[i]);await W(900);var v=mq.value;if(v&&!/\*|\^\(|sqrt\(/.test(v)&&v!==pastes[i])ok++;else bad.push([pastes[i],v])}
out.push([ok===pastes.length?'ok paste '+ok:'FAIL paste '+ok,bad]);
}catch(e){out.push(['EX',String(e).slice(0,200)])}pre.textContent=JSON.stringify(out);})();
