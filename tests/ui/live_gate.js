var ALL=R6.concat(R5);
function K(l,sh){for(var i=0;i<ALL.length;i++)if(ALL[i][0]==l&&(!sh||ALL[i][3])){SH=!!sh;press(ALL[i]);return}throw 'nokey '+l}
(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];
 function snap(n){out.push([n,mf.getValue('latex'),E(),($('ansbox').innerText||'').replace(/\s+/g,' ').slice(0,60),($('out_calc').innerText||'').replace(/\s+/g,' ').slice(0,60)])}
 async function T(n,seq,clear){if(clear!==false){mf.setValue('');q.value='';$('ansbox').innerHTML='';$('out_calc').innerHTML=''}seq.forEach(function(p){K(p.replace(/^\^/,''),/^\^/.test(p))});await W(1800);snap(n)}
 await T('arith 2+3',['2','+','3']);
 await T('arith 2+3x (variable)',['AC','2','+','3','x']);
 await T('integral typed (no =)',['AC','∫dx','▶','▶','x','□²']);
 await T('diff typed (no =)',['AC','^∫dx','x','□²']);
 await T('t alone',['AC','t']);
 // transform: open laplace via menu function
 mf.setValue('');showTab('laplace');await W(300);
 var tabs=[].map.call(document.querySelectorAll('#tabs button'),function(b){return b.dataset.k}).join(',');out.push(['tabs',tabs]);
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre)})();
