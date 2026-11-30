var ALL=R6.concat(R5);
function K(l,sh,arr){arr=arr||ALL;for(var i=0;i<arr.length;i++)if(arr[i][0]==l&&(!sh||arr[i][3])){SH=!!sh;press(arr[i]);return}throw 'nokey '+l}
function seq(list,arr){mf.setValue('');showTab('calc');list.forEach(function(p){var s=/^\^/.test(p);var l=p.replace(/^\^/,'');K(l,s,arr)})}
var out=[];
function run(name,list,wait,arr){return new Promise(function(res){seq(list,arr);var ex=E();setTimeout(function(){out.push([name,ex,($('ansbox').innerText||'').replace(/\s+/g,' ').slice(0,120)]);res()},wait)})}
(async function(){
 var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 var cases=[['x2<4',['x','□²','^0','4']],['system',['x','+','^x','^✓','3','^EXP','x','−','^x','^✓','1']],['chain',['2','x','^0','3','^0','5']],['semi',['x','+','^x','^✓','3','^.','x','−','^x','^✓','1']],['ineq-sys',['x','□²','^0','4','^EXP','x','^+/−','1']]];
 for(var c of cases){try{seq(c[1]);}catch(e){out.push([c[0],'ERR '+e]);continue}var ex=E();$('ansbox').innerHTML='';await W(5000);out.push([c[0],ex,($('ansbox').innerText||'').replace(/\s+/g,' ').slice(0,100)])}
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);
})();
