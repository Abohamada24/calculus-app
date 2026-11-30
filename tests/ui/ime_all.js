(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[],bad=0;
 function gb(t){var b=[].filter.call(document.querySelectorAll('#gpad button'),function(x){return x.textContent==t})[0];if(!b)throw 'nobtn '+t;b.click()}
 function rec(n,v,ok){if(!ok)bad++;out.push([n,v,ok?'ok':'FAIL'])}
 var tabs=TABS.map(function(t){return t[0]});
 for(var k of tabs){showTab(k);await W(150);
  var ins=[].filter.call(document.querySelectorAll('#p_'+k+' input,#p_'+k+' textarea'),function(i){return !/checkbox|range|radio/.test(i.type)});
  var n=0;
  for(var i of ins){ if(i.offsetParent===null)continue; n++;
   var old=i.value;i.focus();await W(30);
   var shown=document.getElementById('gpad')&&document.getElementById('gpad').style.display=='block';
   var okI=i.inputMode=='none';
   var isq=i.id=='q';
   if(!isq){gb('a');gb('1');var typed=i.value.length==old.length+2&&i.value.indexOf('a1')>=0;gb('⌫');var bs=i.value.length==old.length+1&&i.value.indexOf('a')>=0;
    rec(k+':'+(i.id||i.placeholder||'cell'),'ime='+i.inputMode+' pad='+shown+' typed='+typed+' bs='+bs,okI&&shown&&typed&&bs);
    i.value=old;gb('✓');await W(20);var hid=document.getElementById('gpad').style.display=='none';if(!hid)rec(k+':close','pad not hidden',false)}
   else rec(k+':q','ime='+i.inputMode,okI)}
  out.push([k,'visible fields',n])}
 // dynamic: matrix dialog cells, ode grid, transform table
 showTab('mat');matDlg&&matDlg();await W(300);
 var dyn=[].filter.call(document.querySelectorAll('input'),function(i){return i.offsetParent!==null&&i.inputMode!='none'});
 rec('visible-with-IME-after-dialogs',dyn.length+' '+dyn.map(function(i){return i.id}).join(','),dyn.length==0);
 openODE();await W(500);dyn=[].filter.call(document.querySelectorAll('input'),function(i){return i.offsetParent!==null&&i.inputMode!='none'});rec('ode-grid-IME',dyn.length,dyn.length==0);
 var all=[].filter.call(document.querySelectorAll('input,textarea'),function(i){return !/checkbox|range|radio/.test(i.type)&&i.inputMode!='none'});rec('ALL-inputs-IME-risk-total',all.length,all.length==0);
 out.push(['FAILS',bad]);
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);
})();
