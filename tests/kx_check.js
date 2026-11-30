const katex=require('/tmp/kx/package/dist/katex.min.js');
const L=JSON.parse(require('fs').readFileSync(0,'utf8'));let bad=0;
for(const s of L){try{katex.renderToString(s,{throwOnError:true})}catch(e){bad++;console.log('BAD',s.slice(0,120),e.message.slice(0,80))}}
console.log('checked',L.length,'bad',bad)
