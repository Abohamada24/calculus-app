(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};await W(1200);TXT=true;q.value='plot sin(x)';solve();await W(2500);
var btns=[].slice.call(document.querySelectorAll('button')).filter(function(b){return b.textContent.indexOf('حرج')>=0||b.textContent.indexOf('ritical')>=0});
if(btns[0])btns[0].click();await W(500);document.title='SHOTREADY';})();
