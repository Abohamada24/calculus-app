(async function(){var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
try{var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};await W(1500);var WS=async function(){await W(60);for(var q=0;q<600&&window.__scanbusy;q++)await W(50)};
function img(txt,font,px){var c=document.createElement('canvas');c.width=px*txt.length*0.8+80;c.height=px*2;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';g.font=px+'px '+font;g.textBaseline='middle';g.fillText(txt,40,c.height/2);return c.toDataURL('image/png')}
var cases=['3x+2=11','12*45-7','(x+1)*(x-2)','100-37*2','x/2+3x/4','7.5*2.4','56-12=44','2.5+3.5=6','sin(x)+cos(x)','9/3=3'];
var fonts=['sans-serif','serif','DejaVu Sans','Liberation Serif'];var ok=0,tot=0,bad=[];
for(var f=0;f<fonts.length;f++)for(var i=0;i<cases.length;i++){scanFromSrc(img(cases[i],fonts[f],44));await W(120);$('scango').click();await WS();var r=window.__scanlast;tot++;if(r&&r.fix===cases[i])ok++;else if(bad.length<5)bad.push([fonts[f],cases[i],r&&r.fix])}
out.push([ok>=tot*0.9?'ok scan '+ok+'/'+tot:'FAIL scan '+ok+'/'+tot,bad]);
out.push([/dimension|بعد/.test(document.getElementById('scanbox').innerText)?'FAIL label leak':'ok label']);
out.push([/النص المقروء الخام|Raw recognized text/.test(document.getElementById('scanbox').innerText)?'ok raw shown':'FAIL raw label']);
document.getElementById('scanno').click();
}catch(e){out.push(['EX',String(e).slice(0,200)])}pre.textContent=JSON.stringify(out);})();
