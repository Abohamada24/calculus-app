/* Regression: step-sentence and why-text translation classes (v0.15).
   Class B: every en fragment key must exist in es/fr/de/pt/tr (they were 351/1344,
   so ~75% of step text fell back to English in those languages).
   Class A': all WHY texts must have translations for es/fr/de/pt/tr (why popup
   showed English in those languages).
   Also: on the real 776-string results corpus, no Arabic may leak and the
   identical-to-English rate must stay under 3% per language (cognates only).
   Run: node tests/i18n/steps_class.js   (needs /tmp/tr/results.json from collect.py) */
global.window=global;global.document={documentElement:{},createTreeWalker(){}};
const fs=require('fs');
eval(fs.readFileSync(__dirname+'/../../app/src/main/assets/i18n_data.js','utf8'));
eval(fs.readFileSync(__dirname+'/../../app/src/main/assets/i18n.js','utf8'));
const D=window.I18N_DATA;
let fail=0;
const enKeys=Object.keys(D.en);
for(const lang of ['es','fr','de','pt','tr']){
  const missing=enKeys.filter(k=>D[lang][k]===undefined);
  if(missing.length){fail++;console.log('FAIL',lang,'missing',missing.length,'fragments, e.g.',missing.slice(0,5))}
  else console.log('ok',lang,'fragments complete:',enKeys.length);
}
const why=D.why||{};
for(const lang of ['es','fr','de','pt','tr']){
  const n=Object.keys(why[lang]||{}).length;
  if(n<37){fail++;console.log('FAIL',lang,'why texts:',n)}
  else console.log('ok',lang,'why texts:',n);
}
let R;
try{R=JSON.parse(fs.readFileSync('/tmp/tr/results.json','utf8'))}catch(e){console.log('skip corpus (no /tmp/tr/results.json)');process.exit(fail?1:0)}
const AR=/[\u0621-\u0652\u0671-\u06D3]/;
const strs=new Set();
(function walk(o){if(typeof o==='string'){if(AR.test(o))strs.add(o)}else if(Array.isArray(o))o.forEach(walk);else if(o&&typeof o==='object')for(const k in o){if(['curves','surface','region','points'].includes(k))continue;walk(o[k])}})(R);
const A=[...strs];
for(const lang of ['en','es','fr','de','pt','tr']){
  let leak=0,same=0;
  for(const s of A){
    const t=I18N.T(s,lang);
    if(AR.test(t))leak++;
    else if(lang!=='en'&&t===I18N.T(s,'en')&&/[A-Za-z]{4}/.test(t))same++;
  }
  const rate=same/A.length;
  if(leak>0){fail++;console.log('FAIL',lang,'Arabic leaks:',leak)}
  if(rate>0.03){fail++;console.log('FAIL',lang,'identical-to-en rate',(rate*100).toFixed(1)+'%')}
  console.log('ok',lang,'leaks',leak,'identical-to-en',(rate*100).toFixed(1)+'%','of',A.length);
}
console.log(fail?('FAILURES: '+fail):'ALL GREEN');
process.exit(fail?1:0);
