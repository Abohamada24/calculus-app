// node tools/eval2d.js <dir...> : exact/similarity of scan2d on rendered layout cases
const fs=require('fs'),path=require('path');
const A=path.join(__dirname,'..','app','src','main','assets');
const S=require(A+'/scan.js');const S2=require(A+'/scan2d.js');
const t=fs.readFileSync(A+'/scanbank.js','utf8');const bank=S.loadBank(JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)));
function pgm(p){const b=fs.readFileSync(p);let i=0,tok=[];while(tok.length<4){while(b[i]<=32)i++;let s='';while(b[i]>32){s+=String.fromCharCode(b[i]);i++}tok.push(s)}i++;return{w:+tok[1],h:+tok[2],d:new Uint8Array(b.slice(i))}}
function lev(a,b){const m=a.length,n=b.length,d=[];for(let i=0;i<=m;i++){d[i]=[i];}for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]==b[j-1]?0:1));return d[m][n]}
function pick(rs){let b=null;rs.forEach(r=>{if(!b||r.n>b.n)b=r});return b}
const verbose=process.argv.includes('-v');
for(const dir of process.argv.slice(2).filter(x=>x[0]!='-')){const meta=JSON.parse(fs.readFileSync(dir+'/meta.json'));let ex=0,sim=0;const bad=[];
 for(const m of meta){const im=pgm(dir+'/'+String(m.i).padStart(3,'0')+'.pgm');const rs=S2.readImage(im.d,im.w,im.h,bank);const r=pick(rs);const got=r?r.text.replace(/\s/g,''):'';const e=m.exp;
  if(got===e)ex++;else if(bad.length<(verbose?20:3))bad.push([e,got]);sim+=1-lev(got,e)/Math.max(1,e.length)}
 console.log(path.basename(dir).padEnd(18),'exact',ex+'/'+meta.length,'sim',(100*sim/meta.length).toFixed(1)+'%');if(bad.length&&process.argv.includes('-b'))bad.forEach(b=>console.log('   exp',b[0],'\n   got',b[1]))}
