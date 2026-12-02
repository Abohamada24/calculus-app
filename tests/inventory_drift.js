// Every character a keypad key can insert (t:... tokens in the app's index.html) must be a symbol the reader can output, or be listed as known-unreadable.
const fs=require('fs'),path=require('path');
const A=process.env.ASSETS||(fs.existsSync(path.join(__dirname,'..','src','scan.js'))?path.join(__dirname,'..','src'):path.join(__dirname,'..','app','src','main','assets'));
const html=fs.readFileSync(process.env.APP_HTML||path.join(process.env.HOME,'calc/app/src/main/assets/index.html'),'utf8');
const t=fs.readFileSync(A+'/scanbank.js','utf8');const bank=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));
const known=new Set((bank.labels||'').split(''));
const w=fs.readFileSync(A+'/scanwords.js','utf8');for(const c of w)if(/[A-Za-z0-9]/.test(c))known.add(c);
const keys=new Set();for(const m of html.matchAll(/'t:([^']*)'/g))for(const c of m[1])if(!/\s|\|/.test(c))keys.add(c);
const miss=[...keys].filter(c=>!known.has(c)).sort();
const allow=new Set((fs.existsSync(__dirname+'/inventory_known_unreadable.txt')?fs.readFileSync(__dirname+'/inventory_known_unreadable.txt','utf8'):'').split(''));
const bad=miss.filter(c=>!allow.has(c));
console.log('keypad chars',keys.size,'unreadable',miss.length,'unlisted',bad.length,bad.join(' '));
console.log('inventory_drift',bad.length?'FAIL':'ALL GREEN');process.exit(bad.length?1:0);
