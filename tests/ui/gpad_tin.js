// UI suite: caret on secondary math-fields, gpad keypad on math-fields, z-order vs scan panel.
// Emits rows into <pre id="out">; asserted by tests/ui_suite.py.
var out=[];
function W(ms){return new Promise(function(r){setTimeout(r,ms)})}
function key(gp,t){return [].slice.call(gp.querySelectorAll('button')).filter(function(b){return b.textContent==t})[0]}
function vis(e){return e&&getComputedStyle(e).display!='none'}
function showScr(id){['p_calc','p_plot','p_prac'].forEach(function(p){var e=document.getElementById(p);if(e)e.classList.toggle('hide',p!=id)})}
(async function(){
 try{
  await W(600); // startup pvw() calls land in a setTimeout(0)
  showScr('p_plot'); // Ahmed's screenshot: plot screen function field
  var m=document.querySelector('#p_plot math-field.tin');
  out.push(['tin-exists',!!m]);
  if(!m)throw 'no .tin on plot screen';
  var cs=getComputedStyle(m);
  out.push(['caret-var',cs.getPropertyValue('--caret-color').trim()]);
  m.focus();await W(500);
  out.push(['active',String(document.activeElement&&document.activeElement.tagName)]);
  var car=m.shadowRoot&&m.shadowRoot.querySelector('[class*=caret],[class*=Caret]');
  out.push(['caret-el',!!car,car?(getComputedStyle(car).getPropertyValue('--caret-color')||getComputedStyle(car).backgroundColor):'']);
  var gp=document.getElementById('gpad');
  out.push(['gpad-shown',vis(gp)]);
  out.push(['gpad-zindex',gp?getComputedStyle(gp).zIndex:'none']);
  var mlk=document.querySelector('.ML__keyboard');
  out.push(['mlvk-hidden',!mlk||!vis(mlk)]);
  // typing through gpad into the math-field
  try{m.setValue('',{silenceNotifications:true})}catch(e){try{m.value=''}catch(e2){}}
  key(gp,'x').click();await W(80);
  out.push(['ins-x',/x/.test(m.getValue?m.getValue('latex'):m.value)]);
  key(gp,'2').click();await W(80);
  key(gp,'⌫').click();await W(80);
  out.push(['bs',m.getValue?m.getValue('latex'):m.value]);
  // plain-input regression: a visible plain input still gets gpad and text entry
  var pi=document.querySelector('#p_plot input:not([type=hidden])');
  out.push(['plain-found',!!pi]);
  if(pi){pi.focus();await W(400);
   out.push(['plain-gpad',vis(gp)]);
   pi.value='';key(gp,'3').click();await W(80);
   out.push(['plain-ins',pi.value]);
   key(gp,'⌫').click();await W(80);
   out.push(['plain-bs',pi.value]);
   pi.blur();
  }
  // main calculator field must NOT keep the gpad
  showScr('p_calc');await W(100);
  var mq=document.getElementById('mq');
  if(mq){mq.focus();await W(400);out.push(['mq-nogpad',!vis(gp)]);mq.blur();}
  // scan panel z-order: open via the scanfile path with a 1x1 png
  var b64='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  var bin=atob(b64),u8=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  scanOpen();await W(150);
  var fi=document.getElementById('scanfile');
  out.push(['scanfile',!!fi]);
  if(fi){
   var dt=new DataTransfer();dt.items.add(new File([u8],'t.png',{type:'image/png'}));
   fi.files=dt.files;fi.onchange();
   for(var k=0;k<40;k++){await W(250);if(document.getElementById('scanfix'))break}
  }
  var sf=document.getElementById('scanfix');
  var sb=document.getElementById('scanbox');
  out.push(['scanbox-open',!!(sf&&sb&&vis(sb))]);
  if(sf&&sb&&vis(sb)){
   sf.focus();await W(400);
   out.push(['scanfix-gpad',vis(gp)]);
   var r=gp.getBoundingClientRect();
   var el=document.elementFromPoint(r.left+r.width/2,r.top+24);
   out.push(['zpad',(el&&(el===gp||gp.contains(el)))?'OK':'COVERED:'+((el&&(el.id||el.className))||el&&el.tagName||'none')]);
   sf.value='';key(gp,'x').click();await W(80);
   out.push(['scanfix-ins',sf.value]);
   var rr=sf.getBoundingClientRect();
   var el2=document.elementFromPoint(rr.left+rr.width/2,Math.min(rr.top+rr.height/2,innerHeight-2));
   out.push(['zfix',el2===sf?'OK':(el2&&(el2.id||el2.tagName)||'none')]);
  }
 }catch(e){out.push(['FATAL',String(e)])}
 var p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(out);document.body.appendChild(p);
})();
