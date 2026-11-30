var out=[];
(async function(){
 var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 await W(1200);showTab('calc');document.body.style.zoom=2;
 var cs=['integral 1/(1+tan(x)^6) from 0 to pi/2 dx','(dx/dt)=2x-y,(dy/dt)=x','solve x^4-10x^3+35x^2-50x+24=0','int (x^2+3x+1)^3*sin(x)*exp(x) dx'];
 for(var c of cs){mf.setValue('');TXT=false;setTxt&&setTxt(true);q.value=c;OP='';solve();await W(9000);var sb=$('stepbtn');if(sb)sb.click();await W(1500);
  var tl=document.querySelectorAll('.tl .mm,.tl .tx,.tl .rn,.rblock');var bad=0,n=0,maxw=0;tl.forEach(function(el){if(!el.offsetParent)return;n++;if(el.scrollWidth>el.clientWidth+2){bad++;out.push([el.className,el.scrollWidth,el.clientWidth,el.style.fontSize,el.innerText.slice(0,50)])}});
  out.push([c,n,bad,window.innerWidth,document.documentElement.scrollWidth])}
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);
})();
