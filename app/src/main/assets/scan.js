/* Printed-expression recognizer (twin of tools/scanlib.py). No network, no native code. */
(function(root){
var G=14;
function otsu(g,n){var h=new Float64Array(256),i;for(i=0;i<n;i++)h[g[i]]++;var tot=n,sm=0;for(i=0;i<256;i++)sm+=i*h[i];var sumB=0,wB=0,mx=0,th=128;for(var t=0;t<256;t++){wB+=h[t];if(wB==0)continue;var wF=tot-wB;if(wF==0)break;sumB+=t*h[t];var mB=sumB/wB,mF=(sm-sumB)/wF;var v=wB*wF*(mB-mF)*(mB-mF);if(v>mx){mx=v;th=t}}return th}
var ALPHA=0;function binarize(gray,W,H){var n=W*H,th=otsu(gray,n),a=new Uint8Array(n);if(ALPHA&&th<200)th=th+(255-th)*ALPHA;var c=0,i;for(i=0;i<n;i++){if(gray[i]<=th){a[i]=1;c++}}if(c/n>0.5){for(i=0;i<n;i++)a[i]=1-a[i]}return a}
function components(a,W,H){var lab=new Int32Array(W*H),par=[0],nl=0,x,y;function find(i){while(par[i]!=i){par[i]=par[par[i]];i=par[i]}return i}
for(y=0;y<H;y++)for(x=0;x<W;x++){var p=y*W+x;if(!a[p])continue;var nb=[];if(x>0&&lab[p-1])nb.push(lab[p-1]);if(y>0){if(lab[p-W])nb.push(lab[p-W]);if(x>0&&lab[p-W-1])nb.push(lab[p-W-1]);if(x<W-1&&lab[p-W+1])nb.push(lab[p-W+1])}
if(!nb.length){nl++;par.push(nl);lab[p]=nl}else{var m=nb[0];for(var k=1;k<nb.length;k++)if(nb[k]<m)m=nb[k];lab[p]=m;for(k=0;k<nb.length;k++){var r1=find(nb[k]),r2=find(m);if(r1!=r2){if(r1<r2)par[r2]=r1;else par[r1]=r2}}}}
var bx={};for(y=0;y<H;y++)for(x=0;x<W;x++){var l=lab[y*W+x];if(!l)continue;l=find(l);var b=bx[l];if(!b)bx[l]=[x,y,x+1,y+1];else{if(x<b[0])b[0]=x;if(y<b[1])b[1]=y;if(x+1>b[2])b[2]=x+1;if(y+1>b[3])b[3]=y+1}}
var out=[];for(var k2 in bx)out.push(bx[k2]);out.sort(function(p,q){for(var i=0;i<4;i++){if(p[i]!=q[i])return p[i]-q[i]}return 0});return out}
function merge(bb){var out=[];for(var i=0;i<bb.length;i++){var b=bb[i];if(out.length){var o=out[out.length-1];var ov=Math.min(b[2],o[2])-b[0];if(b[0]<o[2]-1&&ov>0.5*Math.min(b[2]-b[0],o[2]-o[0])){out[out.length-1]=[Math.min(o[0],b[0]),Math.min(o[1],b[1]),Math.max(o[2],b[2]),Math.max(o[3],b[3])];continue}}out.push(b.slice())}return out}
var WC={};function wmat(s){if(WC[s])return WC[s];var W=[],step=s/G;for(var i=0;i<G;i++){var row=new Float64Array(s),a=i*step,b=(i+1)*step;for(var k=Math.floor(a);k<Math.min(s,Math.ceil(b));k++){row[k]=Math.max(0,Math.min(b,k+1)-Math.max(a,k))/step}W.push(row)}return WC[s]=W}
function feat(a,W,b,lt,lb){var x0=b[0],y0=b[1],x1=b[2],y1=b[3],h=y1-y0,w=x1-x0,s=Math.max(h,w),oy=Math.floor((s-h)/2),ox=Math.floor((s-w)/2);var p=new Float64Array(s*s);for(var y=0;y<h;y++)for(var x=0;x<w;x++)p[(y+oy)*s+x+ox]=a[(y0+y)*W+x0+x];
var M=wmat(s),T=[],i,j,k;for(i=0;i<G;i++){var r=new Float64Array(s);for(k=0;k<s;k++){var wk=M[i][k];if(wk==0)continue;for(j=0;j<s;j++)r[j]+=wk*p[k*s+j]}T.push(r)}
var f=new Float64Array(G*G);for(i=0;i<G;i++)for(j=0;j<G;j++){var sum=0,row=T[i],mj=M[j];for(k=0;k<s;k++)sum+=row[k]*mj[k];f[i*G+j]=sum}
var span=Math.max(1,lb-lt);return{f:f,e:[Math.min(w/h,6)*1.5,((y0+y1)/2-lt)/span*2,h/span*2]}}
function med(a){a=a.slice().sort(function(x,y){return x-y});return a[Math.floor(a.length/2)]}
function lineref(bb){var mh=0;bb.forEach(function(b){mh=Math.max(mh,b[3]-b[1])});var big=bb.filter(function(b){return b[3]-b[1]>=0.6*mh});var lb=med(big.map(function(b){return b[3]}));var hm=med(big.map(function(b){return b[3]-b[1]}));return[lb-hm,lb]}
function segment(gray,W,H){var a=binarize(gray,W,H),bb=components(a,W,H);if(!bb.length)return{a:a,bb:[],ref:[0,0]};var mh=0;bb.forEach(function(b){mh=Math.max(mh,b[3]-b[1])});var keep=bb.filter(function(b){return (b[3]-b[1])*(b[2]-b[0])>=Math.pow(0.06*mh,2)||Math.max(b[3]-b[1],b[2]-b[0])>=0.25*mh});bb=merge(keep);return{a:a,bb:bb,ref:bb.length?lineref(bb):[0,0]}}
function loadBank(d){var bin=typeof atob=='function'?atob(d.v):Buffer.from(d.v,'base64').toString('binary');var n=d.labels.length,L=d.g*d.g,V=new Float64Array(n*L);for(var i=0;i<n*L;i++)V[i]=bin.charCodeAt(i)/255;return{n:n,L:L,V:V,E:d.e,labels:d.labels}}
function classify(bank,f,e){var best=1e18,bi=0;for(var i=0;i<bank.n;i++){var d=0,o=i*bank.L;for(var k=0;k<bank.L;k++){var t=bank.V[o+k]-f[k];d+=t*t}var E=bank.E[i];for(k=0;k<3;k++){var u=E[k]-e[k];d+=4*u*u}if(d<best){best=d;bi=i}}return bank.labels[bi]}
function classifyD(bank,f,e){var b1=1e18,l1='',b2=1e18,l2='';for(var i=0;i<bank.n;i++){var d=0,o=i*bank.L;for(var k=0;k<bank.L;k++){var t=bank.V[o+k]-f[k];d+=t*t}var E=bank.E[i];for(k=0;k<3;k++){var u=E[k]-e[k];d+=4*u*u}d*=PEN[bank.labels[i]]||1;var l=bank.labels[i];if(d<b1){if(l!=l1){b2=b1;l2=l1}b1=d;l1=l}else if(l!=l1&&d<b2){b2=d;l2=l}}return{l:l1,d:b1,l2:l2,d2:b2}}
var PEN={};'abcdefghijklmnopqrstuvw'.split('').forEach(function(c){PEN[c]=('xyztnabcmk'.indexOf(c)>=0)?1.0:1.04});PEN.x=0.98;PEN.y=0.98;
var CAPPEN=1.1;'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function(c){PEN[c]=CAPPEN});
function read(gray,W,H,bank){var sg=segment(gray,W,H),out='';sg.bb.forEach(function(b){var ft=feat(sg.a,W,b,sg.ref[0],sg.ref[1]);out+=classify(bank,ft.f,ft.e)});return out}
function fixup(s){s=s.replace(/\u00f7/g,'/').replace(/sln/g,'sin');var o=s.split(''),n=o.length;for(var i=0;i<n;i++){var c=o[i],p=i?o[i-1]:'',q=i+1<n?s[i+1]:'';if(c=='l'&&q!='n'&&q!='o')o[i]='1';else if((c=='o'||c=='O')&&/[0-9]/.test(p)&&(/[0-9]/.test(q)||['','.',')','+','-','*','/','='].indexOf(q)>=0))o[i]='0'}
var r=o.join('');
r=r.replace(/([A-Za-z0-9)])A(?=[0-9(])/g,'$1^');
if((r.match(/=/g)||[]).length>=2&&r.indexOf(',')<0&&r.indexOf(';')<0){var i=r.indexOf('=');if(i>0&&/[A-Za-z0-9)]/.test(r.charAt(i-1))&&/[0-9(-]/.test(r.charAt(i+1)))r=r.slice(0,i)+'^'+r.slice(i+1)}
if((r.match(/\)/g)||[]).length>(r.match(/\(/g)||[]).length)r=r.replace(/\b([fgh])([a-zA-Z0-9])\)/g,'$1($2)');
return r}
function toGray(rgba,W,H){var g=new Uint8Array(W*H);for(var i=0;i<W*H;i++){g[i]=Math.round(0.299*rgba[4*i]+0.587*rgba[4*i+1]+0.114*rgba[4*i+2])}return g}
root.SCAN={setAlpha:function(v){ALPHA=v},binarize:binarize,feat:feat,classifyD:classifyD,med:med,read:read,fixup:fixup,loadBank:loadBank,toGray:toGray,segment:segment,recognize:function(gray,W,H,bank){return fixup(read(gray,W,H,bank))}};
if(typeof module!='undefined')module.exports=root.SCAN;
})(typeof window!='undefined'?window:globalThis);
