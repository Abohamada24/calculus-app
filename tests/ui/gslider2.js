(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
function fl(){pre.textContent=JSON.stringify(out)}
function p(){out.push([].slice.call(arguments));fl()}
try{
await W(1200);showTab('lib');await W(800);
var lib=document.querySelector('#lib');
var heads=[].slice.call(lib.querySelectorAll('b')).map(function(b){return b.textContent});
p('heads',heads.join(' | '));
var raws=[];
[].slice.call(lib.querySelectorAll('.fl')).forEach(function(d){if(/\^\(|_\{|\\int|\*\*/.test(d.textContent))raws.push(d.textContent.slice(0,60))});
p('rawcount',raws.length);p('raws',raws.slice(0,8));
}catch(e){p('EX',String(e).slice(0,120))}fl();
})();
