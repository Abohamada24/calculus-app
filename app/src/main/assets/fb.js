/* d/dx feedback log (opt-in, off by default). Every solve/scan/AI call is
   recorded locally on the device. When the user turns on sending, the app
   POSTs only the failed and hand-corrected entries (plus plain counts) to a
   Google Form that only the developer reads. No account, no device id, no
   photos, no personal data: just the problem text and what went wrong.
   No internet or any error -> stays silent, the log keeps collecting, offline
   use is never touched. Successful sends are not repeated. */
(function(){
var FORM='https://docs.google.com/forms/d/e/1FAIpQLSdRFDnn-IzGQOKin55J6wUJ7nzILXmfHq6PwJPNui7b5OSGUQ/formResponse';
var ENTRY='entry.1908127761';
var KEY='fb.log',MAX=300,OKCAP=40,SENDCAP=60,BYTECAP=9000;
var DICT={en:{
'التقارير':'Reports',
'سجل الأخطاء':'Error reports',
'التطبيق بيسجّل العمليات اللي بتفشل على جهازك. لو شغّلت الإرسال بيتبعت نص المسألة وسبب الفشل بس للمطور عشان يصلّحها في التحديثات الجاية. مفيش صور، مفيش بيانات شخصية، مفيش حساب، ومفيش حاجة بتتبعت من غير ما تشغّل الإرسال.':'The app logs failed operations on your device. If you turn on sending, only the problem text and the failure reason are sent to the developer so they get fixed in future updates. No photos, no personal data, no account, and nothing is sent unless you turn it on.',
'الإرسال شغال':'Sending is on',
'الإرسال واقف':'Sending is off',
'عملية مستنية تتبعت':'entries waiting to be sent',
'ابعت دلوقتي':'Send now',
'اتبعت':'Sent',
'مفيش حاجة جديدة تتبعت':'Nothing new to send',
'مفيش نت دلوقتي':'No internet right now',
'تشغيل الإرسال':'Turn sending on',
'إيقاف الإرسال':'Turn sending off',
'مسح السجل':'Clear the log'}};
function FT(s){if(!window.I18N||I18N.lang=='ar')return s;var d=DICT[I18N.lang]||DICT.en;return d[s]||s}
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
function buf(){try{var a=JSON.parse(lsGet(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function save(a){lsSet(KEY,JSON.stringify(a))}
function trunc(s,n){return String(s||'').slice(0,n)}
function enabled(){return lsGet('fb.on')==='1'}
function op(kind,area,input,err,detail){
 try{
  var a=buf(), now=Date.now();
  if(kind!='ok'){   // نفس الفشل بيتسجل تاني لو المستخدم جرّب يعيد بنفس المدخل: نحسبه مرة واحدة
   var _k=trunc(kind,8)+'|'+trunc(area,24)+'|'+trunc(input,240)+'|'+trunc(err,160);
   for(var q=a.length-1;q>=0&&q>=a.length-8;q--){var r0=a[q];
    if((r0.k+'|'+r0.a+'|'+r0.in+'|'+r0.er)===_k&&now-(r0.t||0)<=15000)return}}
  a.push({k:trunc(kind,8),a:trunc(area,24),in:trunc(input,240),er:trunc(err,160),d:trunc(detail,300),t:now,v:String(window.APPVER||'0'),s:kind=='ok'?1:0});
  if(a.length>MAX){var over=a.length-MAX;
   for(var i=0;i<a.length&&over>0;){if(a[i].s){a.splice(i,1);over--}else i++}
   while(a.length>MAX)a.shift()}
  var oks=0;for(var j=a.length-1;j>=0;j--){if(a[j].k=='ok'){oks++;if(oks>OKCAP)a.splice(j,1)}}
  save(a);
 }catch(e){}}
function pending(){var n=0;buf().forEach(function(r){if(!r.s)n++});return n}
function summary(){var s={ok:0,fail:0,fixed:0,wrong:0};buf().forEach(function(r){if(s[r.k]!=null)s[r.k]++});return s}
var FETCH=null; // injectable for tests
function sendNow(force,cb){
 var res=function(r){if(cb)cb(r);return Promise.resolve(r)};
 if(!enabled()&&!force)return res({skip:'off'});
 var f=FETCH||window.fetch;
 if(!f||typeof navigator=='undefined'||navigator.onLine===false)return res({skip:'offline'});
 var a=buf(),rows=[];
 a.forEach(function(r){if(!r.s)rows.push(r)});
 if(!rows.length)return res({skip:'empty'});
 if(rows.length>SENDCAP)rows=rows.slice(rows.length-SENDCAP);
 var payload;
 for(;;){payload=JSON.stringify({v:String(window.APPVER||'0'),n:rows.length,sum:summary(),rows:rows.map(function(r){return{k:r.k,a:r.a,in:r.in,er:r.er,d:r.d,t:r.t}})});
  if(payload.length<=BYTECAP||rows.length<=1)break;
  rows=rows.slice(1)}
 var fd;try{fd=new FormData();fd.append(ENTRY,payload)}catch(e){return res({skip:'net'})}
 return f(FORM,{method:'POST',mode:'no-cors',body:fd}).then(function(){
  var sent={};rows.forEach(function(r){sent[r.t+'|'+r.in]=1});
  save(a.filter(function(r){return r.k=='ok'||!sent[r.t+'|'+r.in]}));
  return res({sent:rows.length})}).catch(function(){return res({skip:'net'})})}
function el(t,css,txt){var d=document.createElement(t);if(css)d.style.cssText=css;if(txt!=null)d.textContent=txt;return d}
var BOX=null;
function dialog(){
 if(BOX)BOX.style.display='flex';
 var o=el('div','position:fixed;inset:0;z-index:150;background:#000b;display:flex;align-items:center;justify-content:center;direction:rtl;padding:14px');o.id='fbbox';o.setAttribute('data-nt','');
 var bx=el('div','background:var(--bg,#1e1f22);color:var(--tx,#e8e8e8);width:100%;max-width:400px;max-height:86vh;overflow-y:auto;border-radius:14px;padding:14px;box-sizing:border-box');o.appendChild(bx);
 bx.appendChild(el('b','font-size:16px','📋 '+FT('سجل الأخطاء')));
 bx.appendChild(el('div','font-size:12px;color:var(--mut,#9aa3ad);margin:8px 0;line-height:1.7',FT('التطبيق بيسجّل العمليات اللي بتفشل على جهازك. لو شغّلت الإرسال بيتبعت نص المسألة وسبب الفشل بس للمطور عشان يصلّحها في التحديثات الجاية. مفيش صور، مفيش بيانات شخصية، مفيش حساب، ومفيش حاجة بتتبعت من غير ما تشغّل الإرسال.')));
 var st=el('div','font-size:13px;color:var(--mut,#9aa3ad);min-height:18px');bx.appendChild(st);
 function stat(msg){st.textContent=(enabled()?FT('الإرسال شغال'):FT('الإرسال واقف'))+' · '+pending()+' '+FT('عملية مستنية تتبعت')+(msg?' · '+msg:'')}
 stat();
 var r=el('div','display:flex;gap:8px;margin-top:10px');
 var bs=el('button','flex:1;background:#0b83ef;color:#fff;border:0;border-radius:10px;padding:10px;font-size:14px;font-weight:bold',FT('ابعت دلوقتي'));
 bs.onclick=function(){stat('…');var p=sendNow(true,function(r2){if(r2&&r2.sent)stat(FT('اتبعت')+' '+r2.sent);else if(r2&&r2.skip==='empty')stat(FT('مفيش حاجة جديدة تتبعت'));else if(r2&&(r2.skip==='offline'||r2.skip==='net'))stat(FT('مفيش نت دلوقتي'));else stat()});if(!p||!p.then)stat(FT('مفيش نت دلوقتي'))};
 var bt=el('button','flex:1;background:#35445f;color:#fff;border:0;border-radius:10px;padding:10px;font-size:13px',enabled()?FT('إيقاف الإرسال'):FT('تشغيل الإرسال'));
 bt.onclick=function(){if(enabled())lsDel('fb.on');else lsSet('fb.on','1');if(enabled())sendNow(false);o.style.display='none';dialog()};
 var bx2=el('button','background:#35445f;color:#fff;border:0;border-radius:10px;padding:10px 14px;font-size:14px','✕');
 bx2.onclick=function(){o.style.display='none'};
 r.appendChild(bs);r.appendChild(bt);r.appendChild(bx2);bx.appendChild(r);
 var r2=el('div','display:flex;gap:8px;margin-top:8px');
 var bc=el('button','background:none;color:var(--mut,#9aa3ad);border:0;font-size:12px;text-decoration:underline',FT('مسح السجل'));
 bc.onclick=function(){lsDel(KEY);stat()};
 r2.appendChild(bc);bx.appendChild(r2);
 BOX=o;document.body.appendChild(o);
 if(window.I18N&&I18N.walk)try{I18N.walk(o)}catch(e){}}
window.FB={op:op,sendNow:sendNow,enabled:enabled,pending:pending,summary:summary,dialog:dialog,FORM:FORM,ENTRY:ENTRY,
 _setFetch:function(f){FETCH=f},_reset:function(){FETCH=null;BOX=null;lsDel(KEY)},_buf:buf,_FT:FT};
if(window.mhead&&window.mtile&&document.getElementById('menul')){mhead('التقارير');mtile('التقارير',function(){var m=document.getElementById('menu');if(m)m.classList.add('hide');dialog()},'📋','Reports')}
if(typeof window.addEventListener=='function')window.addEventListener('load',function(){setTimeout(function(){if(enabled()&&pending()>0)sendNow(false)},6000)});
})();
