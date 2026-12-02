// UI suite: MathLive Numeric keypad as the single external keypad, cursor, z-order vs scan panel.
var out=[];
function W(ms){return new Promise(function(r){setTimeout(r,ms)})}
function vis(e){return e&&getComputedStyle(e).display!='none'}
function showScr(id){['p_calc','p_plot','p_prac'].forEach(function(p){var e=document.getElementById(p);if(e)e.classList.toggle('hide',p!=id)})}
function deepFind(root,fn,acc){acc=acc||[];var els=root.querySelectorAll('*');for(var i=0;i<els.length;i++){var e=els[i];if(fn(e))acc.push(e);if(e.shadowRoot)deepFind(e.shadowRoot,fn,acc)}return acc}
function kbRoot(){return document.querySelector('.ML__keyboard')||document.querySelector('math-virtual-keyboard')}
function kbKey(t){var kb=kbRoot();if(!kb)return null;var f=deepFind(kb,function(e){if(!(e.textContent&&e.textContent.trim()==t&&e.children.length<3))return false;var r=e.getBoundingClientRect();return r.width>0&&r.height>0});return f.length?f[0]:null}
function kbPress(el){var c=el;while(c&&!(c.className&&String(c.className).match(/keycap|MLK/))&&c.tagName!='BUTTON')c=c.parentElement;var t=c||el;['pointerdown','pointerup','click'].forEach(function(ty){t.dispatchEvent(new PointerEvent(ty,{bubbles:true,cancelable:true}))})}
(async function(){
 try{
  await W(700);
  showScr('p_plot');
  var m=document.querySelector('#p_plot math-field.tin');
  out.push(['tin-exists',!!m]);
  if(!m)throw 'no .tin on plot screen';
  out.push(['caret-var',getComputedStyle(m).getPropertyValue('--caret-color').trim()]);
  // plain plot inputs converted to math-fields
  ['plo','phi','zr','sa','sb'].forEach(function(id){var i=document.getElementById(id);out.push(['conv-'+id,!!(i&&i._mf)])});
  out.push(['zr-roundtrip',document.getElementById('zr').value]);
  m.focus();await W(600);
  var vk=false;try{vk=mathVirtualKeyboard.visible}catch(e){}
  out.push(['mlvk-shown',vk]);
  var kb=kbRoot();
  out.push(['kb-zindex',kb?getComputedStyle(kb).zIndex:'none']);
  // type via the keyboard itself
  try{m.setValue('',{silenceNotifications:true})}catch(e){}
  var kx=kbKey('x');
  out.push(['key-x-found',!!kx]);
  if(kx){kbPress(kx);await W(120)}
  out.push(['ins-x',/x/.test(m.getValue?m.getValue('latex'):m.value)]);
  var kb2=kbKey('⌫')||kbKey('Backspace');
  if(kb2){kbPress(kb2);await W(120)}
  out.push(['bs',m.getValue?m.getValue('latex'):m.value]);
  // keypad tabs ("the middle one needs fixing"): every tab must render keys
  var tabs=['123','∞≠∈','abc','αβγ'],tabCounts=[];
  for(var ti=0;ti<tabs.length;ti++){var tb=kbKey(tabs[ti]);if(tb){kbPress(tb);await W(300)}
   var kb3=kbRoot();var n=0;if(kb3){deepFind(kb3,function(e){if(e.shadowRoot)return false;var r=e.getBoundingClientRect();if(r.width>12&&r.height>12&&/^((button)|[a-z]*-button|div|span)$/.test(e.tagName.toLowerCase())&&e.onclick!=null)return false;return false});n=kb3.querySelectorAll('*').length}
   tabCounts.push(tabs[ti]+':'+(tb?1:0))}
  out.push(['tabs',tabCounts.join(' ')]);
  var tb0=kbKey('123');if(tb0)kbPress(tb0);await W(300);
  // text edit mode on the main screen: MathLive keypad, not the old QWERTY pad
  showScr('p_calc');await W(150);
  setTxt(true);await W(600);
  out.push(['txt-mf',!!(window.q&&q._mf)]);
  out.push(['txt-active',String(document.activeElement&&document.activeElement.tagName),q._mf?getComputedStyle(q._mf).display:'?']);
  var vk3=false;try{vk3=mathVirtualKeyboard.visible}catch(e){}
  out.push(['txt-mlvk',vk3]);
  out.push(['abc-gone',!document.getElementById('abc')]);
  out.push(['gpad-gone',!document.getElementById('gpad')]);
  if(q._mf){q.value='f(x,y)=x^2*y';await W(150);out.push(['txt-roundtrip',q.value]);
   q.value='routine crit(f) = d/dx f ; solve $1 = 0';await W(150);out.push(['txt-routine',q.value])}
  setTxt(false);await W(150);
  // scan-text edit: keypad above the scan window, edit box visible
  var b64='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  var bin=atob(b64),u8=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  scanOpen();await W(150);
  var fi=document.getElementById('scanfile');
  if(fi){var dt=new DataTransfer();dt.items.add(new File([u8],'t.png',{type:'image/png'}));fi.files=dt.files;fi.onchange();
   for(var k=0;k<40;k++){await W(250);if(document.getElementById('scanfix'))break}}
  var sf=document.getElementById('scanfix');
  var sb=document.getElementById('scanbox');
  out.push(['scanbox-open',!!(sf&&sb&&vis(sb))]);
  if(sf&&sb&&vis(sb)){
   out.push(['scanfix-mf',!!sf._mf]);
   var sm=sf._mf;
   if(sm){sm.focus();await W(1400);
    var vk2=false;try{vk2=mathVirtualKeyboard.visible}catch(e){}
    out.push(['scanfix-mlvk',vk2]);
    var kb4=kbRoot();
    if(kb4&&vk2){var kk=kbKey('x')||kbKey('q');var r=(kk||kb4).getBoundingClientRect();var el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
     out.push(['zkb',(el&&(kb4.contains(el)||el.closest('.ML__keyboard')))?'OK':'COVERED:'+((el&&(el.id||el.className))||'none')])}
    var rr=sm.getBoundingClientRect();
    var el2=document.elementFromPoint(rr.left+rr.width/2,Math.min(rr.top+rr.height/2,innerHeight-2));
    out.push(['zfix',(el2&&(el2===sm||sm.contains(el2)||(el2.closest&&el2.closest('math-field')===sm)))?'OK':(el2&&(el2.id||el2.tagName)||'none')]);
    sf.value='x^2+sin(x)';await W(120);
    out.push(['scanfix-roundtrip',sf.value]);
   }
   sb.classList.add('hide');
  }
  try{mathVirtualKeyboard.hide()}catch(e){}
  // main math field: Casio pad only, no virtual keyboard
  var mq=document.getElementById('mq');
  if(mq){mq.focus();await W(500);var vk4=true;try{vk4=mathVirtualKeyboard.visible}catch(e){}out.push(['mq-no-mlvk',!vk4]);mq.blur()}
  // remaining free-text inputs keep the system keyboard
  out.push(['uq-syskb',(document.getElementById('uq')||{}).inputMode!='none']);
  // end-to-end: type -> save via the ✓ bar -> exit via ⌄ and outside tap
  var bar=document.getElementById('kbdone');
  out.push(['bar-exists',!!bar]);
  async function focusMF(el){for(var i=0;i<3;i++){el.focus();await W(300);if(document.activeElement===el)return true}return false}
  // Functions flow (+ دالة -> text edit -> ✓ defines the function)
  setTxt(true);await W(700);
  q.value='f(t)=t^2';await W(120);
  var nsv=0,osv=solve;solve=function(){nsv++};
  bar.querySelectorAll('button')[0].click();await W(250);
  out.push(['fn-saved',nsv]);
  var vh=true;try{vh=mathVirtualKeyboard.visible}catch(e){}
  out.push(['done-hides-kb',!vh]);
  solve=osv;setTxt(false);await W(200);
  // Plot flow: focus opens the keypad, ✓ runs the screen's primary action
  showScr('p_plot');
  var pf2=document.querySelector('#p_plot math-field.tin');
  out.push(['plot-focus',await focusMF(pf2)]);
  var vk5=false;try{vk5=mathVirtualKeyboard.visible}catch(e){}
  out.push(['plot-kb',vk5]);
  var npl=0,odp=window.doPlot;window.doPlot=function(){npl++};
  bar.querySelectorAll('button')[0].click();await W(250);
  out.push(['plot-go',npl]);
  window.doPlot=odp;
  // ⌄ only closes the keypad (blur so the refocus re-opens it)
  pf2.blur();await W(250);await focusMF(pf2);
  bar.querySelectorAll('button')[1].click();await W(150);
  var vh2=true;try{vh2=mathVirtualKeyboard.visible}catch(e){}
  out.push(['x-hides-kb',!vh2]);
  // tapping outside the keypad dismisses it
  pf2.blur();await W(250);await focusMF(pf2);
  var v0=false;try{v0=mathVirtualKeyboard.visible}catch(e){}
  document.getElementById('pl_lab').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await W(200);
  var v1=true;try{v1=mathVirtualKeyboard.visible}catch(e){}
  out.push(['tap-out',v0&&!v1]);
  // scan edit: ✓ accepts the text
  scanOpen();await W(200);
  var sb2=document.getElementById('scanbox');sb2.classList.remove('hide');
  var sf2=document.getElementById('scanfix');var nok=0;
  document.getElementById('scanok').onclick=function(){nok++};
  await focusMF(sf2._mf);await W(600);
  bar.querySelectorAll('button')[0].click();await W(250);
  out.push(['scan-accept',nok]);
  sb2.classList.add('hide');
  // beta.4 end-to-end (real engine via /run): define Γ(α)=∫_0^∞ e^-t t^(α-1) dt with ✓ —
  // must SAVE only (no evaluation), reopen the definitions dialog, be callable from the main
  // input, and survive a simulated restart (engine defs wiped, udReplay from localStorage).
  async function waitLast(v){for(var k=0;k<80;k++){await W(500);if(window.LAST&&LAST._in==v)return true}return false}
  showScr('p_calc');await W(200);
  localStorage.removeItem('userdefs');
  setTxt(true);await W(700);
  q._mf.setValue('\\Gamma\\left(\\alpha\\right)=\\int_{0}^{\\infty}\\exponentialE^{-t} t^{\\alpha-1}\\,\\differentialD t',{silenceNotifications:false});await W(250);
  out.push(['def-text',q.value]);
  bar.querySelectorAll('button')[0].click();
  out.push(['def-done',await waitLast(q.value)]);
  // engine title check in-page (the <pre> dump gets DOM-translated, so assert booleans/Latin only)
  var xr=new XMLHttpRequest();xr.open('GET','/run?k=smart&a='+encodeURIComponent('Pinn(w)=w^2'),false);xr.send();
  var jt=(JSON.parse(xr.responseText)||{}).title;
  out.push(['def-title',jt=='تعريف دالة',/تعريف دالة/.test(String((LAST._ar&&LAST._ar.title)||''))]);
  var xh2=new XMLHttpRequest();xh2.open('GET','/run?k=smart&a='+encodeURIComponent('delete Pinn'),false);xh2.send();
  out.push(['def-noeval',!/≈/.test(document.getElementById('out_calc').textContent)]);
  out.push(['def-stored',(JSON.parse(localStorage.getItem('userdefs')||'[]')).some(function(x){return x.indexOf('Gamma')==0})]);
  var fd=document.getElementById('fdlg');
  out.push(['def-dlg',!!(fd&&fd.style.display!='none'&&fd.textContent.indexOf('Gamma')>=0)]);
  if(fd){var xb=deepFind(fd,function(e){return e.tagName=='BUTTON'&&e.textContent.indexOf('✕')>=0})[0];
  out.push(['dlg-xb',!!xb]);
  if(xb)xb.click();await W(150);
  out.push(['def-dlg-closed',fd.style.display=='none'])}else out.push(['def-dlg-closed',false]);
  mf.setValue('\\Gamma\\left(2\\right)');onType();window.LAST=null;
  solve();
  out.push(['call-done',await waitLast('Gamma(2)')]);
  out.push(['gamma2',LAST.result]);
  // simulated restart: wipe engine defs, confirm gone (builtin gamma = different form), replay, confirm back
  var xh=new XMLHttpRequest();xh.open('GET','/run?k=defs&a='+encodeURIComponent('[]'),false);xh.send();
  mf.setValue('\\Gamma\\left(x\\right)');onType();window.LAST=null;solve();
  out.push(['wipe-done',await waitLast('Gamma(x)')]);
  out.push(['wiped',String(LAST.result).indexOf('Integral')<0]);
  udReplay();
  await W(1500);
  mf.setValue('\\Gamma\\left(x\\right)');onType();window.LAST=null;solve();
  out.push(['replay-done',await waitLast('Gamma(x)')]);
  out.push(['replayed',String(JSON.stringify(LAST.steps||[])).indexOf('استدعاء')>=0]);
  mf.setValue('\\Gamma\\left(2\\right)');onType();window.LAST=null;solve();
  out.push(['gamma2-after',await waitLast('Gamma(2)')?LAST.result:'TIMEOUT']);
  // beta.5: picking a saved function from the dialog inserts ONLY name + empty parens,
  // cursor inside (placeholder selected), in math mode — no definition dump. Then typing
  // the value between the parens and solving computes the call.
  mf.setValue('');onType();
  fnDlg();await W(250);
  var fd2=document.getElementById('fdlg');
  var rowtx=deepFind(fd2,function(e){return e.className=='udtx'&&e.textContent.indexOf('Gamma')==0})[0];
  out.push(['pick-row',!!rowtx]);
  if(rowtx){rowtx.click();await W(300)}
  out.push(['pick-closed',fd2.style.display=='none']);
  out.push(['pick-math-mode',!TXT]);
  var _e1='';try{_e1=E()}catch(e){}
  out.push(['pick-nodump',_e1.indexOf('integral')<0&&_e1.indexOf('=')<0]);
  out.push(['pick-name',_e1]);
  var _sel='';try{_sel=mf.getValue(mf.selection,'latex')}catch(e){}
  out.push(['pick-cursor',/placeholder/.test(_sel)]);
  mf.executeCommand(['typedText','2',{simulateKeystroke:true}]);await W(200);
  var _e2='';try{_e2=E()}catch(e){}
  out.push(['pick-typed',_e2]);
  window.LAST=null;solve();
  out.push(['pick-call',await waitLast('Gamma(2)')]);
  out.push(['pick-gamma2',LAST?LAST.result:'null']);
  // beta.6: user functions with integral bodies must substitute AND evaluate on call
  // (Laplace flow, both definition styles), with steps, no raw Integral dump.
  localStorage.setItem('userdefs', JSON.stringify(['L(t)=integral of t*e^(-s*t) from 0 to oo dt','lap(f)=integral of f*e^(-s*t) from 0 to oo dt']));
  var xh3=new XMLHttpRequest();xh3.open('GET','/run?k=defs&a='+encodeURIComponent('[]'),false);xh3.send();
  udReplay();await W(2500);
  async function waitRes(){for(var k=0;k<80;k++){await W(500);if(window.LAST&&LAST.result)return true}return false}
  mf.setValue('L\\left(t^{2}\\right)');onType();window.LAST=null;solve();
  out.push(['ldef-done',await waitRes()]);
  out.push(['ldef-in',LAST?LAST._in:'null']);
  out.push(['ldef-result',LAST?LAST.result:'null']);
  out.push(['ldef-nodump',!!(LAST&&String(LAST.result).indexOf('Integral')<0)]);
  out.push(['ldef-steps',!!(LAST&&JSON.stringify(LAST.steps||[]).indexOf('استدعاء')>=0)]);
  mf.setValue('lap\\left(t^{2}\\right)');onType();window.LAST=null;solve();
  out.push(['ldef-param-done',await waitRes()]);
  out.push(['ldef-param-result',LAST?LAST.result:'null']);
  // beta.7: linear combinations + exponentials in the call argument evaluate, with the derived condition
  mf.setValue('L\\left(t+e^{2t}-5\\right)');onType();window.LAST=null;solve();
  out.push(['ldef-combo-done',await waitRes()]);
  out.push(['ldef-combo-result',LAST?LAST.result:'null']);
  out.push(['ldef-combo-nodump',!!(LAST&&String(LAST.result).indexOf('Integral')<0)]);
  out.push(['ldef-combo-cond',!!(LAST&&JSON.stringify(LAST.steps||[]).indexOf('s > 2')>=0)]);
 }catch(e){out.push(['FATAL',String(e)])}
 var p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(out);document.body.appendChild(p);
})();
