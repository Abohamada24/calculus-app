var rows=[];var st=function(){return JSON.stringify([mf.getValue('latex'),q.value,S.ang,S.dig,XE,MEM,$('menu').classList.contains('hide'),AL,SH,[].map.call($('tabs').children,function(b){return b.classList.contains('on')?b.dataset.k:''}).join(''),window.__al||0,$('ansbox').innerHTML.length,OP])};
window.alert=function(){window.__al=(window.__al||0)+1};
var res=[];
function test(name,arr,start){arr.forEach(function(k,i){[false,true].forEach(function(sh){
 var act=sh&&k[3]?k[3]:k[2]; if(sh&&!k[3])return; if(k[2]=='@SHIFT'&&sh)return;
 try{showTab('calc');$('menu').classList.add('hide');mf.setValue('x');SH=false;AL=false;window.__al=0;S.ang='rad';
  if(/MEMR|@MR/.test(act)){}
  var b=st();SH=sh;press(k);var a=st();
  var ch=(a!=b);
  res.push([name,i,k[0],sh?'SHIFT':'norm',act,ch?'OK':'NOOP']);
 }catch(e){res.push([name,i,k[0],sh?'SHIFT':'norm',act,'ERR '+e])}
})})}
test('R6',R6);test('R5',R5);test('RO',RO);
var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(res);document.body.appendChild(pre);
