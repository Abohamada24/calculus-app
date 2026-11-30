(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
await W(1500);
for(var lang of ['ar','en']){
S.lang=lang;applySet();await W(300);
var cases=['\\int x\\cos x\\,dx','\\int_{0}^{1}x e^{x}\\,dx','\\int 2x\\cos(x^2)\\,dx'];
for(var c of cases){
 mf.setValue(c);OP='';solve();await W(5000);
 var hs=[].slice.call(document.querySelectorAll('#out_calc button.how'));
 var shown0=[].filter.call(document.querySelectorAll('#out_calc .hw'),function(e){return e.style.display!='none'}).length;
 if(hs.length)hs[0].click();
 var hw=document.querySelectorAll('#out_calc .hw');
 var vis=[].filter.call(hw,function(e){return e.style.display=='block'}).length;
 var txt=hw.length?hw[0].innerText.replace(/\s+/g,' ').slice(0,100):'';
 var kx=hw.length&&hw[0].querySelectorAll('.katex').length;
 out.push([lang,c,'buttons',hs.length,'hiddenByDefault',shown0==0,'opened',vis,'katex',kx,txt,hs[0]&&hs[0].textContent]);
}}
pre.textContent=JSON.stringify(out)})();
