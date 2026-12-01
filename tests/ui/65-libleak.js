(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
try{await W(1200);var L=['en','es','fr','de','pt','tr'];for(var i=0;i<L.length;i++){$('s_lang').value=L[i];setSet();await W(500);showTab('lib');await W(1500);var t=$('lib').innerText;var m=t.match(/[؀-ۿ]+/g);out.push([L[i],m?m.slice(0,5).join(','):'clean']);}}catch(e){out.push('EX '+e)}
pre.textContent=JSON.stringify(out);})();
