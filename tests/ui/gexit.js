(async function(){var out=[];var pre=document.createElement('pre');pre.id='out';document.body.appendChild(pre);
function fl(){pre.textContent=JSON.stringify(out)}
try{await new Promise(function(r){setTimeout(r,1200)});
var all=[].concat(RO,R5,R6);var by={};all.forEach(function(k){by[k[0]]=k});
function P(n,sh){SH=!!sh;press(by[n]);SH=false}
function start(){showTab('calc');mf.setValue('');SH=false}
var bad=0,n=0;
// class 1: fixed exponent keys leave the exponent
[['□²',false,'^(2)'],['□²',true,'^(3)'],['□⁻¹',false,'^(-1)']].forEach(function(K){['x','6','t'].forEach(function(b){for(var d=0;d<=9;d++){n++;start();P(b);P(K[0],K[1]);P(String(d));var e=E().replace(/\s/g,'');if(e!=b+K[2]+d){bad++;out.push(['FAIL exp',b,K[0],K[1],d,e])}}})});
// class 2: closers/operators do not get typed inside an empty root
[')','+','×','='].forEach(function(c){['6','x','2'].forEach(function(b){n++;start();P('(');P(b);P('√□');P(c);var l=mf.getValue('latex');if(/\\sqrt\{[^}]*[)+=]|\\sqrt\{\\placeholder\{\}[)+=]|\\times[^}]*\}/.test(l.replace(/\\sqrt\{\\placeholder\{\}\}/,'S'))&&/\\sqrt\{\\placeholder\{\}[^}]/.test(l)){bad++;out.push(['FAIL root',b,c,l])}if(/\\sqrt\{[)+=]/.test(l)||/\\sqrt\{\\placeholder\{\}[)+=]/.test(l)||/\\sqrt\{\)/.test(l)){bad++;out.push(['FAIL root2',b,c,l])}})});
// class 3: ordinary typing unchanged
[['1','2','+','3'],['2','×','4'],['(','1','+','2',')','×','3']].forEach(function(s){n++;start();s.forEach(function(k){P(k)});var e=E().replace(/\s/g,'');var w=s.join('').replace('×','*');if(e!=w){bad++;out.push(['FAIL plain',s.join(''),e])}});
out.push([bad?'FAIL total '+bad:'ok cases '+n]);
}catch(e){out.push(['EX',String(e).slice(0,150)])}fl();})();
