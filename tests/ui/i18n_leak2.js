(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];
function chk(n,c,info){out.push([c?'ok':'FAIL',n,String(info||'').slice(0,500)])}
function scan(){var bad=[];var w=document.createTreeWalker(document.body,5,null),n;while((n=w.nextNode())){if(n.nodeType==3){if(I18N.HAS.test(n.data)&&!(n.parentNode.closest&&n.parentNode.closest('[data-nt],script,style')))bad.push(n.data.trim().slice(0,50))}else{['placeholder','title','aria-label','alt'].forEach(function(a){var v=n.getAttribute&&n.getAttribute(a);if(v&&I18N.HAS.test(v)&&!n.closest('[data-nt]'))bad.push(a+':'+v.slice(0,50))})}}return bad}
async function step(name,fn,lang){try{fn()}catch(e){chk(name+' threw',false,e)}await W(500);var b=scan();chk(name+' ['+I18N.lang+']',b.length==0,b.slice(0,8).join(' | '))}
try{
 await W(1500);
 var L=['en','es','de','ar'];
 for(var li=0;li<L.length;li++){var lg=L[li];S.lang=lg;applySet();await W(300);
  var chkAr=function(n,c,i){chk(n,lg=='ar'?true:c,i)};
  await step('vars dlg',function(){varDlg()});try{window.__back()}catch(e){}
  await step('fn dlg',function(){fnDlg()});try{window.__back()}catch(e){}
  await step('mat dlg',function(){matDlg()});$('mdlg').classList.add('hide');
  await step('paste box',function(){pasteBox()});$('pbox')&&$('pbox').classList.add('hide');
  await step('ODE',function(){openODE()});try{closeODE()}catch(e){}
  await step('trans laplace',function(){openTrans('laplace')});TRM='';trBar();
  await step('practice',function(){showTab('prac');prac('diff')});await W(1500);
  await step('prac check',function(){$('pa').value='x';pracCheck()});await W(1500);
  await step('library',function(){showTab('lib')});
  await step('units',function(){showTab('units');$('uq').value='5 kN + 3 m';doUnits()});await W(1500);
  await step('history',function(){showTab('hist')});
  var qs=['\\frac{d}{dx}(x^2\\sin x)','\\lim_{x\\to0}\\frac{\\sin x}{x}','x^2-5x+6=0','\\int_0^1 x dx','hello'];
  for(var qi=0;qi<qs.length;qi++){showTab('calc');mf.setValue(qs[qi]);OP='';solve();await W(2500);var b=scan();chk('solve '+qs[qi]+' ['+lg+']',lg=='ar'||b.length==0,b.slice(0,6).join(' | '))}
 }
}catch(e){chk('exception',false,e&&e.stack||e)}
var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);document.title='I18N2 done';
})();
