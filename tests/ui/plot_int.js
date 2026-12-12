// UI suite: interactive 2D plot (zoom buttons, wheel zoom, drag pan, pinch, trace, critical points)
var out=[];
function W(ms){return new Promise(function(r){setTimeout(r,ms)})}
function cvs(){return document.querySelectorAll('#out_plot canvas')}
function btns(){return [].slice.call(document.querySelectorAll('#out_plot button')).map(function(b){return b.textContent})}
(async function(){
 try{
  await W(700);
  showTab('plot');
  document.getElementById('pf').value='sin(x)';
  document.getElementById('plo').value='-6';
  document.getElementById('phi').value='6';
  doPlot();
  await W(2000);
  var cs=cvs(); out.push(['canvas', cs.length>0]);
  var cv=cs[0]; if(!cv) throw 'no canvas';
  out.push(['buttons', btns().join('|')]);
  var z0=cv.Z||1;
  var bz=[].slice.call(document.querySelectorAll('#out_plot button')).filter(function(b){return /تكبير|Zoom in/i.test(b.textContent)})[0];
  bz.click(); await W(300);
  out.push(['zoom-btn', (cv.Z||1)>z0]);
  // wheel zoom
  var zw=cv.Z||1;
  cv.dispatchEvent(new WheelEvent('wheel',{deltaY:-100,bubbles:true,cancelable:true}));
  await W(300);
  out.push(['zoom-wheel', (cv.Z||1)>zw]);
  // drag pan
  var px0=cv.PX;
  cv.dispatchEvent(new PointerEvent('pointerdown',{pointerId:1,clientX:300,clientY:200,bubbles:true}));
  cv.dispatchEvent(new PointerEvent('pointermove',{pointerId:1,clientX:380,clientY:200,bubbles:true}));
  cv.dispatchEvent(new PointerEvent('pointerup',{pointerId:1,clientX:380,clientY:200,bubbles:true}));
  await W(300);
  out.push(['pan', cv.PX!==px0]);
  // trace toggle + pointerdown sets TRX
  var bt=[].slice.call(document.querySelectorAll('#out_plot button')).filter(function(b){return /تتبع|Trace/i.test(b.textContent)})[0];
  bt.click(); await W(200);
  out.push(['trace-on', !!cv.TRON]);
  var rc=cv.getBoundingClientRect();
  cv.dispatchEvent(new PointerEvent('pointerdown',{pointerId:2,clientX:rc.left+rc.width/2,clientY:rc.top+rc.height/2,bubbles:true}));
  await W(300);
  out.push(['trace-x', cv.TRX!=null && isFinite(cv.TRX)]);
  // critical points toggle
  var bc=[].slice.call(document.querySelectorAll('#out_plot button')).filter(function(b){return /نقاط|Critical/i.test(b.textContent)})[0];
  bc.click(); await W(200);
  out.push(['ext-on', !!cv.EXT]);
  // reset
  var br=[].slice.call(document.querySelectorAll('#out_plot button')).filter(function(b){return /أصلي|Original/i.test(b.textContent)})[0];
  br.click(); await W(200);
  out.push(['reset', (cv.Z||1)===1]);
 }catch(e){out.push(['FATAL',String(e)])}
 var p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(out);document.body.appendChild(p);
})();
