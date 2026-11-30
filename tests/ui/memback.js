var ALL=R6.concat(R5);
function K(l,sh){for(var i=0;i<ALL.length;i++)if(ALL[i][0]==l&&(!sh||ALL[i][3])){SH=!!sh;press(ALL[i]);return}throw 'nokey '+l}
function ks(s){s.split(' ').forEach(function(p){if(!p)return;var sh=/^\^/.test(p);K(p.replace(/^\^/,''),sh)})}
(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];
 function chk(n,c,info){out.push([c?'ok':'FAIL',n,String(info||'')])}
 function clr(){mf.setValue('');q.value='';showTab('calc');if(TXT)setTxt(false);OP='';$('ansbox').innerHTML=''}
 try{
 clr();ks('2 + 3 x→M');await W(1500);chk('MS 2+3 -> 5',MEM=='5',MEM);
 clr();ks('MR');chk('MR inserts (5)',/5/.test(E()),E());
 clr();ks('x');solve();await W(1500);clr();ks('7 x→M');await W(1500);chk('MS 7 not stale result',MEM=='7',MEM);
 clr();ks('3 ^x→M');await W(1500);chk('M+ 7+3 -> 10',MEM=='10',MEM);
 clr();ks('x→M');await W(300);chk('MS empty keeps last result or msg',typeof MEM=='string',MEM);
 clr();
 var r1=window.__back();chk('back at calc home -> false (exit app)',r1===false,r1);
 K('MENU');chk('menu open',!$('menu').classList.contains('hide'));var r2=window.__back();chk('back closes menu',r2===true&&$('menu').classList.contains('hide'),r2);
 K('SHIFT');setSH(true);K('SHIFT',true);await W(300);var vd=document.getElementById('vdlg');chk('vars sheet open',vd&&vd.style.display=='flex',vd&&vd.style.display);var r3=window.__back();chk('back closes vars sheet',r3===true&&vd.style.display=='none',r3);setSH(false);
 showTab('mat');var r4=window.__back();var on=document.querySelector('#tabs .on').dataset.k;chk('back from matrices tab -> calc',r4===true&&on=='calc',on);
 showTab('multi');r4=window.__back();on=document.querySelector('#tabs .on').dataset.k;chk('back from multi tab -> calc',r4===true&&on=='calc',on);
 showTab('plot');r4=window.__back();on=document.querySelector('#tabs .on').dataset.k;chk('back from plot tab -> calc',r4===true&&on=='calc',on);
 var cam=ALL.filter(function(k){return k[0]=='📷'||k[1]=='📷'||k[2]=='@CAM'||k[3]=='@CAM'});chk('no dead camera key',cam.length==0,JSON.stringify(cam));
 clr();setTxt(true);q.value='hello';onType();solve();await W(1500);var a=($('ansbox').innerText||'').replace(/\s+/g,' ');chk('unknown word hello errors',/مش معروفة|hello/.test(a)&&!/E·h/.test(a),a.slice(0,60));
 }catch(e){chk('exception',false,e)}
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);document.title='MEMBACK done';
})();
