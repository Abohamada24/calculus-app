(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];
 function ae(){var a=document.activeElement;return a?(a.tagName+'#'+a.id+':'+(a.inputMode||a.getAttribute('inputmode')||'TEXT')):'none'}
 function chk(n){var a=document.activeElement;var bad=a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.inputMode!='none';out.push([n,ae(),bad?'IME-RISK':'ok'])}
 function abcBtn(t){var b=[].filter.call(document.querySelectorAll('#abc button'),function(x){return x.textContent==t})[0];if(!b)throw 'nobtn '+t;b.click()}
 // 1 attribute audit on the calc input
 out.push(['q.inputMode',q.inputMode,q.inputMode=='none'?'ok':'IME-RISK']);
 // 2 functions sheet paths
 fnDlg();var bt=[].slice.call(document.querySelectorAll('#fdlg button'));
 bt.filter(function(b){return /دالة/.test(b.textContent)})[0].click();await W(300);chk('new-function');out.push(['TXT',TXT,'abcShown',document.getElementById('abc').style.display]);
 fnDlg();bt=[].slice.call(document.querySelectorAll('#fdlg button'));bt.filter(function(b){return /روتين/.test(b.textContent)})[0].click();await W(300);chk('new-routine');
 // 3 type via in-app letter pad
 q.value='';['f','(','x',')','=','x','^','2','+','a'].forEach(abcBtn);out.push(['typed',q.value]);chk('after-pad-typing');
 abcBtn('⌫');out.push(['after-bs',q.value]);
 // 4 tap on input, paste path, AC, shift keys
 q.focus();chk('tap-input');
 press(['AC','PASTE','@AC','@PASTE','or']);chk('AC');
 // 5 define f via pad, then call
 q.value='';'f(x)=x^2+1'.split('').forEach(abcBtn);abcBtn('✓');await W(4000);out.push(['define',($('ansbox').innerText||'').replace(/\s+/g,' ').slice(0,80)]);
 // 6 keypad toggle back and ALPHA returns to pad
 abcBtn('⌨ كيباد');out.push(['pad-hidden',document.getElementById('abc').style.display,'keypad',$('pad').style.display]);
 press(['MENU','ALPHA','@MENU','@ALPHA','g']);SH=true;press(['MENU','ALPHA','@MENU','@ALPHA','g']);out.push(['alpha-in-txt',document.getElementById('abc').style.display]);
 // 7 every input on non-calc tabs listed for the report
 out.push(['other-text-inputs',[].filter.call(document.querySelectorAll('input,textarea'),function(i){return i.type!='checkbox'&&i.type!='range'&&i.inputMode!='none'}).map(function(i){return i.id||'(anon)'}).join(',')]);
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);
})();
