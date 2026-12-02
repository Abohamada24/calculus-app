/* scan-from-image panel + long-press selection bar. Loaded after the main script. */
(function(){
var TOKEN=0,PQ=0,BANK=null, SOURCE=null, CROP=null, DOWN=null, BANDS=[];
function bank(){if(!BANK&&window.SCANBANK&&window.SCAN)BANK=SCAN.loadBank(window.SCANBANK);return BANK}
function el(t,css,txt){var d=document.createElement(t);if(css)d.style.cssText=css;if(txt!=null)d.textContent=txt;return d}
function panel(){var o=document.getElementById('scanbox');if(o){o.classList.remove('hide');try{pvw('scanfix')}catch(e){}return o}
 o=el('div','position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:130;display:flex;align-items:center;justify-content:center;padding:14px');o.id='scanbox';
 o.innerHTML='<div style="background:#1f2430;color:#fff;border-radius:14px;padding:14px;width:100%;max-width:440px;max-height:92vh;overflow-y:auto;overflow-x:hidden;box-sizing:border-box;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;transform:translateZ(0);isolation:isolate;direction:rtl">'
 +'<div style="font-weight:bold;margin-bottom:8px">مسح صورة</div>'
 +'<canvas id="scanimg" style="display:block;width:100%;max-width:100%;height:40vh;min-height:180px;flex:none;background:#ddd;border-radius:8px;touch-action:none"></canvas>'
 +'<div style="font-size:12px;margin:6px 0;overflow-wrap:anywhere;white-space:normal">اسحب لتحديد المسألة وبإصبعين كبّر وصغّر</div>'
 +'<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;min-width:0;max-width:100%"><button class="sec" id="scango" style="font-weight:bold;background:#0b83ef">ابدأ المسح</button><button class="sec" id="scanai" style="font-weight:bold">🤖 AI</button><button class="sec" id="scanzin" aria-label="zoom in" style="font-size:18px;min-width:44px">+</button><button class="sec" id="scanzout" aria-label="zoom out" style="font-size:18px;min-width:44px">−</button><button class="sec" id="scanall">الصورة كاملة</button></div><div id="scanstat" style="font-size:12px;color:#9db4d4;min-height:16px;margin-top:4px">حدد المنطقة ثم اضغط ابدأ المسح</div>'
 +'<select id="scanlines" dir="ltr" style="max-width:100%;margin:6px"></select>'
 +'<div style="font-size:12px;color:#ffd17d">القراءة تجريبية راجع الرموز قبل الإدخال</div>'
 +'<div style="margin-top:8px;font-size:13px;color:#9db4d4">النص المقروء الخام</div>'
 +'<div id="scanraw" dir="ltr" style="font-family:monospace;font-size:17px;background:#111;border-radius:8px;padding:8px;min-height:24px;user-select:text;word-break:break-all"></div>'
 +'<div style="margin-top:8px;font-size:13px;color:#9db4d4"><span>بعد التصحيح</span> <span style="opacity:.7">عدل لو فيه غلط</span></div>'
 +'<div id="scanpreview" dir="ltr" style="overflow:auto;padding:8px"></div>'
 +'<input id="scanfix" dir="ltr" style="width:100%;box-sizing:border-box;font-size:18px;background:#111;color:#fff;border:1px solid #4aa3ff;border-radius:8px;padding:8px" autocomplete="off" autocapitalize="off" spellcheck="false">'
 +'<div style="display:flex;gap:8px;margin-top:10px"><button class="sec" id="scanok" style="flex:1">إدخال</button><button class="sec" id="scanretry" style="flex:1">صورة تانية</button><button class="sec" id="scanno" style="flex:1">إلغاء</button></div></div>';
 document.body.appendChild(o);[].forEach.call(o.querySelectorAll('button'),function(b){b.style.background='#35445f';b.style.color='#fff';b.style.whiteSpace='normal';b.style.minWidth='0';b.style.flex='1 1 auto';b.style.maxWidth='100%'});['scanzin','scanzout'].forEach(function(i){var b=document.getElementById(i);if(b){b.style.flex='0 0 44px'}});
 document.getElementById('scanai').onclick=function(){if(!SOURCE)return;
  var bx=CROP||[0,0,SOURCE.width,SOURCE.height],ww=bx[2]-bx[0],hh=bx[3]-bx[1];if(ww<4||hh<4)return;
  var sc=Math.min(1,1600/Math.max(ww,hh));var c=document.createElement('canvas');c.width=Math.round(ww*sc);c.height=Math.round(hh*sc);
  var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(SOURCE,bx[0],bx[1],ww,hh,0,0,c.width,c.height);
  var b64=c.toDataURL('image/jpeg',0.9).split(',')[1]||'';
  TOKEN++;busy(false);o.classList.add('hide');
  if(window.AI&&AI.askImage)AI.askImage(b64)};
 document.getElementById('scanno').onclick=function(){TOKEN++;busy(false);o.classList.add('hide')};
 document.getElementById('scanretry').onclick=function(){TOKEN++;busy(false);o.classList.add('hide');scanOpen()};
 document.getElementById('scanok').onclick=function(){var t=document.getElementById('scanfix').value.trim();o.classList.add('hide');if(!t){toast('فاضي');return}if(window.FB&&window.__scanlast&&__scanlast.fix!=null)try{var o0=String(__scanlast.fix).trim();if(o0&&o0!==t)FB.op('fixed','ocr',o0,'',t)}catch(e){}pasteIn(t)};
 try{pvw('scanfix')}catch(e){}
 return o}
var VIEW=null,PTRS={},PINCH=null;
function cvBox(cv){var r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);return{w:Math.max(100,Math.round(r.width*d)),h:Math.max(100,Math.round(r.height*d)),r:r}}
function fitView(){var cv=document.getElementById('scanimg'),b=cvBox(cv);var s=Math.min(b.w/SOURCE.width,b.h/SOURCE.height);VIEW={s:s,fit:s,ox:(b.w-SOURCE.width*s)/2,oy:(b.h-SOURCE.height*s)/2}}
function clampView(b){var v=VIEW,W=SOURCE.width*v.s,H=SOURCE.height*v.s;v.ox=Math.min(b.w*0.85,Math.max(b.w*0.15-W,v.ox));v.oy=Math.min(b.h*0.85,Math.max(b.h*0.15-H,v.oy))}
function zoomAt(cx,cy,f){var cv=document.getElementById('scanimg'),b=cvBox(cv);if(!VIEW)fitView();var v=VIEW,ns=Math.max(v.fit*0.9,Math.min(v.fit*14,v.s*f));var px=(cx-v.ox)/v.s,py=(cy-v.oy)/v.s;v.s=ns;v.ox=cx-px*ns;v.oy=cy-py*ns;clampView(b);paintSoon()}
function paint(){var cv=document.getElementById('scanimg');if(!SOURCE||!cv)return;var b=cvBox(cv);if(cv.width!==b.w||cv.height!==b.h){cv.width=b.w;cv.height=b.h;if(!VIEW)fitView()}if(!VIEW)fitView();clampView(b);var g=cv.getContext('2d'),v=VIEW;g.fillStyle='#dcdcdc';g.fillRect(0,0,cv.width,cv.height);g.imageSmoothingEnabled=true;g.drawImage(SOURCE,v.ox,v.oy,SOURCE.width*v.s,SOURCE.height*v.s);if(CROP){g.strokeStyle='#0b83ef';g.lineWidth=Math.max(2,cv.width/300);g.strokeRect(v.ox+CROP[0]*v.s,v.oy+CROP[1]*v.s,(CROP[2]-CROP[0])*v.s,(CROP[3]-CROP[1])*v.s);g.fillStyle='rgba(11,131,239,.12)';g.fillRect(v.ox+CROP[0]*v.s,v.oy+CROP[1]*v.s,(CROP[2]-CROP[0])*v.s,(CROP[3]-CROP[1])*v.s)}}
function paintSoon(){if(PQ)return;PQ=requestAnimationFrame(function(){PQ=0;paint()})}
function busy(on,msg){var g=document.getElementById('scango'),t=document.getElementById('scanstat');window.__scanbusy=!!on;if(g){g.disabled=!!on;g.style.opacity=on?.5:1}if(t&&msg!=null)t.textContent=msg}
function pickBand(i){if(i==='all'){var rr=BANDS.slice().sort(function(a,b){return (a.y||0)-(b.y||0)});document.getElementById('scanraw').textContent=rr.map(function(r){return r.raw||''}).join('\n');document.getElementById('scanfix').value=rr.map(function(r){return r.text}).join(';');window.__scanlast={raw:rr.map(function(r){return r.raw}).join('\n'),fix:document.getElementById('scanfix').value,bands:BANDS.length,box:CROP};updatePreview();return}var r=BANDS[i];if(!r)return;document.getElementById('scanraw').textContent=r.raw||'…';document.getElementById('scanfix').value=r.text;window.__scanlast={raw:r.raw,fix:r.text,bands:BANDS.length,box:CROP};updatePreview()}
function updatePreview(){var f=document.getElementById('scanfix'),p=document.getElementById('scanpreview');if(!f||!p)return;try{if(window.ptexEl)ptexEl(p,f.value)}catch(e){p.textContent=''}f.oninput=updatePreview}
function attempt(z,bx,b){var ww=bx[2]-bx[0],hh=bx[3]-bx[1];var sc=Math.min(z,1800/ww,1200/hh,Math.sqrt(1800000/(ww*hh)));var c=document.createElement('canvas');c.width=Math.round(ww*sc);c.height=Math.round(hh*sc);var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(SOURCE,bx[0],bx[1],ww,hh,0,0,c.width,c.height);var gray=SCAN.toGray(g.getImageData(0,0,c.width,c.height).data,c.width,c.height);var rs=SCAN2D.readImage(gray,c.width,c.height,b);if(rs.length===1&&!/root\(|sqrt\(|\(\(/.test(rs[0].text)){var flat=SCAN.fixup(SCAN.read(gray,c.width,c.height,b));var pow=rs[0].text.match(/\^\(([^()]*)\)/g)||[];if(!pow.length||pow.some(function(t){return /[=*,.]/.test(t)||/\^\([-+]\)/.test(t)})){rs[0].text=flat;rs[0].raw=SCAN.read(gray,c.width,c.height,b)}}return rs}
function finish(best){BANDS=best;var sel=document.getElementById('scanlines');sel.textContent='';var chosen=0;best.forEach(function(r,i){var op=document.createElement('option');op.value=i;op.textContent=String(i+1);sel.appendChild(op);if(r.n>(best[chosen]||{n:0}).n)chosen=i});var sys=best.length>1&&best.every(function(r){return /=/.test(r.text)});if(sys){var oa=document.createElement('option');oa.value='all';oa.textContent='1-'+best.length;sel.insertBefore(oa,sel.firstChild);chosen='all'}
 sel.style.display=best.length>1?'inline-block':'none';sel.value=chosen;sel.onchange=function(){pickBand(sel.value==='all'?'all':+sel.value)};
 if(best.length){if(window.FB)try{FB.op('ok','ocr',best.map(function(r){return r.text}).join(';'))}catch(e){}pickBand(chosen)}else{document.getElementById('scanraw').textContent='…';document.getElementById('scanfix').value='';window.__scanlast={raw:'',fix:''};if(window.FB)try{FB.op('fail','ocr','','no-text')}catch(e){}toast('مفيش نص واضح')}}
/* Explicit scan only. Each scale runs in its own timer slice so the page repaints between slices; a newer scan or a closed panel cancels the rest. */
function recognize(){if(!SOURCE)return;var b=bank();if(!b)return;var bx=CROP||[0,0,SOURCE.width,SOURCE.height],ww=bx[2]-bx[0],hh=bx[3]-bx[1];if(ww<4||hh<4)return;
 var my=++TOKEN,zs=[[1,0],[1,0.35],[1.5,0],[1.5,0.35],[2,0],[2,0.35]],i=0,attempts=[];busy(true,'جاري القراءة');if(window.I18N&&I18N.walk)I18N.walk(document.getElementById('scanstat'));
 function step(){if(my!==TOKEN)return;if(i>=zs.length){var best=[],score=-Infinity;attempts.forEach(function(rs){var n=0,v=0;rs.forEach(function(r){if(r.n>n){n=r.n;v=r.conf}});var sc=n?Math.log(1+n)-v*5:-Infinity;if(sc>score){score=sc;best=rs}});busy(false,'');finish(best);return}
  try{SCAN.setAlpha(zs[i][1]);attempts.push(attempt(zs[i][0],bx,b))}catch(e){attempts.push([])}SCAN.setAlpha(0);i++;var t=document.getElementById('scanstat');if(t){t.textContent='جاري القراءة '+i+'/'+zs.length;if(window.I18N&&I18N.walk)I18N.walk(t)}setTimeout(step,16)}
 setTimeout(step,30)}
function showResult(img){panel();var W=img.naturalWidth||img.width,H=img.naturalHeight||img.height,sc=Math.min(1,1600/Math.max(W,H));SOURCE=document.createElement('canvas');SOURCE.width=Math.max(1,Math.round(W*sc));SOURCE.height=Math.max(1,Math.round(H*sc));var g=SOURCE.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,SOURCE.width,SOURCE.height);g.drawImage(img,0,0,SOURCE.width,SOURCE.height);CROP=null;VIEW=null;TOKEN++;busy(false,'حدد المنطقة ثم اضغط ابدأ المسح');setTimeout(paint,0);paint();
 var cv=document.getElementById('scanimg');VIEW=null;PTRS={};PINCH=null;
 function cc(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]}
 function pt(e){if(!VIEW)fitView();var c=cc(e);return[Math.max(0,Math.min(SOURCE.width,(c[0]-VIEW.ox)/VIEW.s)),Math.max(0,Math.min(SOURCE.height,(c[1]-VIEW.oy)/VIEW.s))]}
 function two(){var k=Object.keys(PTRS);if(k.length<2)return null;var a=PTRS[k[0]],b=PTRS[k[1]];return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
 cv.onpointerdown=function(e){TOKEN++;busy(false);PTRS[e.pointerId]={x:e.clientX,y:e.clientY};try{cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)}catch(_e){}e.preventDefault();if(Object.keys(PTRS).length>=2){DOWN=null;PINCH=two()}else DOWN=pt(e)};
 cv.onpointermove=function(e){if(!PTRS[e.pointerId])return;PTRS[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(PTRS).length>=2){var n=two();if(PINCH&&n){var r=cv.getBoundingClientRect(),k=cv.width/r.width,b=cvBox(cv);if(!VIEW)fitView();var v=VIEW,ocx=(PINCH.x-r.left)*k,ocy=(PINCH.y-r.top)*k,ncx=(n.x-r.left)*k,ncy=(n.y-r.top)*k;var ns=Math.max(v.fit*0.9,Math.min(v.fit*14,v.s*n.d/PINCH.d));var px=(ocx-v.ox)/v.s,py=(ocy-v.oy)/v.s;v.s=ns;v.ox=ncx-px*ns;v.oy=ncy-py*ns;clampView(b);paintSoon()}PINCH=n;return}
  if(!DOWN)return;var p=pt(e);CROP=[Math.min(DOWN[0],p[0]),Math.min(DOWN[1],p[1]),Math.max(DOWN[0],p[0]),Math.max(DOWN[1],p[1])];paintSoon()};
 function up(e){var had=Object.keys(PTRS).length;delete PTRS[e.pointerId];if(had>=2){PINCH=null;DOWN=null;paint();return}if(!DOWN)return;DOWN=null;if(CROP&&(CROP[2]-CROP[0])*VIEW.s>10&&(CROP[3]-CROP[1])*VIEW.s>10){paint()}else{CROP=null;paint()}}
 cv.onpointerup=up;cv.onpointercancel=function(e){delete PTRS[e.pointerId];DOWN=null;PINCH=null};
 cv.onwheel=function(e){e.preventDefault();var c=cc(e);zoomAt(c[0],c[1],e.deltaY<0?1.2:1/1.2)};
 document.getElementById('scanzin').onclick=function(){zoomAt(cv.width/2,cv.height/2,1.5)};document.getElementById('scanzout').onclick=function(){zoomAt(cv.width/2,cv.height/2,1/1.5)};
 document.getElementById('scanall').onclick=function(){CROP=null;VIEW=null;TOKEN++;busy(false);paint()};document.getElementById('scango').onclick=function(){recognize()};
 if(window.I18N&&I18N.walk)I18N.walk(document.getElementById('scanbox'));
}
function loadSrc(src){var im=new Image();im.onload=function(){showResult(im)};im.onerror=function(){if(window.FB)try{FB.op('fail','ocr','','img-load')}catch(e){}toast('الصورة مش مقروءة')};im.src=src}
window.__native_image=function(b64){loadSrc('data:image/jpeg;base64,'+b64)};
window.scanFromSrc=loadSrc;window.__scanview=function(){return VIEW?{s:VIEW.s,fit:VIEW.fit,ox:VIEW.ox,oy:VIEW.oy}:null};window.__scancrop=function(){return CROP};
window.scanOpen=function(){if(window.Native&&Native.pickImage){try{Native.pickImage();return}catch(e){}}
 var i=document.getElementById('scanfile');if(!i){i=document.createElement('input');i.type='file';i.accept='image/*';i.id='scanfile';i.style.display='none';i.onchange=function(){var f=i.files&&i.files[0];if(f){var u=URL.createObjectURL(f);loadSrc(u)}i.value=''};document.body.appendChild(i)}i.click()};
/* ---------- long-press selection ---------- */
var mq=document.getElementById('mq');if(!mq)return;
var tmr=null,sx=0,sy=0,act=false,r0=0,r1=0,bar=null;
function offAt(x,y){try{var n=mq.lastOffset,best=null,bd=1e9;for(var i=0;i<=n;i++){var e=mq.getElementInfo(i),b=e&&e.bounds;if(!b||b.right<=b.left)continue;if(y<b.top-12||y>b.bottom+12)continue;var d=x<b.left?b.left-x:(x>b.right?x-b.right:0);if(d<bd||(d===bd&&d===0&&e.depth>=(best&&best.dp||0))){bd=d;best={i:i,dp:e.depth}}}
 if(best&&bd<40)return best.i}catch(e){}
 try{return mq.getOffsetFromPoint(x,y)}catch(e){return null}}
function setSel(a,b){try{mq.selection={ranges:[[Math.min(a,b),Math.max(a,b)]],direction:'forward'}}catch(e){}}
function hasSel(){try{var r=mq.selection&&mq.selection.ranges&&mq.selection.ranges[0];return !!(r&&r[0]!=r[1])}catch(e){return false}}
function mkbar(){if(bar)return bar;bar=el('div','position:fixed;left:50%;transform:translateX(-50%);top:70px;z-index:60;display:none;gap:6px;background:#1f2430;border:1px solid #4aa3ff;border-radius:12px;padding:6px 8px;direction:rtl;box-shadow:0 4px 14px #0008');bar.id='selbar';
 [['نسخ',function(){doCopy('t')}],['نسخ LaTeX',function(){doCopy('l')}],['قص',function(){doCut();hideBar()}],['لصق',function(){doPaste()}],['الكل',function(){doSel();showBar()}],['✕',function(){hideBar();try{mq.executeCommand('moveToMathfieldEnd')}catch(e){}}]].forEach(function(b){var x=el('button','background:#2b3345;color:#fff;border:0;border-radius:8px;padding:6px 9px;font-size:14px',b[0]);x.onpointerdown=function(e){e.preventDefault()};x.onclick=function(e){e.stopPropagation();b[1]()};bar.appendChild(x)});document.body.appendChild(bar);return bar}
function showBar(){var b=mkbar();b.style.display='flex';try{var r=mq.getBoundingClientRect();b.style.top=Math.max(4,r.top-46)+'px'}catch(e){}if(window.I18N&&I18N.walk)try{I18N.walk(b)}catch(e){}}
function hideBar(){if(bar)bar.style.display='none'}
window.selBarShow=showBar;window.selBarHide=hideBar;
function start(){if(window.TXT)return;var o=offAt(sx,sy);if(o==null)return;try{mq.focus();mq.position=o;mq.executeCommand('selectGroup')}catch(e){}
 var r=mq.selection&&mq.selection.ranges&&mq.selection.ranges[0];if(!r||r[0]==r[1]){var a=Math.max(0,o-1);setSel(a,o+0);r=mq.selection&&mq.selection.ranges&&mq.selection.ranges[0]}
 if(!r)return;r0=Math.min(r[0],r[1]);r1=Math.max(r[0],r[1]);act=true;try{if(navigator.vibrate)navigator.vibrate(15)}catch(e){}if(hasSel())showBar()}
mq.addEventListener('pointerdown',function(e){if(window.TXT)return;sx=e.clientX;sy=e.clientY;act=false;clearTimeout(tmr);tmr=setTimeout(start,450)},true);
mq.addEventListener('pointermove',function(e){if(act){e.stopPropagation();e.preventDefault();var o=offAt(e.clientX,e.clientY);if(o!=null)setSel(Math.min(r0,o),Math.max(r1,o));return}if(Math.hypot(e.clientX-sx,e.clientY-sy)>10)clearTimeout(tmr)},true);
function up(e){clearTimeout(tmr);if(act){act=false;if(e&&e.stopPropagation)e.stopPropagation();if(hasSel())showBar()}}
mq.addEventListener('pointerup',up,true);mq.addEventListener('pointercancel',up,true);
mq.addEventListener('contextmenu',function(e){e.preventDefault()});
mq.addEventListener('selection-change',function(){if(!hasSel()&&!act)hideBar()});
mq.addEventListener('input',function(){if(!hasSel())hideBar()});
window.__lpTest={start:function(x,y){sx=x;sy=y;start()},hasSel:hasSel,offAt:offAt,bar:function(){return bar&&bar.style.display}};
})();
