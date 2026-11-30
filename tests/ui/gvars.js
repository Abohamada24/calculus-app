(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
try{await W(1200);varDlg();await W(500);var bs=[].slice.call(document.querySelectorAll('#vdlg button')).filter(function(b){return b.className=='sec'&&b.getAttribute('aria-label')});
out.push([bs.length==39?'ok':'FAIL count '+bs.length]);
var k=bs.filter(function(b){return b.querySelector('.katex')}).length;out.push([k===bs.length-0||k>=bs.length-1?'ok':'FAIL katex '+k+'/'+bs.length]);
// insert via click: x then check mf value
mf.setValue('');var bx=bs.filter(function(b){return b.getAttribute('aria-label')=='x'})[0];bx.click();await W(300);
out.push([/x/.test(mf.value)?'ok':'FAIL insert '+mf.value]);
varDlg();await W(300);var bt=[].slice.call(document.querySelectorAll('#vdlg button')).filter(function(b){return b.getAttribute('aria-label')=='theta'})[0];bt.click();await W(300);
out.push([/theta/.test(mf.value)?'ok':'FAIL theta '+mf.value]);
}catch(e){out.push(['EX',String(e).slice(0,100)])}pre.textContent=JSON.stringify(out);})();
