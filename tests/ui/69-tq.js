(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
function fl(){pre.textContent=JSON.stringify(out)}
try{
await W(1500);
try{out.push('T1='+I18N.T('خواص Z'))}catch(e){out.push('T1EX '+e)}
try{out.push('T2='+I18N.T('تحويل Z'))}catch(e){out.push('T2EX '+e)}
try{out.push('T3='+I18N.T('خواص لابلاس'))}catch(e){out.push('T3EX '+e)}
out.push('lang='+I18N.lang);
}catch(e){out.push('EX '+String(e).slice(0,150))}
fl();})();
