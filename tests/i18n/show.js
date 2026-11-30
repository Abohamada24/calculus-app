global.window=global;global.document={documentElement:{},createTreeWalker(){}};
const fs=require('fs');
eval(fs.readFileSync('/home/sandbox/calc/app/src/main/assets/i18n_data.js','utf8'));
eval(fs.readFileSync('/home/sandbox/calc/app/src/main/assets/i18n.js','utf8'));
const R=JSON.parse(fs.readFileSync('/tmp/tr/results.json','utf8'));
const lang=process.argv[2]||'en';const idx=process.argv.slice(3).map(Number);
idx.forEach(i=>{const r=R[i];console.log('---',i,I18N.T(r.title||'',lang),'=>',I18N.T(String(r.result||'').slice(0,150),lang));(r.steps||[]).slice(0,6).forEach(s=>console.log('  *',I18N.T(s.t||'',lang)))});
