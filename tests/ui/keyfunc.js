var ALL=R6.concat(R5);
function K(l,sh){for(var i=0;i<ALL.length;i++)if(ALL[i][0]==l&&(!sh||ALL[i][3])){SH=!!sh;press(ALL[i]);return}throw 'nokey '+l}
function tok(p){if(p.indexOf('V:')==0){var b=[].filter.call(document.querySelectorAll('#vdlg button'),function(x){return x.textContent==p.slice(2)})[0];if(!b)throw 'novar '+p;b.click();return}
 if(p.indexOf('L:')==0){mf.setValue(p.slice(2));return}
 if(p.indexOf('M:')==0){insMath(p.slice(2).replace(/\u00a0/g,' '));return}
 var s=/^\^/.test(p);K(p.replace(/^\^/,''),s)}
var CASES=window.CASES.slice(window.FROM||0,window.TO||999);
(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[],bad=0;
 for(var c of CASES){mf.setValue('');q.value='';showTab('calc');if(TXT)setTxt(false);OP='';$('ansbox').innerHTML='';
  var err='';try{c[1].split(' ').forEach(function(p){if(p)tok(p)})}catch(e){err='ERR '+e}
  var ex=E();var re=new RegExp(c[2]);var ans='';
  if(!err){try{solve()}catch(e){err='SOLVEERR '+e}await W(c[3]||1500);ans=($('ansbox').innerText||'').replace(/\s+/g,' ').trim()}
  var ok=!err&&re.test(ans);if(!ok)bad++;out.push([ok?'ok':'FAIL',c[0],ex,ans.slice(0,70),err])}
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);document.title='KEYFUNC bad='+bad;
})();
