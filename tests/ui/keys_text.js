var res=[];
function t2(name,arr){arr.forEach(function(k,i){[false,true].forEach(function(sh){var act=sh&&k[3]?k[3]:k[2];if(sh&&!k[3])return;if(act.indexOf('t:')!=0)return;
 try{showTab('calc');mf.setValue('');SH=false;AL=false;SH=sh;press(k);var e=E();res.push([name,k[0],sh?'S':'n',act.slice(2),e,mf.getValue('latex')])}catch(er){res.push([name,k[0],'ERR',String(er)])}})})}
t2('R6',R6);t2('R5',R5);t2('RO',RO);
var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(res);document.body.appendChild(pre);
