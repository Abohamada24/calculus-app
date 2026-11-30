var ALL=R6.concat(R5);
function K(l,sh,arr){arr=arr||ALL;for(var i=0;i<arr.length;i++)if(arr[i][0]==l&&(!sh||arr[i][3])){SH=!!sh;press(arr[i]);return}throw 'nokey '+l}
var out=[];
(async function(){
 var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 showTab('calc');
 var n=document.querySelectorAll('#tgdlg button');
 K('fn');await W(100);
 var bs=[].slice.call(document.querySelectorAll('#tgdlg button[data-t]'));
 out.push(['panel buttons',bs.length]);
 for(var i=0;i<bs.length;i++){
  mf.setValue('');K('fn');await W(30);
  var b=[].slice.call(document.querySelectorAll('#tgdlg button[data-t]'))[i];
  var tt=b.dataset.t;b.click();await W(30);K('x');await W(30);
  out.push([tt,E(),mf.getValue('latex')]);
 }
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);
})();
