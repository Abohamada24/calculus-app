(async function(){var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
try{await new Promise(function(r){setTimeout(r,1200)});
var K=JSON.parse('["مخطط بود", "مخطط نايكويست", "مستوى الطور", "الأقطاب", "الأصفار", "هامش الطور", "هامش الكسب", "النظام مستقر", "النظام مش مستقر", "النظام على حافة الاستقرار", "أقطاب الحلقة المغلقة", "الحلقة المغلقة مستقرة", "الحلقة المغلقة مش مستقرة", "المعادلتان", "سرج", "مركز", "حلزوني مستقر", "حلزوني غير مستقر", "عقدة مستقرة", "عقدة غير مستقرة", "منعدم", "مفيش نقاط اتزان", "⚠ دالة التحويل", "⚠ المعادلتان", "⚠ المتغيرات", "⚠ درجة المقام", "⚠ درجة كبيرة"]');
var bad=0;['en','es','fr','de','pt','tr'].forEach(function(l){I18N.setLang(l);K.forEach(function(s){var t=I18N.T(s);if(/[\u0600-\u06ff]/.test(t)){bad++;out.push([l,s,t])}})});
I18N.setLang('en');
var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
TXT=true;showTab('calc');
var cases=[['bode 10/(s*(s+1)*(s+10))',2,/Phase margin/],['nyquist 1/(s+1)^2',1,/Closed loop is stable/],["phase x'=y; y'=-x",1,/Center/]];
for(var i=0;i<cases.length;i++){var c=cases[i];q.value=c[0];solve();await W(3500);var cv=document.querySelectorAll('canvas').length;var t=document.body.innerText;var ar=/[\u0600-\u06ff]/.test(t);out.push([cv>=c[1]&&c[2].test(t)&&!ar?'ok '+c[0]:'FAIL '+c[0]+' canv='+cv+' ar='+ar+' '+t.slice(0,160)])}
out.push([bad?'FAIL arabic leaks '+bad:'ok 6 langs x '+K.length]);
}catch(e){out.push(['EX',String(e).slice(0,150)])}pre.textContent=JSON.stringify(out);})();
