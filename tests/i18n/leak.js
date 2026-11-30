global.window=global;global.document={documentElement:{},createTreeWalker(){}};
require('fs');
const fs=require('fs');
eval(fs.readFileSync('/home/sandbox/calc/app/src/main/assets/i18n_data.js','utf8'));
eval(fs.readFileSync('/home/sandbox/calc/app/src/main/assets/i18n.js','utf8'));
const R=JSON.parse(fs.readFileSync('/tmp/tr/results.json','utf8'));
const lang=process.argv[2]||'en';
I18N.setLang=function(l){};
// force lang via internal: use T with lang param
const leaks={};let strs=0,leakStrs=0;
function walk(o,k){if(typeof o==='string'){if(I18N.HAS.test(o)){strs++;const t=I18N.T(o,lang);const m=t.match(I18N.RUN);if(m){leakStrs++;m.forEach(w=>leaks[w]=(leaks[w]||0)+1)}}}else if(Array.isArray(o))o.forEach(x=>walk(x));else if(o&&typeof o==='object')for(const k in o){if(['curves','surface','region','points'].includes(k))continue;walk(o[k],k)}}
R.forEach(r=>walk(r));
console.log(lang,'strings with Arabic',strs,'still Arabic after',leakStrs);
const top=Object.entries(leaks).sort((a,b)=>b[1]-a[1]).slice(0,60);console.log(JSON.stringify(top));
