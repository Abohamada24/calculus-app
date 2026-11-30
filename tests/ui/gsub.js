(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
function fl(){pre.textContent=JSON.stringify(out)}function p(){out.push([].slice.call(arguments));fl()}
try{await W(1200);TXT=true;
q.value='int (x+1)/(x^2+x+5) dx';solve();await W(7000);
var tbs=[].slice.call(document.querySelectorAll('button[aria-label=details]'));
p(tbs.length>=1?'ok':'FAIL toggles '+tbs.length);
var subs=[].slice.call(document.querySelectorAll('.subs'));
p(subs.length>=1&&subs.every(function(s){return s.style.display=='none'})?'ok':'FAIL collapsed');
var top=document.querySelectorAll('.tl > .ts').length,all=document.querySelectorAll('.tl .ts').length;
p(top<all?'ok top '+top+' all '+all:'FAIL nesting');
tbs[0].click();await W(300);
p(tbs[0].parentNode.parentNode.querySelector('.subs').style.display=='block'?'ok':'FAIL expand');
p(/تفاصيل|Details/.test(tbs[0].textContent)&&/\d/.test(tbs[0].textContent)?'ok '+tbs[0].textContent:'FAIL label '+tbs[0].textContent);
tbs[0].click();await W(300);
p(tbs[0].parentNode.parentNode.querySelector('.subs').style.display=='none'?'ok':'FAIL recollapse');
p(/^\d+\.\d+\.$/.test(document.querySelector('.subs .ts .rn > bdi[dir=ltr]')?document.querySelector('.subs .ts .rn > bdi[dir=ltr]').textContent:'')?'ok':'FAIL subnum')
q.value='d/dx x^3+2x';solve();await W(4000);
var QS=['int x*e^x dx','int x^2*sin(x) dx','int 1/(x^2+4) dx','int x/(x^2+1) dx','int (2x+1)/(x^2+x+1) dx','int sin(x)^2 dx','int e^(2x)*cos(x) dx','int ln(x) dx','d/dx x^2*sin(x)','d/dx (x^2+1)/(x-1)','int 1/(x^2-1) dx','int x^3*e^x dx'];var bad=0;
for(var qq of QS){q.value=qq;solve();await W(3500);var all=[].slice.call(document.querySelectorAll('.tl .ts'));var ns=[].slice.call(document.querySelectorAll('.subs .ts .rn > bdi[dir=ltr]'));
if(!all.length){bad++;p('FAIL none',qq);continue}
if(ns.some(function(b){return !/^\d+(\.\d+)+\.$/.test(b.textContent)})){bad++;p('FAIL num',qq,ns.map(function(b){return b.textContent}).join('|'))}
if([].slice.call(document.querySelectorAll('.subs')).some(function(x){return !x.children.length})){bad++;p('FAIL empty',qq)}
if(document.querySelectorAll('.tl > .ts').length<1){bad++;p('FAIL top',qq)}}
p(bad?'FAIL class '+bad:'ok class '+QS.length);
p(document.querySelectorAll('.tl .ts').length>0?'ok':'FAIL simple');
}catch(e){p('EX',String(e).slice(0,120))}fl();
})();
