var out=[];var N0=window.Native;function setN(o){window.Native=Object.assign({},N0,o)}function W(ms){return new Promise(function(r){setTimeout(r,ms)})}
function b64(t){return btoa(unescape(encodeURIComponent(t)))}
window.onerror=function(m){out.push(['ERR',String(m)]);var p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(out);document.body.appendChild(p)};
(async function(){
 // 1 Java bridge ok
 setN({paste:function(){setTimeout(function(){window.__native_paste(b64('sin(x)/cos(x)'),'')},50)},copy:function(){}});
 mf.setValue('');doPaste();await W(800);out.push(['bridge-ok',E(),$('pbox')&&!$('pbox').classList.contains('hide')?'BOX':'']);
 // 2 bridge empty
 setN({paste:function(){setTimeout(function(){window.__native_paste('','empty')},50)},copy:function(){}});
 mf.setValue('');doPaste();await W(800);out.push(['bridge-empty',E(),$('pbox')&&!$('pbox').classList.contains('hide')?'BOX:'+$('pbmsg').textContent:'nobox']);
 $('pbox').classList.add('hide');
 // 3 bridge error
 setN({paste:function(){setTimeout(function(){window.__native_paste('','error:SecurityException')},50)},copy:function(){}});
 doPaste();await W(800);out.push(['bridge-error',$('pbox').classList.contains('hide')?'nobox':'BOX:'+$('pbmsg').textContent]);
 $('pbox').classList.add('hide');
 // 4 bridge silent (never answers) -> box after 2.5s
 setN({paste:function(){},copy:function(){}});
 doPaste();await W(3200);out.push(['bridge-silent',$('pbox').classList.contains('hide')?'nobox':'BOX:'+$('pbmsg').textContent]);
 $('pbox').classList.add('hide');
 // 5 box insert
 pasteBox('x');$('pbta').value='\\frac{x}{2}+y';$('pbok').click();await W(600);out.push(['box-insert',E()]);
 // 6 no Native: navigator.clipboard denied
 setN({paste:undefined});mf.setValue('');doPaste();await W(3200);out.push(['no-native',$('pbox').classList.contains('hide')?'nobox':'BOX:'+$('pbmsg').textContent]);
 $('pbox').classList.add('hide');
 // 7 pasting while TXT mode, and unicode/arabic
 mf.setValue('');pasteIn('٣+٢');await W(600);out.push(['arabic-digits',E(),TXT?'TXT':'']);
 var p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(out);document.body.appendChild(p);
})();
