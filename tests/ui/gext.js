(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
function fl(){pre.textContent=JSON.stringify(out)}
function p(){out.push([].slice.call(arguments));fl()}
try{
await W(1200);
TXT=true;q.value='plot sin(x)';solve();await W(4000);
var cv=document.querySelector('canvas');p(!!cv?'ok':'FAIL canvas');if(!cv){var rr=document.querySelector('#res')||document.body;p('res',rr.innerText.slice(0,90))}
var row=cv.parentNode.querySelector('.row');p(row&&row.innerHTML.search(/حرج|ritical/)>=0?'ok':'FAIL row');var btns=[].slice.call(document.querySelectorAll('button')).filter(function(b){return b.textContent.indexOf('حرج')>=0||b.textContent.indexOf('ritical')>=0});
p(btns.length===1?'ok':'FAIL extrema btn '+btns.length);
btns[0].click();await W(300);
p(cv.EXT===true?'ok':'FAIL EXT on');
btns[0].click();await W(300);
p(cv.EXT===false?'ok':'FAIL EXT off');
function pe(t,id,x,y){cv.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:x,clientY:y,bubbles:true}))}
cv.Z=1;cv.PX=null;
pe('pointerdown',11,200,200);pe('pointerdown',12,300,200);
pe('pointermove',12,400,200);await W(200);
p(cv.Z>1.5?'ok':'FAIL pinch in '+cv.Z);
var z1=cv.Z;pe('pointermove',12,260,200);await W(200);
p(cv.Z<z1?'ok':'FAIL pinch out '+cv.Z);
pe('pointerup',11,200,200);pe('pointerup',12,260,200);
}catch(e){p('EX',String(e).slice(0,120))}fl();
})();
