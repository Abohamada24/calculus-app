// The reader must run where the app runs: a WebView has no node globals (process, require, Buffer, module).
// Loads the shipped files in a bare vm context and reads a generated set. Any ReferenceError fails the test.
const fs=require('fs'),vm=require('vm'),path=require('path');
const A=process.env.ASSETS||path.join(__dirname,'..','app','src','main','assets');
const dir=process.argv[2],floor=+(process.argv[3]||0);
const ctx={Math,Array,Object,String,Number,Uint8Array,Uint8ClampedArray,Int32Array,Float32Array,Float64Array,Uint32Array,Uint16Array,Int16Array,Int8Array,JSON,RegExp,Date,Error,isNaN,isFinite,parseInt,parseFloat,atob:s=>Buffer.from(s,'base64').toString('binary')};
ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);
for(const f of ['scan.js','scanwords.js','scan2d.js','scanbank.js'])vm.runInContext(fs.readFileSync(path.join(A,f),'utf8'),ctx,{filename:f});
function pgm(p){const b=fs.readFileSync(p);let i=0,t=[];while(t.length<4){while(b[i]<=32)i++;let s='';while(b[i]>32){s+=String.fromCharCode(b[i]);i++}t.push(s)}i++;return{w:+t[1],h:+t[2],d:b.subarray(i)}}
const bank=ctx.SCAN.loadBank(ctx.SCANBANK);const meta=JSON.parse(fs.readFileSync(dir+'/meta.json'));let ok=0,ex=0;
for(const m of meta){const im=pgm(dir+'/'+String(m.i).padStart(3,'0')+'.pgm');try{const rs=ctx.SCAN2D.readImage(im.d,im.w,im.h,bank);let b=null;rs.forEach(r=>{if(!b||r.n>b.n)b=r});if(b&&b.text.replace(/\s/g,'')===m.exp)ok++}catch(e){ex++;console.log('EXCEPTION',e.message)}}
console.log('browser-context read',ok+'/'+meta.length,'exceptions',ex);process.exit(ex||ok<floor?1:0)
