/* d/dx update check (on by default, can be switched off). One plain GET to the
   GitHub releases API on app start: no account, no headers with user data, no
   device info. No internet or any error -> stays silent, offline use is never
   touched. A dismissed version is not shown again; a newer one is. */
(function(){
var REPO='Abohamada24/calculus-app';
var APIU='https://api.github.com/repos/'+REPO+'/releases/latest';
var RELU='https://github.com/'+REPO+'/releases';
var DICT={en:{
'فيه نسخة جديدة':'A new version is out',
'اللي جديد فيها':'What is new',
'حمّل التحديث':'Download the update',
'صفحة الإصدارات':'Releases page',
'لاحقًا':'Later',
'متفتشش عن تحديثات تاني':'Stop checking for updates',
'التحديث':'Update',
'النسخة الحالية':'Current version',
'شيك دلوقتي':'Check now',
'إيقاف الشيك التلقائي':'Turn auto-check off',
'تشغيل الشيك التلقائي':'Turn auto-check on',
'الشيك التلقائي واقف':'Auto-check is off',
'مفيش تحديث · انت على آخر نسخة':'No update · you are on the latest',
'مفيش نت دلوقتي':'No internet right now',
'الشيك التلقائي شغال':'Auto-check is on'}};
function UT(s){if(!window.I18N||I18N.lang=='ar')return s;var d=DICT[I18N.lang]||DICT.en;return d[s]||s}
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function CUR(){return String(window.APPVER||'0')}
function vnum(v){return String(v).replace(/^v/i,'').replace(/-.*$/,'').split('.').map(function(x){return parseInt(x,10)||0})}
function newer(a,b){var x=vnum(a),y=vnum(b),n=Math.max(x.length,y.length);for(var i=0;i<n;i++){var p=x[i]||0,q=y[i]||0;if(p>q)return 1;if(p<q)return -1}return 0}
function openUrl(u){if(window.AI&&AI.openSite){AI.openSite(u);return}if(window.Native&&Native.openUrl){try{Native.openUrl(u);return}catch(e){}}try{window.open(u,'_blank')}catch(e){}}
function el(t,css,txt){var d=document.createElement(t);if(css)d.style.cssText=css;if(txt!=null)d.textContent=txt;return d}
var FETCH=null; // injectable for tests
var BOX=null;
function showDialog(tag,name,body,apk){
 if(BOX)BOX.style.display='flex';
 var o=el('div','position:fixed;inset:0;z-index:150;background:#000b;display:flex;align-items:center;justify-content:center;direction:rtl;padding:14px');o.id='updbox';o.setAttribute('data-nt','');
 var bx=el('div','background:var(--bg,#1e1f22);color:var(--tx,#e8e8e8);width:100%;max-width:440px;max-height:86vh;overflow-y:auto;border-radius:14px;padding:14px;box-sizing:border-box');o.appendChild(bx);
 bx.appendChild(el('b','font-size:17px','⬆ '+UT('فيه نسخة جديدة')+': '+tag));
 if(name)bx.appendChild(el('div','font-size:14px;color:var(--pri,#6cb4e4);margin:4px 0',name));
 bx.appendChild(el('div','font-size:12px;color:var(--mut,#9aa3ad);margin-bottom:6px',UT('النسخة الحالية')+': '+CUR()));
 if(body){var bt=el('div','font-size:13px;line-height:1.7;background:var(--card,#2a2c30);border-radius:10px;padding:8px;max-height:38vh;overflow-y:auto;white-space:pre-wrap;overflow-wrap:anywhere');bt.textContent=String(body).replace(/\*\*/g,'').slice(0,1500);bx.appendChild(bt)}
 var r1=el('div','display:flex;gap:8px;margin-top:10px');
 var b1=el('button','flex:1;background:#0b83ef;color:#fff;border:0;border-radius:10px;padding:11px;font-size:15px;font-weight:bold','⬇ '+UT('حمّل التحديث'));
 b1.onclick=function(){openUrl(apk||RELU)};
 var b2=el('button','flex:1;background:#35445f;color:#fff;border:0;border-radius:10px;padding:11px;font-size:14px',UT('صفحة الإصدارات'));
 b2.onclick=function(){openUrl(RELU)};
 r1.appendChild(b1);r1.appendChild(b2);bx.appendChild(r1);
 var r2=el('div','display:flex;gap:8px;margin-top:8px;align-items:center');
 var b3=el('button','flex:1;background:#35445f;color:#fff;border:0;border-radius:10px;padding:9px;font-size:14px',UT('لاحقًا'));
 b3.onclick=function(){lsSet('upd.dismiss',tag);o.style.display='none'};
 r2.appendChild(b3);
 var lb=el('label','font-size:12px;color:var(--mut,#9aa3ad);display:flex;gap:4px;align-items:center');
 var cb=document.createElement('input');cb.type='checkbox';cb.style.width='auto';
 cb.onchange=function(){if(cb.checked)lsSet('upd.off','1');else try{localStorage.removeItem('upd.off')}catch(e){}};
 lb.appendChild(cb);lb.appendChild(document.createTextNode(UT('متفتشش عن تحديثات تاني')));
 r2.appendChild(lb);bx.appendChild(r2);
 BOX=o;document.body.appendChild(o);
 window.__upd_last={tag:tag,apk:apk};
 if(window.I18N&&I18N.walk)try{I18N.walk(o)}catch(e){}}
function checkNow(force,cb){
 var res=function(r){if(cb)cb(r);return Promise.resolve(r)};
 if(lsGet('upd.off')==='1'&&!force)return res({skip:'off'});
 var f=FETCH||window.fetch;
 if(!f||typeof navigator=='undefined'||navigator.onLine===false)return res({skip:'offline'});
 return f(APIU,{headers:{Accept:'application/vnd.github+json'}}).then(function(r){
  if(!r||!r.ok)throw 0;return r.json()}).then(function(d){
  var tag=d&&d.tag_name?String(d.tag_name):'';
  if(!tag)return res({skip:'bad'});
  if(newer(tag,CUR())<=0)return res({skip:'none',tag:tag});
  if(!force&&lsGet('upd.dismiss')===tag)return res({skip:'dismissed',tag:tag});
  var apk='';((d&&d.assets)||[]).forEach(function(a){if(a&&a.name==='calculus-arm64.apk'&&a.browser_download_url)apk=a.browser_download_url});
  showDialog(tag,String(d.name||''),String(d.body||''),apk);
  return res({shown:tag,apk:apk})}).catch(function(){return res({skip:'net'})})}
function statusDialog(){
 var o=el('div','position:fixed;inset:0;z-index:150;background:#000b;display:flex;align-items:center;justify-content:center;direction:rtl;padding:14px');
 var bx=el('div','background:var(--bg,#1e1f22);color:var(--tx,#e8e8e8);width:100%;max-width:400px;border-radius:14px;padding:14px;box-sizing:border-box');o.appendChild(bx);
 bx.appendChild(el('b','font-size:16px','⬆ '+UT('التحديث')));
 bx.appendChild(el('div','font-size:13px;margin:6px 0',UT('النسخة الحالية')+': '+CUR()));
 var st=el('div','font-size:13px;color:var(--mut,#9aa3ad);min-height:18px',lsGet('upd.off')==='1'?UT('الشيك التلقائي واقف'):UT('الشيك التلقائي شغال'));bx.appendChild(st);
 var r=el('div','display:flex;gap:8px;margin-top:10px');
 var bc=el('button','flex:1;background:#0b83ef;color:#fff;border:0;border-radius:10px;padding:10px;font-size:14px;font-weight:bold',UT('شيك دلوقتي'));
 bc.onclick=function(){st.textContent='…';var p=checkNow(true,function(r2){if(r2&&r2.shown){o.style.display='none'}else if(r2&&r2.skip==='none'){st.textContent=UT('مفيش تحديث · انت على آخر نسخة')}else if(r2&&(r2.skip==='offline'||r2.skip==='net')){st.textContent=UT('مفيش نت دلوقتي')}});if(!p||!p.then)st.textContent=UT('مفيش نت دلوقتي')};
 var bt=el('button','flex:1;background:#35445f;color:#fff;border:0;border-radius:10px;padding:10px;font-size:13px',lsGet('upd.off')==='1'?UT('تشغيل الشيك التلقائي'):UT('إيقاف الشيك التلقائي'));
 bt.onclick=function(){if(lsGet('upd.off')==='1'){try{localStorage.removeItem('upd.off')}catch(e){}}else lsSet('upd.off','1');o.style.display='none';statusDialog()};
 var bx2=el('button','background:#35445f;color:#fff;border:0;border-radius:10px;padding:10px 14px;font-size:14px','✕');
 bx2.onclick=function(){o.style.display='none'};
 r.appendChild(bc);r.appendChild(bt);r.appendChild(bx2);bx.appendChild(r);
 document.body.appendChild(o);
 if(window.I18N&&I18N.walk)try{I18N.walk(o)}catch(e){}}
window.UPD={checkNow:checkNow,newer:newer,vnum:vnum,RELU:RELU,APIU:APIU,
 _setFetch:function(f){FETCH=f},_reset:function(){FETCH=null;BOX=null},_UT:UT,_showDialog:showDialog};
if(window.mhead&&window.mtile&&document.getElementById('menul')){mhead('التحديث');mtile('التحديث',function(){var m=document.getElementById('menu');if(m)m.classList.add('hide');statusDialog()},'⬆','Update')}
if(typeof window.addEventListener=='function')window.addEventListener('load',function(){setTimeout(function(){checkNow(false)},3500)});
})();
