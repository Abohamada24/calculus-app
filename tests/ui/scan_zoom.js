(async function(){var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
try{var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};await W(1500);var WS=async function(){await W(60);for(var q=0;q<600&&window.__scanbusy;q++)await W(50)};
// big photo-like image: two problems far apart, lots of white
var c=document.createElement('canvas');c.width=2400;c.height=1600;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,2400,1600);g.fillStyle='#000';g.font='90px serif';g.textBaseline='middle';g.fillText('3x+2=11',200,300);g.fillText('12*45-7',1500,1200);
scanFromSrc(c.toDataURL('image/png'));await W(500);
var cv=document.getElementById('scanimg'),r=cv.getBoundingClientRect();
function pe(type,id,x,y){cv.dispatchEvent(new PointerEvent(type,{pointerId:id,clientX:x,clientY:y,bubbles:true,cancelable:true,pointerType:'touch'}))}
var v0=window.__scanview();out.push([v0&&v0.s>0?'ok fit view':'FAIL fit',v0&&Math.round(v0.s*1000)/1000]);
// pinch out around left text region
var cx=r.left+r.width*0.15,cy=r.top+r.height*0.25;
pe('pointerdown',1,cx-20,cy);pe('pointerdown',2,cx+20,cy);
for(var k=1;k<=10;k++){pe('pointermove',1,cx-20-k*12,cy);pe('pointermove',2,cx+20+k*12,cy);await W(20)}
pe('pointerup',1,cx-140,cy);pe('pointerup',2,cx+140,cy);await W(100);
var v1=window.__scanview();out.push([v1.s>v0.s*3?'ok pinch zoom x'+(v1.s/v0.s).toFixed(1):'FAIL pinch '+(v1.s/v0.s).toFixed(2)]);
out.push([window.__scancrop()===null?'ok pinch no crop':'FAIL pinch made crop']);
// zoom out back with buttons
for(var i=0;i<6;i++){$('scanzout').click();await W(40)}await W(80);var v2=window.__scanview();out.push([v2.s<=v1.s/3?'ok zoom out buttons':'FAIL zoomout '+v2.s]);
// zoom in via wheel then pan with two-finger drag
$('scanall').click();await W(80);var v3=window.__scanview();out.push([Math.abs(v3.s-v0.s)<1e-6?'ok reset view':'FAIL reset']);
cv.dispatchEvent(new WheelEvent('wheel',{deltaY:-100,clientX:cx,clientY:cy,bubbles:true,cancelable:true}));await W(80);var v4=window.__scanview();out.push([v4.s>v3.s*1.1?'ok wheel zoom':'FAIL wheel']);
for(var i=0;i<4;i++){$('scanzin').click();await W(40)}
// pan: two fingers same direction
var v5=window.__scanview();pe('pointerdown',1,cx,cy);pe('pointerdown',2,cx+200,cy);for(var k=1;k<=8;k++){pe('pointermove',1,cx+k*4,cy+k*2);pe('pointermove',2,cx+200+k*4,cy+k*2);await W(20)}pe('pointerup',1,cx+32,cy+16);pe('pointerup',2,cx+232,cy+16);await W(80);var v6=window.__scanview();out.push([v6.ox>v5.ox+20&&Math.abs(v6.s-v5.s)<v5.s*0.03?'ok two-finger pan':'FAIL pan '+JSON.stringify([v5,v6])]);
// select the left problem after zoom to fit, then scan
$('scanall').click();await W(80);var v7=window.__scanview();r=cv.getBoundingClientRect();
var k7=cv.width/r.width,x0=r.left+(110*v7.s+v7.ox)/k7,y0=r.top+(150*v7.s+v7.oy)/k7,x1=r.left+(520*v7.s+v7.ox)/k7,y1=r.top+(250*v7.s+v7.oy)/k7;
pe('pointerdown',5,x0,y0);pe('pointermove',5,(x0+x1)/2,(y0+y1)/2);pe('pointermove',5,x1,y1);pe('pointerup',5,x1,y1);await W(100);
var cr=window.__scancrop();out.push([cr&&Math.abs(cr[0]-110)<15&&Math.abs(cr[1]-150)<15&&Math.abs(cr[2]-520)<15&&Math.abs(cr[3]-250)<15?'ok crop in source coords '+JSON.stringify(cr.map(Math.round)):'FAIL crop '+JSON.stringify(cr)]);
$('scango').click();await WS();var lr=window.__scanlast;out.push([lr&&lr.fix==='3x+2=11'?'ok scan of cropped region':'FAIL scan '+JSON.stringify(lr)]);
document.getElementById('scanno').click();
}catch(e){out.push(['EX',String(e).slice(0,300)])}pre.textContent=JSON.stringify(out);})();
