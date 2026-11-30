var ALL=R6.concat(R5);
function K(l,sh){for(var i=0;i<ALL.length;i++)if(ALL[i][0]==l&&(!sh||ALL[i][3])){SH=!!sh;press(ALL[i]);return}throw 'nokey '+l}
(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];
 async function t(name,fn){mf.setValue('');showTab('calc');try{fn()}catch(e){out.push([name,'ERR '+e]);return}var ex=E(),lx=mf.getValue('latex');$('ansbox').innerHTML='';await W(4000);out.push([name,lx,ex,($('ansbox').innerText||'').replace(/\s+/g,' ').slice(0,80)])}
 await t('lim-key-2x+1',function(){K('□⁻¹',1);K('0');K('▶');K('2');K('x');K('+');K('1')});
 await t('lim-key-5x',function(){K('□⁻¹',1);K('2');K('▶');K('5');K('x')});
 await t('latex-direct',function(){mf.setValue('\\lim_{x\\to 2}5x')});
 await t('sin2x',function(){K('sin');K('2');K('x')});
 await t('lim-pi',function(){K('□⁻¹',1);K('0');K('▶');K('sin');K('x')});
 await t('log10key',function(){K('log₁₀');K('1');K('0');K('0')});
 await t('lnkey',function(){K('ln');K('e')});
 await t('fnmenu',function(){K('x⇔E',0);var a=ALL.filter(function(k){return k[0]=='x⇔E'})[0];SH=true;press(a);out.push(['fdlg',document.getElementById('fdlg')&&document.getElementById('fdlg').style.display])});
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);
})();
