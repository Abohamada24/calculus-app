var ALL=R6.concat(R5);
function K(l,sh){for(var i=0;i<ALL.length;i++)if(ALL[i][0]==l&&(!sh||ALL[i][3])){SH=!!sh;press(ALL[i]);return}throw 'nokey '+l}
(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];
 function snap(n){out.push([n,'TRM='+TRM,mf.getValue('latex'),E(),'ans:'+($('ansbox').innerText||'').replace(/\s+/g,' ').slice(0,50),'out_calc:'+($('out_calc').innerText||'').replace(/\s+/g,' ').slice(0,40),'mfhidden='+mf.classList.contains('hide'),'mfvis='+(mf.offsetHeight>0)])}
 openTrans('laplace');await W(400);K('t');await W(1800);snap('laplace: type t (no =)');
 K('□²');await W(1500);snap('laplace: t^2');
 K('✓');await W(4000);snap('laplace: after =');
 openTrans('ilaplace');await W(300);K('1');K('a/b');K('MR',true);await W(1500);snap('inverse laplace typing 1/s');
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre)})();
