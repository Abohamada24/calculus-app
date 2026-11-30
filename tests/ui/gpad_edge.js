(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var out=[];
 function gb(t){[].filter.call(document.querySelectorAll('#gpad button'),function(x){return x.textContent==t})[0].click()}
 showTab('units');await W(100);var i=$('uq');i.value='abc';var n=0;i.addEventListener('input',function(){n++});i.focus();await W(50);i.setSelectionRange(0,0);gb('⌫');out.push(['bs-at-0 value',i.value,'input events',n,n==0&&i.value=='abc'?'ok':'FAIL']);
 i.setSelectionRange(3,3);gb('⌫');out.push(['bs-at-3',i.value,n,n==1&&i.value=='ab'?'ok':'FAIL']);
 var gone=document.createElement('input');gone.id='tmpf';document.body.appendChild(gone);await W(20);gone.focus();await W(50);var shown=document.getElementById('gpad').style.display=='block';gone.remove();gb('a');await W(20);out.push(['detached-target-hides-pad',shown,document.getElementById('gpad').style.display=='none'?'ok':'FAIL']);
 var pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre)})();
