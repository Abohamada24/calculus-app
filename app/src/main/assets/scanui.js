/* scan-from-image panel + long-press selection bar. Loaded after the main script. */
(function(){
var BANK=null;
function bank(){if(!BANK&&window.SCANBANK&&window.SCAN)BANK=SCAN.loadBank(window.SCANBANK);return BANK}
function el(t,css,txt){var d=document.createElement(t);if(css)d.style.cssText=css;if(txt!=null)d.textContent=txt;return d}
function panel(){var o=document.getElementById('scanbox');if(o){o.classList.remove('hide');return o}
 o=el('div','position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:130;display:flex;align-items:center;justify-content:center;padding:14px');o.id='scanbox';
 o.innerHTML='<div style="background:#1f2430;color:#fff;border-radius:14px;padding:14px;width:100%;max-width:440px;max-height:92vh;overflow:auto;direction:rtl">'
 +'<div style="font-weight:bold;margin-bottom:8px">مسح صورة</div>'
 +'<canvas id="scanimg" style="width:100%;max-height:150px;object-fit:contain;background:#fff;border-radius:8px"></canvas>'
 +'<div style="margin-top:8px;font-size:13px;color:#9db4d4">النص المقروء الخام</div>'
 +'<div id="scanraw" dir="ltr" style="font-family:monospace;font-size:17px;background:#111;border-radius:8px;padding:8px;min-height:24px;user-select:text;word-break:break-all"></div>'
 +'<div style="margin-top:8px;font-size:13px;color:#9db4d4">بعد التصحيح (عدّل لو فيه غلط)</div>'
 +'<input id="scanfix" dir="ltr" style="width:100%;box-sizing:border-box;font-size:18px;background:#111;color:#fff;border:1px solid #4aa3ff;border-radius:8px;padding:8px" autocomplete="off" autocapitalize="off" spellcheck="false">'
 +'<div style="display:flex;gap:8px;margin-top:10px"><button class="sec" id="scanok" style="flex:1">إدخال</button><button class="sec" id="scanretry" style="flex:1">صورة تانية</button><button class="sec" id="scanno" style="flex:1">إلغاء</button></div></div>';
 document.body.appendChild(o);
 document.getElementById('scanno').onclick=function(){o.classList.add('hide')};
 document.getElementById('scanretry').onclick=function(){o.classList.add('hide');scanOpen()};
 document.getElementById('scanok').onclick=function(){var t=document.getElementById('scanfix').value.trim();o.classList.add('hide');if(!t){toast('فاضي');return}pasteIn(t)};
 return o}
function showResult(img){var o=panel();var cv=document.getElementById('scanimg');var W=img.naturalWidth||img.width,H=img.naturalHeight||img.height;var sc=Math.min(1,1600/Math.max(W,H));var w=Math.max(1,Math.round(W*sc)),h=Math.max(1,Math.round(H*sc));cv.width=w;cv.height=h;var g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h);
 var raw='',fix='';try{var b=bank();if(b){var id=g.getImageData(0,0,w,h);var gray=SCAN.toGray(id.data,w,h);raw=SCAN.read(gray,w,h,b);fix=SCAN.fixup(raw)}}catch(e){raw='';fix=''}
 document.getElementById('scanraw').textContent=raw||'—';var f=document.getElementById('scanfix');f.value=fix;window.__scanlast={raw:raw,fix:fix};if(!raw)toast('مفيش نص واضح')}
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
