// UI suite: timed practice exam card on the practice tab
var out=[];
function W(ms){return new Promise(function(r){setTimeout(r,ms)})}
function T(id){var e=document.getElementById(id);return e?e.textContent:''}
function H(id){var e=document.getElementById(id);return e?e.classList.contains('hide'):true}
(async function(){
 try{
  await W(700);
  showTab('prac');
  out.push(['exam-card', !!document.getElementById('exstart')]);
  var card=document.getElementById('exstart').closest('.card');
  out.push(['labels-lang', /questions/.test(document.getElementById('exn').options[1].textContent) && /minutes/.test(document.getElementById('exm').options[1].textContent)]);
  var allOpts=[].slice.call(document.getElementById('ext').options).map(function(o){return o.textContent});
  out.push(['labels-capitalised', allOpts.every(function(t){return /^[A-Z]/.test(t.trim())})]);
  out.push(['labels-list', allOpts.join('|')]);
  out.push(['card-no-arabic', !/[\u0600-\u06FF]/.test(card.innerText)]);
  out.push(['exam-bar-hidden', H('exbar')]);
  out.push(['exam-input-hidden', H('exa')]);
  document.getElementById('ext').value='derivative';
  document.getElementById('exn').value='5';
  document.getElementById('exm').value='10';
  examStart();
  await W(2500);
  out.push(['exam-timer', /⏱ \d\d:\d\d · \d\/5 · ✓ \d/.test(T('exbar'))]);
  out.push(['exam-q1', T('exq').length>3]);
  out.push(['exam-input-shown', !H('exa')]);
  document.getElementById('exa').value='zzz';
  examNext();
  await W(2000);
  out.push(['exam-advanced', /· 2\/5 ·/.test(T('exbar'))]);
  for(var k=0;k<4;k++){document.getElementById('exa').value='0';examNext();await W(900);}
  await W(1200);
  out.push(['exam-score', /✓ 0\/5/.test(T('exres'))]);
  out.push(['exam-finished', /(خلص الامتحان|Exam finished)/.test(T('exbar'))]);
  out.push(['exam-hides-input', H('exa')]);
  out.push(['exam-rows', (T('exres').match(/✗/g)||[]).length===5]);
  out.push(['selects-survive', document.getElementById('exn').value==='5' && document.getElementById('exm').value==='10']);
 }catch(e){out.push(['FATAL',String(e)])}
 var p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(out);document.body.appendChild(p);
})();
