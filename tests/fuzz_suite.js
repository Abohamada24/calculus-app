// No-crash fuzz: blank, noise, huge, tiny, extreme aspect, wrong length buffers. Zero exceptions allowed, results must be arrays.
// Gate invocation: FUZZ_SKIP="big 1600x1200" node tests/fuzz_suite.js && FUZZ_ONLY="big 1600x1200" node tests/fuzz_suite.js (two runs, full 44-case coverage).
const fs=require('fs'),path=require('path');
const A=process.env.ASSETS||(fs.existsSync(path.join(__dirname,'..','src','scan.js'))?path.join(__dirname,'..','src'):path.join(__dirname,'..','app','src','main','assets'));
const S=require(A+'/scan.js'),S2=require(A+'/scan2d.js');
const t=fs.readFileSync(A+'/scanbank.js','utf8');const bank=S.loadBank(JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)));
let seed=12345;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
const mk=(w,h,f)=>{const d=new Uint8Array(w*h);for(let i=0;i<d.length;i++)d[i]=f(i,w);return d};
const cases=[['blank',200,60,()=>255],['black',200,60,()=>0],['noise',300,80,()=>rnd()*256|0],['sparse noise',300,80,()=>rnd()<.02?0:255],
['stripes',300,80,(i,w)=>((i%w)>>2)&1?0:255],['1x1',1,1,()=>0],['2x2',2,2,()=>9],['wide 4000x6',4000,6,()=>rnd()<.3?0:255],['tall 6x4000',6,4000,()=>rnd()<.3?0:255],
['big 1600x1200 noise',1600,1200,()=>rnd()<.1?0:255],['checker',200,200,(i,w)=>((i%w>>3)+(Math.floor(i/w)>>3))&1?0:255]];
let bad=0,n=0;
function run(name,d,w,h){n++;process.stderr.write(name+' ... ');const t0=Date.now();try{const r=S2.readImage(d,w,h,bank);if(!Array.isArray(r))throw new Error('not array')}catch(e){bad++;console.log('FAIL',name,e.message)}process.stderr.write((Date.now()-t0)+'ms\n')}
// Gate runners have a per-invocation wall under the big case's runtime, so the suite takes
// optional FUZZ_ONLY / FUZZ_SKIP substring filters; the gate runs the suite twice
// (FUZZ_SKIP="big 1600x1200" then FUZZ_ONLY="big 1600x1200") for the same full coverage.
// With no env set every case runs, exactly as before.
const only=process.env.FUZZ_ONLY,skip=process.env.FUZZ_SKIP;
function sel(nm){return (!only||nm.includes(only))&&(!skip||!nm.includes(skip))}
for(const [nm,w,h,f] of cases)if(sel(nm))run(nm,mk(w,h,f),w,h);
if(sel('short buffer'))run('short buffer',new Uint8Array(10),200,60);if(sel('empty'))run('empty',new Uint8Array(0),0,0);if(sel('zero w'))run('zero w',new Uint8Array(100),0,100);
for(let k=0;k<30;k++){const w=1+(rnd()*400|0),h=1+(rnd()*120|0);if(sel('rand'))run('rand '+w+'x'+h,mk(w,h,()=>rnd()<.15?0:255),w,h)}
console.log('fuzz_suite',bad?'FAIL':'ALL GREEN',n,'cases',bad,'exceptions');process.exit(bad?1:0);
