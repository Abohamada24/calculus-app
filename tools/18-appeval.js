// node tools/appeval.js dir : exact match on the app path (scan2d.readImage) by tag, with char confusions
const fs=require('fs'),path=require('path');
const A=process.env.ASSETS||path.join(__dirname,'..','app','src','main','assets');
const S=require(A+'/scan.js');const S2=require(A+'/scan2d.js');
const t=fs.readFileSync(A+'/scanbank.js','utf8');const bank=S.loadBank(JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)));
function pgm(p){const b=fs.readFileSync(p);let i=0,tok=[];while(tok.length<4){while(b[i]<=32)i++;let s='';while(b[i]>32){s+=String.fromCharCode(b[i]);i++}tok.push(s)}i++;return{w:+tok[1],h:+tok[2],d:new Uint8Array(b.slice(i))}}
const dir=process.argv[2],meta=JSON.parse(fs.readFileSync(dir+'/meta.json'));const by={},conf={};let ok=0;
for(const m of meta){const im=pgm(dir+'/'+String(m.i).padStart(3,'0')+'.pgm');let rs=[];try{rs=S2.readImage(im.d,im.w,im.h,bank)}catch(e){}
 let b=null;rs.forEach(r=>{if(!b||r.n>b.n)b=r});const got=(b?b.text.replace(/\s/g,''):'').replace(/pi/g,'π');const k=(m.font?m.font+'-'+m.tag.split('-').pop():'')+'|'+m.tag.replace(/-.*/,'').replace(/\d+$/,'')+'-'+(m.tag.split('-')[1]||'');(by[k]=by[k]||[0,0]);by[k][1]++;
 if(got===m.exp){by[k][0]++;ok++}else if(got.length===m.exp.length){for(let j=0;j<got.length;j++)if(got[j]!=m.exp[j]){const c=m.exp[j]+'>'+got[j];conf[c]=(conf[c]||0)+1}}else{conf['LEN']=(conf['LEN']||0)+1;if(process.env.LENS&&Math.random()<0.1)console.log('LEN',m.exp,'->',got)}}
console.log('TOTAL',ok+'/'+meta.length);for(const k in by)console.log(k.padEnd(14),by[k][0]+'/'+by[k][1]);
console.log(Object.entries(conf).sort((a,b)=>b[1]-a[1]).slice(0,22).map(e=>e.join(':')).join('  '));
if(process.env.SHOW){for(const m of meta){if(m.tag!==process.env.SHOW)continue;const im=pgm(dir+'/'+String(m.i).padStart(3,'0')+'.pgm');let rs=[];try{rs=S2.readImage(im.d,im.w,im.h,bank)}catch(e){}let b=null;rs.forEach(r=>{if(!b||r.n>b.n)b=r});const got=(b?b.text.replace(/\s/g,''):'').replace(/pi/g,'π');if(got!==m.exp)console.log(m.i,m.exp,'->',got)}}
