(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
function fl(){pre.textContent=JSON.stringify(out)}
function p(){out.push([].slice.call(arguments));fl()}
try{
await W(1500);$('s_lang').value='ar';setSet();await W(400);
var C=[['diff','x^2',{},'اشتق x^2'],['int','x*e^x',{},'كامل x*e^x'],['int','x^2',{a:'0',b:'3'},'integral of x^2 من 0 الى 3'],['lim','sin(x)/x',{p:'0'},'lim x->0 sin(x)/x'],['solve','x^2-5x+6=0',{},'x^2-5x+6=0'],['plot','sin(x)',{},'ارسم sin(x)'],['taylor','e^x',{p:'0',o:'5'},'تايلور e^x'],['taylor','e^x',{p:'1',o:'4'},'تايلور e^x 1 4']];
C.forEach(function(c){var g=gComposeFor(c[0],c[1],c[2]);p(g===c[3]?'ok':'BAD compose '+c[0],g)});
openGuide();await W(300);
var cards=document.querySelectorAll('#gbody .gcard');
p(cards.length===6?'ok':'BAD cards '+cards.length,cards.length);
var gt=$('gbody').innerText;p(/\\frac|\\int|\\lim/.test(gt)?'leak in guide':'ok','notex');
gOp('diff');await W(200);
var secs=[].slice.call($('gbody').querySelectorAll('button.sec'));
secs[1].click();await W(1000);
p(/x.?.?2|sin/.test(E())?'ok':'BAD example filled',E().slice(0,40));
openGuide();await W(200);gOp('diff');await W(200);
var gob=$('gbody').querySelector('button.card');gob.click();await W(5000);
var lr=window.LASTR;p(lr&&lr.ok&&/اشتقاق|مشتقة/.test(lr.title||'')?'ok':'BAD no derivative result',(lr&&lr.title||'').slice(0,80));
p($('guide').classList.contains('hide')?'ok':'BAD guide still open','closed');
$('s_lang').value='es';setSet();await W(500);openGuide();await W(300);
var g2=$('gbody').innerText;
p(/[\u0600-\u06ff]/.test(g2)?'BAD arabic left in es':'ok',g2.slice(0,120));
gOp('int');await W(200);var g3=$('gbody').innerText;
p(/[\u0600-\u06ff]/.test(g3)?'BAD arabic in es int':'ok',g3.slice(0,160));
}catch(e){p('THROW',''+(e&&e.stack||e))}
fl()})();
