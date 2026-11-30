var ALL=R6.concat(R5);
function K(l,sh,arr){arr=arr||ALL;for(var i=0;i<arr.length;i++)if(arr[i][0]==l&&(!sh||arr[i][3])){SH=!!sh;press(arr[i]);return}throw 'nokey '+l}
var out=[];
(async function(){
 var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 await W(1200);showTab('calc');
 var cases=[['int',['∫dx','1','a/b','1','+','tan','x']],['intdiv',['∫dx','1','÷','x']],['int12',['∫dx','1','2','÷','3']],['plain',['1','÷','x']],['sqrt',['√□','1','÷','2']],['pow',['□ⁿ','1','÷','2']],['sinfn',['sin','1','÷','2']]];
 for(var c of cases){mf.setValue('');try{c[1].forEach(function(l){K(l)})}catch(e){out.push([c[0],'ERR '+e]);continue}await W(60);var L=mf.getValue('latex');var ok=!/\\frac\{[^}]*\}\{[^}]*\}[^\\]*$/.test('')&&!/[0-9]\\frac/.test(L);if(c[0]=='int'){OP='';solve();await W(4000);out.push([c[0],L,ok,($('ansbox').innerText||'').replace(/\s+/g,' ').slice(0,80)])}else out.push([c[0],L,ok])}
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);
})();
