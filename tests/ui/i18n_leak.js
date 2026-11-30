(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];
function chk(n,c,info){out.push([c?'ok':'FAIL',n,String(info||'').slice(0,400)])}
function scan(){var bad=[];var w=document.createTreeWalker(document.body,5,null),n;while((n=w.nextNode())){if(n.nodeType==3){if(I18N.HAS.test(n.data)&&!(n.parentNode.closest&&n.parentNode.closest('[data-nt],script,style')))bad.push(n.data.trim().slice(0,50))}else{['placeholder','title','aria-label','alt'].forEach(function(a){var v=n.getAttribute&&n.getAttribute(a);if(v&&I18N.HAS.test(v)&&!n.closest('[data-nt]'))bad.push(a+':'+v.slice(0,50))})}}return bad}
try{
 await W(1500);
 chk('default lang en',I18N.lang=='en'&&document.documentElement.dir=='ltr',I18N.lang+document.documentElement.dir);
 var tabs=TABS.map(function(t){return t[0]});
 for(var i=0;i<tabs.length;i++){showTab(tabs[i]);await W(200);var b=scan();chk('no Arabic on tab '+tabs[i],b.length==0,b.slice(0,8).join(' | '))}
 showTab("calc");

 var b2=scan();chk('no Arabic calc',b2.length==0,b2.slice(0,8).join(' | '));
 // menu
 $('menu').classList.remove('hide');await W(200);var b3=scan();chk('no Arabic menu',b3.length==0,b3.slice(0,10).join(' | '));
 $('menu').classList.add('hide');
 // run a solve and check result card
 mf.setValue('\\int x\\sin x dx');await W(200);solve();await W(2500);var b4=scan();chk('no Arabic after integral solve',b4.length==0,b4.slice(0,10).join(' | '));
 var txt=($('ansbox').innerText||'')+($('out_calc').innerText||'');chk('result has English',/Integration|by parts|Find|Step/i.test(txt),txt.slice(0,200));
 // switch to Arabic
 S.lang='ar';localStorage.setItem('S',JSON.stringify(S));applySet();await W(300);
 chk('ar dir rtl',document.documentElement.dir=='rtl'&&document.documentElement.lang=='ar',document.documentElement.dir);
 showTab('set');await W(100);var lab=document.querySelector('#p_set label:nth-of-type(2)');chk('arabic label restored',lab&&/[\u0600-\u06ff]/.test(lab.textContent),lab&&lab.textContent);
 chk('tabs arabic',/[\u0600-\u06ff]/.test($('tabs').innerText),$('tabs').innerText.slice(0,60));
 // back to es
 S.lang='es';applySet();await W(300);showTab('set');var b5=scan();chk('es no Arabic settings',b5.length==0,b5.slice(0,8).join(' | '));chk('es tabs',/Ajustes|Historial/.test($('tabs').innerText),$('tabs').innerText.slice(0,80));
 for(var j=0;j<tabs.length;j++){showTab(tabs[j]);await W(100);var bb=scan();if(bb.length)chk('es no Arabic tab '+tabs[j],false,bb.slice(0,6).join(' | '))}
}catch(e){chk('exception',false,e&&e.stack||e)}
var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);document.title='I18N done';
})();
