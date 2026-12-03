/* d/dx AI mode (opt-in, online). The offline solver stays the default and is
   unchanged. The API key is typed by the user once and stored only in this
   app's private on-device storage. No key is shipped in the APK or the repo.
   Transport goes through Native.aiRequest (no browser CORS). */
(function(){
var PROV={
 gemini:{nm:'Gemini',free:1,kind:'gemini',url:'https://generativelanguage.googleapis.com/v1beta/models/',site:'https://aistudio.google.com/apikey',models:['gemini-3.5-flash-lite','gemini-3.6-flash','gemini-3.1-flash-lite'],help:'مجاني بلا فلوس ولا كارت: افتح aistudio.google.com وسجل دخول بحساب جوجل ← Get API key ← Create API key ← انسخه والصقه تحت'},
 openrouter:{nm:'OpenRouter',free:1,kind:'oai',url:'https://openrouter.ai/api/v1/chat/completions',site:'https://openrouter.ai/keys',models:['openrouter/free'],help:'مجاني: سجل في openrouter.ai ← Keys ← Create Key ← الصقه تحت'},
 deepseek:{nm:'DeepSeek',free:0,kind:'oai',url:'https://api.deepseek.com/chat/completions',site:'https://platform.deepseek.com/api_keys',models:['deepseek-flash'],help:'مدفوع (رخيص): platform.deepseek.com ← سجل واشحن رصيد ← API keys'},
 openai:{nm:'ChatGPT',free:0,kind:'oai',url:'https://api.openai.com/v1/chat/completions',site:'https://platform.openai.com/api-keys',models:['gpt-4o-mini'],help:'مدفوع: platform.openai.com ← اشحن رصيد (حد أدنى $5) ← API keys'},
 claude:{nm:'Claude',free:0,kind:'claude',url:'https://api.anthropic.com/v1/messages',site:'https://console.anthropic.com/settings/keys',models:['claude-haiku-4-5'],help:'مدفوع: console.anthropic.com ← اشحن رصيد ← API keys'}
};
var DICT={en:{
'الذكاء الاصطناعي':'AI',
'أونلاين · يحتاج نت':'online · needs internet',
'الوضع ده بيبعت المسألة والصورة للمزود اللي انت مختاره بس. الوضع العادي شغال أوفلاين زي ما هو.':'This mode sends the problem and the photo to the provider you pick only. The normal mode keeps working offline as usual.',
'المزود':'Provider','الموديل':'Model','المفتاح':'API key',
'احفظ':'Save','امسح المفتاح':'Delete key','محفوظ على الجهاز':'saved on device','مش محفوظ':'not set',
'مجاني':'free','مدفوع':'paid','هات المفتاح من':'Get the key from',
'حل اللي مكتوب':'Solve what is typed','حل من صورة':'Solve from a photo',
'ضيف المفتاح الأول':'Add the API key first','اكتب مسألة الأول':'Type a problem first',
'اتخزن على الجهاز بس':'Saved on this device only','اتمسح':'Deleted',
'مفيش نت أو الاتصال اتقطع':'No internet connection','المفتاح غلط أو مش متفعل':'Wrong or inactive key',
'وصلت للحد المسموح · استنى شوية أو بدّل المزود':'Rate limit reached · wait a bit or switch provider',
'اسم الموديل غلط':'Wrong model name','السيرفر فيه مشكلة · جرب تاني':'Server problem · try again',
'الطلب مرفوض':'Request rejected','رد فاضي':'Empty reply','إغلاق':'Close',
'مجاني بلا فلوس ولا كارت: افتح aistudio.google.com وسجل دخول بحساب جوجل ← Get API key ← Create API key ← انسخه والصقه تحت':'Free, no payment, no card: open aistudio.google.com and sign in with a Google account ← Get API key ← Create API key ← copy it and paste it below',
'مجاني: سجل في openrouter.ai ← Keys ← Create Key ← الصقه تحت':'Free: sign up at openrouter.ai ← Keys ← Create Key ← paste it below',
'مدفوع (رخيص): platform.deepseek.com ← سجل واشحن رصيد ← API keys':'Paid (cheap): platform.deepseek.com ← sign up, add balance ← API keys',
'مدفوع: platform.openai.com ← اشحن رصيد (حد أدنى $5) ← API keys':'Paid: platform.openai.com ← add credit ($5 min) ← API keys',
'مدفوع: console.anthropic.com ← اشحن رصيد ← API keys':'Paid: console.anthropic.com ← add credit ← API keys',
'بيحل...':'solving...','خطوة بخطوة من الـ':'step by step by',
'جرّب الذكاء الاصطناعي':'Try AI','هات المفتاح':'Get key','جرّب المفتاح':'Test key',
'✓ المفتاح شغال':'✓ Key works','جاري التجربة...':'testing...',
'الموديلات المتاحة':'Available models','تحويلات':'transforms'}};
function AT(s){if(!window.I18N||I18N.lang=='ar')return s;var d=DICT[I18N.lang]||DICT.en;return d[s]||s}

function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
function cfg(){try{return Object.assign({p:'gemini',m:{}},JSON.parse(lsGet('ai.cfg')||'{}'))}catch(e){return {p:'gemini',m:{}}}}
function saveCfg(c){lsSet('ai.cfg',JSON.stringify(c))}
function getKey(p){return lsGet('ai.key.'+p)||''}

var P_SOLVE='حل المسألة دي خطوة بخطوة بالعربي. أي معادلة أو رمز رياضي اكتبه LaTeX بين علامتين $ زي $x^2$ ومتكتبش رياضيات كنص عادي. كل خطوة سطر قصير يبدأ برقم، ومع كل خطوة سببها. آخر سطر يكون: الناتج: $...$ على سطر لوحده. المسألة:\n';
var P_IMG='الصورة دي فيها مسألة رياضيات. أول سطر اكتب المسألة اللي قريتها LaTeX بين $$ و$$. لو مش قادر تقراها قول: مش واضحة. وبعدها حلها خطوة بخطوة بالعربي، كل خطوة سطر قصير يبدأ برقم ومعه السبب، وأي رياضيات LaTeX بين $. آخر سطر: الناتج: $...$ على سطر لوحده.';

function buildRequest(pid,model,key,prompt,img){
 var p=PROV[pid];if(!p)throw 'bad provider';
 if(p.kind=='gemini'){
  var parts=[{text:prompt}];if(img)parts.push({inline_data:{mime_type:'image/jpeg',data:img}});
  return {url:p.url+encodeURIComponent(model)+':generateContent?key='+encodeURIComponent(key),
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({contents:[{parts:parts}],generationConfig:{temperature:0.2,maxOutputTokens:4000}})}}
 if(p.kind=='claude'){
  var cc=[{type:'text',text:prompt}];if(img)cc.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:img}});
  return {url:p.url,headers:{'x-api-key':key,'anthropic-version':'2023-06-01','Content-Type':'application/json'},
   body:JSON.stringify({model:model,max_tokens:4000,messages:[{role:'user',content:cc}]})}}
 var mc=img?[{type:'text',text:prompt},{type:'image_url',image_url:{url:'data:image/jpeg;base64,'+img}}]:prompt;
 return {url:p.url,headers:{'Authorization':'Bearer '+key,'Content-Type':'application/json'},
  body:JSON.stringify({model:model,messages:[{role:'user',content:mc}],temperature:0.2,max_tokens:4000})}}

function perr(body){try{var d=JSON.parse(body);var e=d&&(d.error||{});return (e.message||d.message||'').slice(0,200)}catch(e){}return ''}
function extractText(kind,body){
 var d;try{d=JSON.parse(body)}catch(e){return {err:'bad json'}}
 try{
 if(kind=='gemini'){var t=((d.candidates||[])[0]||{}).content;var ps=(t&&t.parts)||[];var s=ps.map(function(x){return x.text||''}).join('');if(s.trim())return {ok:1,text:s}}
 else if(kind=='claude'){var s2=(d.content||[]).filter(function(x){return x.type=='text'}).map(function(x){return x.text||''}).join('');if(s2.trim())return {ok:1,text:s2}}
 else{var s3=(((d.choices||[])[0]||{}).message||{}).content;if(typeof s3=='string'&&s3.trim())return {ok:1,text:s3}}
 }catch(e){}
 return {err:perr(body)||'empty'}}

function errFor(st,body){
 var m=perr(body);
 if(st==401||st==403)return AT('المفتاح غلط أو مش متفعل');
 if(st==429)return AT('وصلت للحد المسموح · استنى شوية أو بدّل المزود');
 if(st==404)return AT('اسم الموديل غلط');
 if(st>=500)return AT('السيرفر فيه مشكلة · جرب تاني');
 return m||AT('الطلب مرفوض')}

/* transport: injectable for tests; default is the native bridge */
var TRANS=null,AICB={},AIID=1;
window.__ai_result=function(id,st,b64){var f=AICB[id];delete AICB[id];if(!f)return;var body='';try{body=decodeURIComponent(escape(atob(b64)))}catch(e){}f({status:st,body:body})};
function transport(req,cb){
 if(TRANS)return TRANS(req,cb);
 if(window.Native&&Native.aiRequest){var id=AIID++;AICB[id]=function(r){cb(r)};Native.aiRequest(id,req.url,JSON.stringify(req.headers),req.body);return}
 cb({status:0,body:''})}

/* rendering: markdown-lite; every math segment goes through KaTeX, text stays RTL */
function renderMd(el,txt){
 el.textContent='';
 var re=/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g,last=0,m,para='';
 function flush(){var t=para.replace(/\n{2,}/g,'\n').trim();para='';if(!t)return;
  t.split(/\n/).forEach(function(line){if(!line.trim())return;var d=document.createElement('div');d.style.cssText='margin:3px 0;line-height:1.7;text-align:right';d.textContent=line.trim();el.appendChild(d)})}
 while((m=re.exec(txt))){para+=txt.slice(last,m.index);last=re.lastIndex;flush();
  var d=document.createElement('div');d.style.cssText='direction:ltr;text-align:center;margin:6px 0;overflow-x:auto;font-size:19px';
  if(window.katex)try{tex(m[1]||m[2],d,!!m[1])}catch(e){d.textContent=m[0]}else d.textContent=m[0];
  el.appendChild(d)}
 para+=txt.slice(last);flush();
 if(!el.firstChild)el.textContent=txt}

/* panel */
var PN=null,PENDIMG=false;
function el(t,css,txt){var d=document.createElement(t);if(css)d.style.cssText=css;if(txt!=null)d.textContent=txt;return d}
function stat(m){var s=document.getElementById('ai_stat');if(s)s.textContent=m}
function out(){return document.getElementById('ai_out')}
function refreshKeyLine(){var c=cfg(),s=document.getElementById('ai_kstat');if(s)s.textContent=getKey(c.p)?('✓ '+AT('محفوظ على الجهاز')):AT('مش محفوظ')}
function modelOf(){var i=document.getElementById('ai_model');return (i&&i.value||'').trim()}

function openAi(){
 if(PN){PN.style.display='flex';refreshKeyLine();return}
 var o=el('div','position:fixed;inset:0;z-index:140;background:#000b;display:flex;align-items:flex-end;justify-content:center;direction:rtl');o.id='aibox';o.setAttribute('data-nt','');
 var bx=el('div','background:var(--bg,#1e1f22);color:var(--tx,#e8e8e8);width:100%;max-width:520px;max-height:92vh;overflow-y:auto;border-radius:14px 14px 0 0;padding:12px;box-sizing:border-box');o.appendChild(bx);
 var hr=el('div','display:flex;align-items:center;gap:8px;margin-bottom:4px');
 hr.appendChild(el('b','font-size:18px','🤖 '+AT('الذكاء الاصطناعي')));
 hr.appendChild(el('span','font-size:12px;color:var(--mut,#9aa3ad);flex:1',AT('أونلاين · يحتاج نت')));
 var x=el('button','background:#35445f;color:#fff;border:0;border-radius:8px;padding:4px 12px;font-size:15px','✕');x.onclick=function(){o.style.display='none'};hr.appendChild(x);bx.appendChild(hr);
 bx.appendChild(el('div','font-size:12px;color:var(--mut,#9aa3ad);margin-bottom:8px;line-height:1.6',AT('الوضع ده بيبعت المسألة والصورة للمزود اللي انت مختاره بس. الوضع العادي شغال أوفلاين زي ما هو.')));
 var c0=cfg();
 var r1=el('div','display:flex;gap:6px;align-items:center;margin:6px 0');
 r1.appendChild(el('span','font-size:13px;min-width:44px',AT('المزود')));
 var sel=document.createElement('select');sel.id='ai_prov';sel.style.cssText='flex:1;background:var(--inp,#1e1f22);color:inherit;border:1px solid var(--bd,#454850);border-radius:8px;padding:8px;font-size:15px';
 Object.keys(PROV).forEach(function(k){var p=PROV[k];var op=document.createElement('option');op.value=k;op.textContent=p.nm+' ('+(p.free?AT('مجاني'):AT('مدفوع'))+')';sel.appendChild(op)});
 sel.value=PROV[c0.p]?c0.p:'gemini';r1.appendChild(sel);bx.appendChild(r1);
 var r2=el('div','display:flex;gap:6px;align-items:center;margin:6px 0');
 r2.appendChild(el('span','font-size:13px;min-width:44px',AT('الموديل')));
 var mi=document.createElement('input');mi.id='ai_model';mi.setAttribute('list','ai_models');mi.dir='ltr';mi.style.cssText='flex:1;background:var(--inp,#1e1f22);color:inherit;border:1px solid var(--bd,#454850);border-radius:8px;padding:8px;font-size:14px';
 var dl=document.createElement('datalist');dl.id='ai_models';
 r2.appendChild(mi);r2.appendChild(dl);bx.appendChild(r2);
 var ch=el('div','display:flex;flex-wrap:wrap;gap:5px;margin:2px 0 4px;direction:ltr');ch.id='ai_mchips';bx.appendChild(ch);
 function fillModel(){var p=PROV[sel.value];var c=cfg();dl.textContent='';p.models.forEach(function(m){var op=document.createElement('option');op.value=m;dl.appendChild(op)});mi.value=c.m[sel.value]||p.models[0];var h=document.getElementById('ai_help');if(h)h.textContent=AT(p.help);refreshKeyLine();
  var ch2=document.getElementById('ai_mchips');if(ch2){ch2.textContent='';var lb=el('span','font-size:11px;color:var(--mut,#9aa3ad);align-self:center',AT('الموديلات المتاحة')+':');ch2.appendChild(lb);p.models.forEach(function(m){var b2=el('button','background:#35445f;color:#fff;border:0;border-radius:12px;padding:3px 10px;font-size:12px',m);b2.onclick=function(){mi.value=m};ch2.appendChild(b2)})}}
 var r3=el('div','display:flex;gap:6px;align-items:center;margin:6px 0');
 var ki=document.createElement('input');ki.id='ai_key';ki.type='password';ki.dir='ltr';ki.placeholder=AT('المفتاح');ki.autocomplete='off';ki.style.cssText='flex:1;background:var(--inp,#1e1f22);color:inherit;border:1px solid var(--bd,#454850);border-radius:8px;padding:8px;font-size:14px';
 var ks=el('button','background:#0b83ef;color:#fff;border:0;border-radius:8px;padding:8px 12px;font-size:14px',AT('احفظ'));
 ks.onclick=function(){var v=ki.value.trim();if(!v)return;var c=cfg();lsSet('ai.key.'+sel.value,v);ki.value='';refreshKeyLine();stat(AT('اتخزن على الجهاز بس'))};
 var kd=el('button','background:#35445f;color:#fff;border:0;border-radius:8px;padding:8px 10px;font-size:13px',AT('امسح المفتاح'));
 kd.onclick=function(){lsDel('ai.key.'+sel.value);refreshKeyLine();stat(AT('اتمسح'))};
 r3.appendChild(ki);r3.appendChild(ks);r3.appendChild(kd);bx.appendChild(r3);
 var r3b=el('div','display:flex;gap:6px;margin:2px 0 6px');
 var kt=el('button','flex:1;background:#35445f;color:#fff;border:0;border-radius:8px;padding:8px;font-size:13px','⚡ '+AT('جرّب المفتاح'));
 kt.onclick=function(){var key=ki.value.trim()||getKey(sel.value);if(!key){stat(AT('ضيف المفتاح الأول'));return}stat(AT('جاري التجربة...'));
  testKey(sel.value,modelOf(),key,function(ok2,msg){stat(ok2?('✓ '+AT('المفتاح شغال').replace(/^✓ /,'')):msg)})};
 var kg=el('button','flex:1;background:#35445f;color:#fff;border:0;border-radius:8px;padding:8px;font-size:13px','🔗 '+AT('هات المفتاح'));
 kg.onclick=function(){openSite(PROV[sel.value].site)};
 r3b.appendChild(kt);r3b.appendChild(kg);bx.appendChild(r3b);
 var r4=el('div','display:flex;gap:8px;align-items:center;margin:2px 0 6px;font-size:12px;color:var(--mut,#9aa3ad)');
 r4.appendChild(el('span','','🔑'));var hh=el('span','line-height:1.5',AT(PROV[sel.value].help));hh.id='ai_help';r4.appendChild(hh);
 r4.appendChild(el('span','flex:1'));
 r4.appendChild(el('span','',AT('مش محفوظ')));r4.lastChild.id='ai_kstat';
 bx.appendChild(r4);
 var r5=el('div','display:flex;gap:8px;margin:8px 0');
 var b1=el('button','flex:1;background:#0b83ef;color:#fff;border:0;border-radius:10px;padding:12px;font-size:16px;font-weight:bold','✨ '+AT('حل اللي مكتوب'));
 b1.onclick=function(){saveCfg({p:sel.value,m:Object.assign(cfg().m,Object.fromEntries([[sel.value,modelOf()]]))});var v='';try{v=(typeof E=='function')?E():''}catch(e){}if(!v){stat(AT('اكتب مسألة الأول'));return}doAsk(P_SOLVE+v,null)};
 var b2=el('button','flex:1;background:#35445f;color:#fff;border:0;border-radius:10px;padding:12px;font-size:16px','📷 '+AT('حل من صورة'));
 b2.onclick=function(){saveCfg({p:sel.value,m:Object.assign(cfg().m,Object.fromEntries([[sel.value,modelOf()]]))});PENDIMG=true;
  if(window.Native&&Native.pickImageAi){try{Native.pickImageAi();return}catch(e){}}
  var i=document.getElementById('ai_file');if(!i){i=document.createElement('input');i.type='file';i.accept='image/*';i.id='ai_file';i.style.display='none';i.onchange=function(){var f=i.files&&i.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){var b64=String(rd.result).split(',')[1]||'';window.__ai_image(b64)};rd.readAsDataURL(f);i.value=''};document.body.appendChild(i)}i.click()};
 r5.appendChild(b1);r5.appendChild(b2);bx.appendChild(r5);
 bx.appendChild(el('div','font-size:13px;color:var(--pri,#6cb4e4);min-height:18px','' )).id='ai_stat';
 bx.appendChild(el('div','background:var(--card,#2a2c30);border-radius:10px;padding:10px;min-height:60px;max-height:46vh;overflow-y:auto;font-size:15px')).id='ai_out';
 sel.onchange=function(){fillModel();stat('')};
 PN=o;document.body.appendChild(o);
 if(Object.keys(DICT.en).length&&window.I18N&&I18N.lang!='ar'){/* panel strings are translated by AT() at build time; rebuild on open if language changed */DICT._l=I18N.lang}
 fillModel();
 var c=cfg();if(c.m[sel.value])mi.value=c.m[sel.value];
}

function busyOut(){var o=out();if(o){o.textContent='';o.appendChild(el('div','text-align:center;padding:10px','⏳ '+AT('بيحل...')))}stat('')}
function showErr(m){var o=out();if(o){o.textContent='';var d=el('div','color:#e07a7a;padding:6px;line-height:1.6',m);o.appendChild(d)}stat('')}
function showOut(t){var o=out();if(!o)return;renderMd(o,t);stat('');try{if(window.I18N&&I18N.walk)I18N.walk(o)}catch(e){}}

function doAsk(prompt,img){
 var c=cfg(),p=PROV[c.p]||PROV.gemini;
 var key=getKey(c.p);
 if(!key){stat(AT('ضيف المفتاح الأول'));return}
 var model=(c.m[c.p]||p.models[0]).trim()||p.models[0];
 var req;try{req=buildRequest(c.p,model,key,prompt,img)}catch(e){stat('provider?');return}
 busyOut();
 var _pin=img?'[image]':String(prompt).split('المسألة:\n').pop().slice(0,240),_mod=c.p+'/'+model;
 function failFinal(netMsg){
  // الرجوع الأوفلاين: نفس المسألة على المحرك المحلي (مثلاً معكوس مصفوفة) بدل ما نسيب المستخدم من غير إجابة
  if(!img&&window.call){var v=String(prompt).split('المسألة:\n').pop().trim();
   if(v){try{call('smart',v,'','','',function(rs){var rr=null;try{rr=(typeof rs=='string')?JSON.parse(rs):rs}catch(e){}
    if(rr&&rr.ok){showOut(AT('النت أو السيرفر مش متاحين — دي الإجابة من المحرك المحلي الأوفلاين')+':\n\n'+(rr.latex?('$$'+rr.latex+'$$'):String(rr.result||'')))}
    else netMsg()});return}catch(e){}}}
  netMsg()}
 var attempt=function(n){
  transport(req,function(r){
   if(!r||!r.status){if(n<2){stat(AT('الشبكة متعثرة · بنحاول تاني'));setTimeout(function(){attempt(n+1)},n?3500:1200);return}
    if(window.FB)try{FB.op('fail','ai',_pin,'net',_mod)}catch(e){}
    failFinal(function(){showErr(AT('مفيش نت أو الاتصال اتقطع'))});return}
   if(r.status>=200&&r.status<300){var t=extractText(p.kind,r.body);if(t.ok){if(window.FB)try{FB.op('ok','ai',_pin,'',_mod)}catch(e){}showOut(t.text)}else{if(window.FB)try{FB.op('fail','ai',_pin,String(t.err||'empty'),_mod)}catch(e){}showErr(t.err=='empty'?AT('رد فاضي'):t.err)}}
   else if(r.status>=500){if(n<2){stat(AT('السيرفر فيه مشكلة · بنحاول تاني'));setTimeout(function(){attempt(n+1)},n?3500:1200);return}
    var _er=errFor(r.status,r.body);if(window.FB)try{FB.op('fail','ai',_pin,'http '+r.status+': '+_er,_mod)}catch(e){}
    failFinal(function(){showErr(_er)})}
   else{var _er2=errFor(r.status,r.body);if(window.FB)try{FB.op('fail','ai',_pin,'http '+r.status+': '+_er2,_mod)}catch(e){}showErr(_er2)}})}
 attempt(0)}

var TRN={laplace:['تحويل لابلاس','t','s'],ilaplace:['معكوس تحويل لابلاس','s','t'],ftrans:['تحويل فورييه','t','ω'],iftrans:['معكوس تحويل فورييه','ω','t'],ztrans:['تحويل زد','n','z'],iztrans:['معكوس تحويل زد','z','n']};
function P_TR(k,v){var t=TRN[k]||TRN.laplace;return 'احسب '+t[0]+' للمسألة دي خطوة بخطوة بالعربي. أول سطر وضّح تغيير المتغير: المتغير '+t[1]+' بيبقى '+t[2]+'. كل خطوة سطر قصير يبدأ برقم ومعه السبب، وأي رياضيات LaTeX بين $. آخر سطر: الناتج: $...$ على سطر لوحده. المسألة:\n'+v}
function askSolve(txt){txt=(txt||'').trim();if(!txt)return false;openAi();doAsk(P_SOLVE+txt,null);return true}
function askTransform(txt,k){txt=(txt||'').trim();if(!txt)return false;openAi();doAsk(P_TR(k,txt),null);return true}
function askImage(b64){if(!b64)return false;openAi();doAsk(P_IMG,b64);return true}
function testKey(pid,model,key,cb){var req;try{req=buildRequest(pid,model,key,'رد بكلمة واحدة: تم',null)}catch(e){cb(false,'provider?');return}
 transport(req,function(r){if(!r||!r.status){cb(false,AT('مفيش نت أو الاتصال اتقطع'));return}
  if(r.status>=200&&r.status<300){var t=extractText(PROV[pid].kind,r.body);cb(!!(t&&t.ok),t&&t.ok?'':(t.err||''))}
  else cb(false,errFor(r.status,r.body))})}
function openSite(url){if(window.Native&&Native.openUrl){try{Native.openUrl(url);return}catch(e){}}try{window.open(url,'_blank')}catch(e){}}

window.__ai_image=function(b64){if(!PENDIMG)return;PENDIMG=false;if(!b64)return;doAsk(P_IMG,b64)};

window.AI={PROV:PROV,buildRequest:buildRequest,extractText:extractText,errFor:errFor,cfg:cfg,getKey:getKey,open:openAi,askSolve:askSolve,askTransform:askTransform,askImage:askImage,testKey:testKey,openSite:openSite,TRN:TRN,
 _setTransport:function(f){TRANS=f},_reset:function(){TRANS=null;AICB={};PN=null},
 _prompts:{solve:P_SOLVE,img:P_IMG,tr:P_TR},_renderMd:renderMd,_AT:AT};

if(window.mhead&&window.mtile&&document.getElementById('menul')){mhead('AI');mtile('AI',function(){var m=document.getElementById('menu');if(m)m.classList.add('hide');openAi()},'🤖','AI')}
})();
