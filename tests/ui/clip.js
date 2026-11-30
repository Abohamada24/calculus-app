var out=[],CP=[];window.cp=function(t){CP.push(t)};
function W(ms){return new Promise(function(r){setTimeout(r,ms)})}
(async function(){
 mf.setValue('\\frac{\\sin(x)}{\\cos(x)}+\\sqrt{x}+y^{\\prime\\prime}');
 doCopy('t');doCopy('l');out.push(['copy-all',CP.slice()]);CP=[];
 mf.focus();doSel();await W(100);doCopy('t');doCopy('l');out.push(['copy-sel',CP.slice(),mf.selection.ranges[0].join('-')]);CP=[];
 mf.setValue('x^2+1');doSel();doCut();out.push(['cut-sel',CP.slice(),mf.getValue('latex')]);CP=[];
 mf.setValue('x+3');doCut();out.push(['cut-noSel',CP.slice(),mf.getValue('latex')]);CP=[];
 var T=['\\frac{\\sin x}{\\cos x}','sin(x)/cos(x)',"y''+y=0",'$x^2+1$','\\int_0^1 x\\,dx','x^2<4, x>1','\\sqrt{x}/(1+x)','(3x+5)/(x^2-1)','2x+3y=5; x-y=1','junk {{ \\bad','1/2+1/3'];
 for(var t of T){mf.setValue('');pasteIn(t);await W(600);out.push(['paste',t,E(),TXT?'TEXTMODE':''])}
 mf.setValue('5+');mf.focus();pasteIn('x^2');await W(600);out.push(['paste-insert-at-cursor',E()]);
 var p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(out);document.body.appendChild(p);
})();
