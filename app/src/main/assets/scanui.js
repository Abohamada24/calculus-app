/* scan-from-image panel + long-press selection bar. Loaded after the main script. */
(function(){
var TOKEN=0,PQ=0,BANK=null, SOURCE=null, CROP=null, DOWN=null, BANDS=[];
function bank(){if(!BANK&&window.SCANBANK&&window.SCAN)BANK=SCAN.loadBank(window.SCANBANK);return BANK}
function el(t,css,txt){var d=document.createElement(t);if(css)d.style.cssText=css;if(txt!=null)d.textContent=txt;return d}
function panel(){var o=document.getElementById('scanbox');if(o){o.classList.remove('hide');return o}
 o=el('div','position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:130;display:flex;align-items:center;justify-content:center;padding:14px');o.id='scanbox';
 o.innerHTML='<div style="background:#1f2430;color:#fff;border-radius:14px;padding:14px;width:100%;max-width:440px;max-height:92vh;overflow:auto;direction:rtl">'
 +'<div style="font-weight:bold;margin-bottom:8px">مسح صورة</div>'
 +'<canvas id="scanimg" style="width:100%;max-height:260px;object-fit:contain;background:#fff;border-radius:8px;touch-action:none"></canvas>'
 +'<div style="font-size:12px;margin:6px 0">اسحب لتحديد المسألة</div>'
 +'<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="sec" id="scango" style="font-weight:bold;background:#0b83ef">ابدأ المسح</button><button class="sec" id="scanall">الصورة كاملة</button></div><div id="scanstat" style="font-size:12px;color:#9db4d4;min-height:16px;margin-top:4px">حدد المنطقة ثم اضغط ابدأ المسح</div>'
 +'<select id="scanlines" dir="ltr" style="max-width:100%;margin:6px"></select>'
 +'<div style="font-size:12px;color:#ffd17d">القراءة تجريبية راجع الرموز قبل الإدخال</div>'
 +'<div style="margin-top:8px;font-size:13px;color:#9db4d4">النص المقروء الخام</div>'
 +'<div id="scanraw" dir="ltr" style="font-family:monospace;font-size:17px;background:#111;border-radius:8px;padding:8px;min-height:24px;user-select:text;word-break:break-all"></div>'
 +'<div style="margin-top:8px;font-size:13px;color:#9db4d4"><span>بعد التصحيح</span> <span style="opacity:.7">عدل لو فيه غلط</span></div>'
 +'<div id="scanpreview" dir="ltr" style="overflow:auto;padding:8px"></div>'
 +'<input id="scanfix" dir="ltr" style="width:100%;box-sizing:border-box;font-size:18px;background:#111;color:#fff;border:1px solid #4aa3ff;border-radius:8px;padding:8px" autocomplete="off" autocapitalize="off" spellcheck="false">'
 +'<div style="display:flex;gap:8px;margin-top:10px"><button class="sec" id="scanok" style="flex:1">إدخال</button><button class="sec" id="scanretry" style="flex:1">صورة تانية</button><button class="sec" id="scanno" style="flex:1">إلغاء</button></div></div>';
 document.body.appendChild(o);[].forEach.call(o.querySelectorAll('button'),function(b){b.style.background='#35445f';b.style.color='#fff'});
 document.getElementById('scanno').onclick=function(){TOKEN++;busy(false);o.classList.add('hide')};
 document.getElementById('scanretry').onclick=function(){TOKEN++;busy(false);o.classList.add('hide');scanOpen()};
 document.getElementById('scanok').onclick=function(){var t=document.getElementById('scanfix').value.trim();o.classList.add('hide');if(!t){toast('فاضي');return}pasteIn(t)};
 return o}
function paint(){var cv=document.getElementById('scanimg'),g=cv.getContext('2d');if(!SOURCE)return;cv.width=SOURCE.width;cv.height=SOURCE.height;g.drawImage(SOURCE,0,0);if(CROP){g.strokeStyle='#0b83ef';g.lineWidth=Math.max(2,cv.width/300);g.strokeRect(CROP[0],CROP[1],CROP[2]-CROP[0],CROP[3]-CROP[1])}}
function paintSoon(){if(PQ)return;PQ=requestAnimationFrame(function(){PQ=0;paint()})}
function busy(on,msg){var g=document.getElementById('scango'),t=document.getElementById('scanstat');window.__scanbusy=!!on;if(g){g.disabled=!!on;g.style.opacity=on?.5:1}if(t&&msg!=null)t.textContent=msg}
function pickBand(i){var r=BANDS[i];if(!r)return;document.getElementById('scanraw').textContent=r.raw||'…';document.getElementById('scanfix').value=r.text;window.__scanlast={raw:r.raw,fix:r.text,bands:BANDS.length,box:CROP};updatePreview()}
function updatePreview(){var f=document.getElementById('scanfix'),p=document.getElementById('scanpreview');if(!f||!p)return;try{if(window.ptexEl)ptexEl(p,f.value)}catch(e){p.textContent=''}f.oninput=updatePreview}
function attempt(z,bx,b){var ww=bx[2]-bx[0],hh=bx[3]-bx[1];var sc=Math.min(z,1800/ww,1200/hh,Math.sqrt(1800000/(ww*hh)));var c=document.createElement('canvas');c.width=Math.round(ww*sc);c.height=Math.round(hh*sc);var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(SOURCE,bx[0],bx[1],ww,hh,0,0,c.width,c.height);var gray=SCAN.toGray(g.getImageData(0,0,c.width,c.height).data,c.width,c.height);var rs=SCAN2D.readImage(gray,c.width,c.height,b);if(rs.length===1&&!/root\(|sqrt\(|\(\(/.test(rs[0].text)){var flat=SCAN.fixup(SCAN.read(gray,c.width,c.height,b));var pow=rs[0].text.match(/\^\(([^()]*)\)/g)||[];if(!pow.length||pow.some(function(t){return /[=*,.]/.test(t)||/\^\([-+]\)/.test(t)})){rs[0].text=flat;rs[0].raw=SCAN.read(gray,c.width,c.height,b)}}return rs}
function finish(best){BANDS=best;var sel=document.getElementById('scanlines');sel.textContent='';var chosen=0;best.forEach(function(r,i){var op=document.createElement('option');op.value=i;op.textContent=String(i+1);sel.appendChild(op);if(r.n>(best[chosen]||{n:0}).n)chosen=i});sel.style.display=best.length>1?'inline-block':'none';sel.value=chosen;sel.onchange=function(){pickBand(+sel.value)};
 if(best.length)pickBand(chosen);else{document.getElementById('scanraw').textContent='…';document.getElementById('scanfix').value='';window.__scanlast={raw:'',fix:''};toast('مفيش نص واضح')}}
/* Explicit scan only. Each scale runs in its own timer slice so the page repaints between slices; a newer scan or a closed panel cancels the rest. */
function recognize(){if(!SOURCE)return;var b=bank();if(!b)return;var bx=CROP||[0,0,SOURCE.width,SOURCE.height],ww=bx[2]-bx[0],hh=bx[3]-bx[1];if(ww<4||hh<4)return;
 var my=++TOKEN,zs=[[1,0],[1,0.35],[1.5,0],[1.5,0.35],[2,0],[2,0.35]],i=0,attempts=[];busy(true,'جاري القراءة');if(window.I18N&&I18N.walk)I18N.walk(document.getElementById('scanstat'));
 function step(){if(my!==TOKEN)return;if(i>=zs.length){var best=[],score=-Infinity;attempts.forEach(function(rs){var n=0,v=0;rs.forEach(function(r){if(r.n>n){n=r.n;v=r.conf}});var sc=n?Math.log(1+n)-v*5:-Infinity;if(sc>score){score=sc;best=rs}});busy(false,'');finish(best);return}
  try{SCAN.setAlpha(zs[i][1]);attempts.push(attempt(zs[i][0],bx,b))}catch(e){attempts.push([])}SCAN.setAlpha(0);i++;var t=document.getElementById('scanstat');if(t){t.textContent='جاري القراءة '+i+'/'+zs.length;if(window.I18N&&I18N.walk)I18N.walk(t)}setTimeout(step,16)}
 setTimeout(step,30)}
function showResult(img){panel();var W=img.naturalWidth||img.width,H=img.naturalHeight||img.height,sc=Math.min(1,1600/Math.max(W,H));SOURCE=document.createElement('canvas');SOURCE.width=Math.max(1,Math.round(W*sc));SOURCE.height=Math.max(1,Math.round(H*sc));var g=SOURCE.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,SOURCE.width,SOURCE.height);g.drawImage(img,0,0,SOURCE.width,SOURCE.height);CROP=null;TOKEN++;busy(false,'حدد المنطقة ثم اضغط ابدأ المسح');paint();
 var cv=document.getElementById('scanimg');function pt(e){var r=cv.getBoundingClientRect();return[Math.max(0,Math.min(cv.width,(e.clientX-r.left)*cv.width/r.width)),Math.max(0,Math.min(cv.height,(e.clientY-r.top)*cv.height/r.height))]}
 cv.onpointerdown=function(e){TOKEN++;busy(false);DOWN=pt(e);cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);e.preventDefault()};cv.onpointermove=function(e){if(!DOWN)return;var p=pt(e);CROP=[Math.min(DOWN[0],p[0]),Math.min(DOWN[1],p[1]),Math.max(DOWN[0],p[0]),Math.max(DOWN[1],p[1])];paintSoon()};cv.onpointerup=function(){if(!DOWN)return;DOWN=null;if(CROP&&CROP[2]-CROP[0]>8&&CROP[3]-CROP[1]>8){paint()}else{CROP=null;paint()}};cv.onpointercancel=function(){DOWN=null};document.getElementById('scanall').onclick=function(){CROP=null;TOKEN++;busy(false);paint()};document.getElementById('scango').onclick=function(){recognize()};
 if(window.I18N&&I18N.walk)I18N.walk(document.getElementById('scanbox'));
}
function loadSrc(src){var im=new Image();im.onload=function(){showResult(im)};im.onerror=function(){toast('الصورة مش مقروءة')};im.src=src}
window.__native_image=function(b64){loadSrc('data:image/jpeg;base64,'+b64)};
window.scanFromSrc=loadSrc;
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
