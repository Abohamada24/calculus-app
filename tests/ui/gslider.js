(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
function fl(){pre.textContent=JSON.stringify(out)}
function p(){out.push([].slice.call(arguments));fl()}
try{
await W(1200);
// slider: plot with free parameter
TXT=true;q.value='plot a*sin(x)';solve();await W(3000);
var cv=document.querySelector('canvas');p(!!cv?'ok':'FAIL canvas param');
var sl=cv&&cv.parentNode.parentNode.querySelector('input[type=range]');
p(!!sl?'ok':'FAIL slider missing');
if(sl){
  var c0=document.querySelector('canvas');
  var d0=c0.toDataURL().length;
  sl.value='3';sl.dispatchEvent(new Event('input'));await W(1500);
  var c1=document.querySelector('canvas');
  p(c1.toDataURL().length!==d0?'ok':'FAIL redraw same');
  var lab=cv.parentNode.parentNode.querySelector('.row span');
  p(lab&&/a\s*=\s*3/.test(lab.textContent)?'ok':'FAIL label '+ (lab?lab.textContent:'?'));
}
// lib: transform sections render
showTab('lib');await W(2500);
var lib=document.querySelector('#lib');
p(lib&&lib.innerText.indexOf('F(s')>=0?'ok':'FAIL lib props');
var heads=[].slice.call(lib.querySelectorAll('b')).map(function(b){return b.textContent});
p(heads.some(function(h){return /Laplace properties|خواص لابلاس/.test(h)})&&heads.some(function(h){return /Z properties|خواص زد/.test(h)})&&heads.every(function(h){return !/[؀-ۿ]/.test(h)})?'ok':'FAIL heads '+heads.join(' | '));
var bad=lib.querySelectorAll('.fl');var raw=0;bad.forEach(function(d){if(!d.querySelector('.katex')&&/[A-Za-z]/.test(d.textContent)&&d.textContent.indexOf('مفيش')<0)raw++});
p(raw===0?'ok':'FAIL raw markup '+raw);
}catch(e){p('EX',String(e).slice(0,120))}fl();
})();
