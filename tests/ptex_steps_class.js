// Class: step text without math segments goes through ptex after the UI strips a "Label:" prefix. Flags broken output.
const fs=require('fs');const conv=require(process.env.HOME+'/calc/app/src/main/assets/ptex.js');
const rows=JSON.parse(fs.readFileSync(process.argv[2]||'/tmp/steps_dump.json'));
let n=0,bad=0;const seen={};
for(const [t0,tx,segs] of rows){const sg=segs||[{k:'t',v:tx}];if(sg.some(g=>g.k=='m'))continue;
 for(const g of sg){let tv=String(g.v||'');const ci=tv.indexOf(':');if(ci>=0&&ci<30&&/[A-Za-z\u0600-\u06ff]{2,}/.test(tv.slice(0,ci)))tv=tv.slice(ci+1).trim();
  n++;let o='';try{o=conv(tv)}catch(e){o='ERR'}
  if(/\b[a-z] [a-z]:|ERR|[a-z]{2,}\([^)]*\)/.test(o.replace(/\\[a-z]+/g,''))&&!/^\\/.test(o)||/(^|[^\\a-z])(exp|sin|cos|ln|sqrt)\(/.test(o)){bad++;if(!seen[tv]){seen[tv]=1;if(bad<8)console.log('BAD',JSON.stringify(tv),'=>',o)}}}}
console.log('texts',n,'bad',bad);
