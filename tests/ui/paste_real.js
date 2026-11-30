var out=[];function W(ms){return new Promise(function(r){setTimeout(r,ms)})}
var A='integral((x^7+3x^5+2x^4+5x^2+7)/((x^2+1)^3\\*(x^2+4)\\*(x-1)^2), x)';
var B='\\int \\frac{x^7+3x^5+2x^4+5x^2+7}{(x^2+1)^3(x^2+4)(x-1)^2}\\,dx';
var C=B.replace(/\\/g,'\\\\');
var D='\\\\int \\\\frac{x^7+3x^5+2x^4+5x^2+7}{(x^2+1)^3(x^2+4)(x-1)^2}\\\\,dx';
var cases=[['md-escaped-integral()',A],['latex',B],['latex-doubled',C],['latex-doubled2',D],['escaped-underscore','x\\_1+y\\*2'],['escaped-parens','\\(x+1\\)\\*2']];
(async function(){
 for(var c of cases){mf.setValue('');var cnt=0;var tg=document.title;pasteIn(c[1]);await W(900);var e=E();var rr=null;
  if(/integral/.test(e)&&c[0]!='escaped-underscore'){try{solve()}catch(x){}await W(6000);rr=($('ansbox').innerText||'').replace(/\s+/g,' ').slice(0,160)}
  out.push([c[0],e,TXT?'TXT':'',rr])}
 var p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(out);document.body.appendChild(p);
})();
