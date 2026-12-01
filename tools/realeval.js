// node tools/realeval.js cropsdir : runs the app-path reader (scan2d.readImage) on PNG->gray crops listed in meta.json; prints JSON [{id,exp,got}]
const fs=require('fs'),path=require('path'),cp=require('child_process');
const A=process.env.ASSETS||path.join(__dirname,'..','app','src','main','assets');
const S=require(A+'/scan.js');const S2=require(A+'/scan2d.js');
const t=fs.readFileSync(A+'/scanbank.js','utf8');const bank=S.loadBank(JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)));
const dir=process.argv[2],meta=JSON.parse(fs.readFileSync(dir+'/meta.json'));const out=[];
function pgm(p){const b=fs.readFileSync(p);let i=0,tok=[];while(tok.length<4){while(b[i]<=32)i++;let s='';while(b[i]>32){s+=String.fromCharCode(b[i]);i++}tok.push(s)}i++;return{w:+tok[1],h:+tok[2],d:new Uint8Array(b.slice(i))}}
for(const m of meta){const p=dir+'/'+m.file.replace(/\.png$/,'.pgm');const im=pgm(p);let rs=[];try{rs=S2.readImage(im.d,im.w,im.h,bank)}catch(e){}
 let b=null;rs.forEach(r=>{if(!b||r.n>b.n)b=r});out.push({id:m.id,exp:m.exp,got:b?b.text:''})}
console.log(JSON.stringify(out));
