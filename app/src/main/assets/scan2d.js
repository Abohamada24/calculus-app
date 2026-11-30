/* 2D layout reader on top of scan.js: fractions, roots, exponents, function names, text bands. No network. */
(function(root){
var S=root.SCAN||require('./scan.js');
var WORDS=null;function word(ctx,it){if(!WORDS){var d=root.SCANWORDS;if(!d&&typeof require!=='undefined'){try{var fs=require('fs'),t=fs.readFileSync(__dirname+'/scanwords.js','utf8');d=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}catch(e){}}if(!d)return null;var b=typeof atob==='function'?atob(d.v):Buffer.from(d.v,'base64').toString('binary');WORDS={v:new Uint8Array(b.length),labels:d.labels,r:d.r};for(var i=0;i<b.length;i++)WORDS.v[i]=b.charCodeAt(i)}var D=WORDS;var maxrun=0;for(var ry=it.b[1];ry<it.b[3];ry++){var run=0;for(var rx=it.b[0];rx<it.b[2];rx++){if(ctx.lab[ry*ctx.W+rx]===it.id){run++;if(run>maxrun)maxrun=run}else run=0}}if(maxrun>0.85*W_(it))return null;var f=mkFeat(ctx,it,it.b[1],it.b[3]).f,ar=W_(it)/H_(it),best=1e9,l='';for(var j=0;j<D.labels.length;j++){if(Math.abs(Math.log(ar/D.r[j]))>.2)continue;var z=0;for(var k=0;k<f.length;k++){var q=f[k]-D.v[j*f.length+k]/255;z+=q*q}z+=8*Math.pow(Math.log(ar/D.r[j]),2);if(z<best){best=z;l=D.labels[j]}}return {l:l,d:best}}
var MK={sqrt:'\uE000',root:'\uE001'};
function label(a,W,H){var lab=new Int32Array(W*H),par=[0],nl=0,x,y;function find(i){while(par[i]!=i){par[i]=par[par[i]];i=par[i]}return i}
for(y=0;y<H;y++)for(x=0;x<W;x++){var p=y*W+x;if(!a[p])continue;var nb=[];if(x>0&&lab[p-1])nb.push(lab[p-1]);if(y>0){if(lab[p-W])nb.push(lab[p-W]);if(x>0&&lab[p-W-1])nb.push(lab[p-W-1]);if(x<W-1&&lab[p-W+1])nb.push(lab[p-W+1])}
if(!nb.length){nl++;par.push(nl);lab[p]=nl}else{var m=nb[0];for(var k=1;k<nb.length;k++)if(nb[k]<m)m=nb[k];lab[p]=m;for(k=0;k<nb.length;k++){var r1=find(nb[k]),r2=find(m);if(r1!=r2){if(r1<r2)par[r2]=r1;else par[r1]=r2}}}}
var bx={};for(y=0;y<H;y++)for(x=0;x<W;x++){var l=lab[y*W+x];if(!l)continue;l=find(l);lab[y*W+x]=l;var b=bx[l];if(!b)bx[l]={id:l,b:[x,y,x+1,y+1],area:1};else{var q=b.b;if(x<q[0])q[0]=x;if(y<q[1])q[1]=y;if(x+1>q[2])q[2]=x+1;if(y+1>q[3])q[3]=y+1;b.area++}}
var out=[];for(var k2 in bx)out.push(bx[k2]);return{lab:lab,items:out}}
function W_(it){return it.b[2]-it.b[0]}function H_(it){return it.b[3]-it.b[1]}
function cx(it){return(it.b[0]+it.b[2])/2}function cy(it){return(it.b[1]+it.b[3])/2}
function union(its){var b=[1e9,1e9,-1e9,-1e9],ids=[],ar=0;its.forEach(function(t){b[0]=Math.min(b[0],t.b[0]);b[1]=Math.min(b[1],t.b[1]);b[2]=Math.max(b[2],t.b[2]);b[3]=Math.max(b[3],t.b[3]);ids=ids.concat(t.ids||[t.id]);ar+=t.area});return{b:b,ids:ids,area:ar}}
function isBar(t){return !t.text&&W_(t)>=2.2*H_(t)&&H_(t)<=Math.max(4,0.18*W_(t))}
function inside(o,c,tol){return o.b[0]>=c.b[0]-tol&&o.b[2]<=c.b[2]+tol&&o.b[1]>=c.b[1]-tol&&o.b[3]<=c.b[3]+tol}
function Ctx(bank,lab,W,H){this.bank=bank;this.lab=lab;this.W=W;this.H=H;this.n=0;this.sum=0}
function toSet(ids){var o={};ids.forEach(function(i){o[i]=1});return o}
function mkFeat(ctx,it,lt,lb){var b=it.b,w=b[2]-b[0],h=b[3]-b[1],sub=new Uint8Array(w*h),set=it.set||(it.set=toSet(it.ids||[it.id])),lab=ctx.lab,W=ctx.W;
 for(var y=0;y<h;y++)for(var x=0;x<w;x++){var l=lab[(b[1]+y)*W+b[0]+x];if(l&&set[l])sub[y*w+x]=1}
 return S.feat(sub,w,[0,0,w,h],lt-b[1],lb-b[1])}
function parenKind(ctx,it){var b=it.b,w=b[2]-b[0],h=b[3]-b[1],set=it.set||(it.set=toSet(it.ids||[it.id])),lab=ctx.lab,W=ctx.W;
 function rowx(y){var s=0,c=0;for(var x=0;x<w;x++){var l=lab[(b[1]+y)*W+b[0]+x];if(l&&set[l]){s+=x;c++}}return c?s/c:w/2}
 var k=Math.max(1,Math.floor(h*0.12)),top=0,mid=0,bot=0,i;for(i=0;i<k;i++){top+=rowx(i);bot+=rowx(h-1-i)}top/=k;bot/=k;var m0=Math.floor(h/2);for(i=-k;i<=k;i++)mid+=rowx(Math.max(0,Math.min(h-1,m0+i)));mid/=(2*k+1);
 var ends=(top+bot)/2;if(Math.abs(mid-ends)<0.12*Math.max(2,w))return'|';return mid<ends?'(':')'}
function refOf(its){var g=its.filter(function(t){return !isBar(t)&&W_(t)>0.38*H_(t)});if(!g.length)g=its.filter(function(t){return !t.text});if(!g.length)g=its.slice();if(!g.length)return null;
 var mh=0;g.forEach(function(t){mh=Math.max(mh,H_(t))});var big=g.filter(function(t){return H_(t)>=0.6*mh});var bots=big.map(function(t){return t.b[3]}),hs=big.map(function(t){return H_(t)});
 var lb=S.med(bots),hm=S.med(hs);return{lt:lb-hm,lb:lb,h:hm}}
function radicalShape(ctx,c){var b=c.b,w=W_(c),h=H_(c),best=0;for(var y=b[1];y<Math.min(b[3],b[1]+Math.max(2,Math.ceil(.18*h)));y++){var n=0;for(var x=b[0];x<b[2];x++)if(ctx.lab[y*ctx.W+x]===c.id)n++;best=Math.max(best,n)}var ink=0;for(var y2=b[1]+Math.floor(.45*h);y2<b[3];y2++)for(var x2=b[0];x2<Math.min(b[2],b[0]+Math.ceil(.3*w));x2++)if(ctx.lab[y2*ctx.W+x2]===c.id)ink++;return ink>=.012*h*Math.min(w,2*h)}
function parse(ctx,items,depth){
 if(!items.length)return'';
 if(depth>12)return'';
 var its=items.slice();
 var cont=[];
 its.forEach(function(c){if(c.text||W_(c)<8||H_(c)<8)return;var n=0;its.forEach(function(o){if(o!==c&&inside(o,c,2)&&(W_(o)>1||H_(o)>1))n++});
  var fill=c.area/(W_(c)*H_(c));if(n>=1&&fill<0.45&&radicalShape(ctx,c))cont.push(c)});
 cont=cont.filter(function(c){return !cont.some(function(d){return d!==c&&inside(c,d,1)})});
 cont.forEach(function(c){var inn=its.filter(function(o){return o!==c&&(inside(o,c,2)||(!isBar(o)&&o.b[0]>=c.b[0]-2&&o.b[2]<=c.b[2]+2&&o.b[1]>=c.b[1]-2&&o.b[3]<=c.b[3]+.18*H_(c)))});
  var rest=its.filter(function(o){return o!==c&&inn.indexOf(o)<0});
  var rad=parse(ctx,inn,depth+1);
  var idx=null,Hc=H_(c);
  if(inn.length>1){var lowx=1e9;inn.forEach(function(o){if(!o.text&&cy(o)>=c.b[1]+0.45*Hc)lowx=Math.min(lowx,o.b[0])});
   inn.forEach(function(o){if(o.text)return;if(H_(o)<=0.7*Hc&&cy(o)<c.b[1]+0.45*Hc&&o.b[0]<=c.b[0]+0.3*Hc&&o.b[2]<=c.b[0]+0.8*Hc&&(lowx>=1e9||o.b[2]<=lowx+0.15*Hc)){(idx=idx||[]).push(o)}});
   if(idx&&idx.length===inn.length)idx=null;if(idx){var iset=idx.slice();inn=inn.filter(function(o){return iset.indexOf(o)<0});rad=parse(ctx,inn,depth+1)}}
  if(!idx)rest.forEach(function(o){if(o.text||cont.some(function(q){return q!==c&&(q===o||inside(o,q,1))})||rest.some(function(q){return q!==o&&inside(q,o,1)}))return;if(H_(o)<0.7*Hc&&cy(o)>c.b[1]-0.3*Hc&&cy(o)<c.b[1]+0.5*Hc&&cx(o)<=c.b[0]+0.5*Hc&&o.b[2]>=c.b[0]-0.3*Hc&&o.b[0]>=c.b[0]-1.5*Hc){(idx=idx||[]).push(o)}});
  var tok;if(idx){idx.forEach(function(o){var ri=rest.indexOf(o);if(ri>=0)rest.splice(ri,1)});var iv=parse(ctx,idx,depth+1);tok={b:union([c].concat(idx)).b,ids:[],area:1,text:(iv==='2'?MK.sqrt+'('+rad+')':MK.root+'('+rad+','+iv+')')}}
  else tok={b:c.b.slice(),ids:[],area:1,text:MK.sqrt+'('+rad+')'};
  its=rest.concat([tok])});
 var refH=(refOf(its)||{h:10}).h,best=null;
 its.forEach(function(bar){if(!isBar(bar)||W_(bar)<0.12*refH)return;var above=[],below=[];var bT=bar.b[1],bB=bar.b[3];if(H_(bar)>5){var cov=[],yy,xx;for(yy=bT;yy<bB;yy++){var nn=0;for(xx=bar.b[0];xx<bar.b[2];xx++)if(ctx.lab[yy*ctx.W+xx]===bar.id)nn++;cov.push(nn)}var r0=-1,r1=-1;for(yy=0;yy<cov.length;yy++)if(cov[yy]>=0.8*W_(bar)){if(r0<0)r0=yy;r1=yy}if(r0>=0){bT=bar.b[1]+r0;bB=bar.b[1]+r1+1}}
  its.forEach(function(o){if(o===bar)return;var x=cx(o);if(x<bar.b[0]-1||x>bar.b[2]+1)return;if(o.b[3]<=bT+Math.max(1,0.45*H_(o))&&bT-o.b[3]<2.2*refH)above.push(o);else if(o.b[1]>=bB-Math.max(1,0.45*H_(o))&&o.b[1]-bB<2.2*refH)below.push(o)});
  if(above.length&&below.length){var mw=0;above.concat(below).forEach(function(o){mw=Math.max(mw,W_(o))});if(W_(bar)>=0.8*mw&&(!best||W_(bar)>W_(best.bar)))best={bar:bar,above:above,below:below,bT:bT,bB:bB}}});
 if(best){var bar=best.bar,bT=best.bT,bB=best.bB,left=[],right=[],num=[],den=[];
  its.forEach(function(o){if(o===bar)return;var x=cx(o);if(x<bar.b[0]-1)left.push(o);else if(x>bar.b[2]+1)right.push(o);else if(cy(o)<(bT+bB)/2)num.push(o);else den.push(o)});
  var fr='(('+parse(ctx,num,depth+1)+')/('+parse(ctx,den,depth+1)+'))';
  var ls=parse(ctx,left,depth+1),rs=parse(ctx,right,depth+1);return ls+fr+rs}
 return linear(ctx,its,depth)}
function linear(ctx,its,depth){
 its=its.slice().sort(function(p,q){return p.b[0]-q.b[0]||p.b[1]-q.b[1]});
 var out=[],i,j;
 for(i=0;i<its.length;i++){var a=its[i];
  if(!a.text&&isBar(a)){var k=-1;for(j=i+1;j<its.length&&j<i+4;j++){var o=its[j];if(!o.text&&isBar(o)&&Math.abs(W_(o)-W_(a))<=0.35*Math.max(W_(a),W_(o))&&Math.abs(o.b[0]-a.b[0])<=0.3*W_(a)){var gap=o.b[1]>=a.b[3]?o.b[1]-a.b[3]:a.b[1]-o.b[3];if(gap<=Math.max(2.2*Math.max(H_(a),H_(o))+2,0.3*(refOf(its)||{h:10}).h)){k=j;break}}}
   if(k>=0){var u=union([a,its[k]]);u.eq=true;its.splice(k,1);out.push(u);continue}}
  out.push(a)}
 its=out;
 var ref=refOf(its);if(!ref){var tx='';its.forEach(function(t){if(t.text)tx+=t.text});return tx}
 var res=[];for(i=0;i<its.length;i++){var d=its[i];
  if(!d.text&&!d.eq&&W_(d)<=0.35*ref.h&&H_(d)<=0.35*ref.h&&(!d._c||d._c.l.length===1)){var n=its[i+1];if(n&&!n.text&&!isBar(n)&&H_(n)>=0.45*ref.h&&d.b[3]<=n.b[1]+1&&n.b[1]-d.b[3]<0.35*ref.h&&Math.abs(cx(d)-cx(n))<0.6*Math.max(W_(n),4)){var u2=union([d,n]);its.splice(i+1,1);res.push(u2);continue}
   var pv=res.length?res[res.length-1]:null;if(pv&&!pv.text&&!isBar(pv)&&H_(pv)>=0.45*ref.h&&d.b[3]<=pv.b[1]+1&&pv.b[1]-d.b[3]<0.35*ref.h&&Math.abs(cx(d)-cx(pv))<0.7*Math.max(W_(pv),4)){res[res.length-1]=union([pv,d]);continue}}
  res.push(d)}
 its=res;
 var H=ref.h,toks=[],localH=S.med(its.filter(function(t){return !t.text&&!isBar(t)&&W_(t)>.38*H_(t)&&W_(t)<1.8*H_(t)}).map(H_))||H;
 its.forEach(function(it){if(it.text||it.eq||it._c)return;var w=W_(it),h=H_(it);
  if(h>=1.45*localH&&w<0.5*h){var pk=parenKind(ctx,it);it._c={l:pk==='|'?'1':pk,d:0,paren:true}}
  else{var ft=mkFeat(ctx,it,ref.lt,ref.lb);it._c=S.classifyD(ctx.bank,ft.f,ft.e)}});
 var DESC=/^[ypgqj,;]$/;
 var rr=its.filter(function(t){return !t.text&&!t.eq&&!isBar(t)&&!(t._c&&t._c.paren)}),mxs=rr.map(H_).sort(function(a,b){return a-b}),maxH=mxs.length?mxs[mxs.length-1]:ref.h;
 function eb(t){return t.b[3]-(t._c&&DESC.test(t._c.l)?0.3*H_(t):0)}
 var tolb=Math.max(2,0.12*maxH),bins={},lbaseline=ref.lb;
 rr.forEach(function(t){if(H_(t)<0.3*maxH)return;var k=Math.round(eb(t)/tolb);bins[k]=(bins[k]||0)+1;});
 var bk=null,tot=0;Object.keys(bins).forEach(function(k){tot+=bins[k]});Object.keys(bins).sort(function(a,b){return b-a}).forEach(function(k){if(bk===null&&bins[k]>=Math.max(1,0.3*tot))bk=k});
 if(bk!==null)lbaseline=+bk*tolb;var first=rr.slice().sort(function(a,b){return a.b[0]-b.b[0]})[0];if(first&&eb(first)>lbaseline+.35*maxH)lbaseline=eb(first);
 var onb=rr.filter(function(t){return H_(t)>=0.3*maxH&&Math.abs(eb(t)-lbaseline)<=1.3*tolb});if(!onb.length)onb=rr;
 var hx=0;onb.forEach(function(t){hx=Math.max(hx,lbaseline-t.b[1])});if(hx<=0)hx=S.med(onb.map(H_));
 function raised(t,nx){if(t.text||t.eq||(t._c&&/^[+*=,.]$/.test(t._c.l))||eb(t)>=lbaseline-0.3*hx)return false;if(isBar(t))return !!nx&&!isBar(nx)&&!nx.text&&cy(t)<lbaseline-0.45*hx&&cy(nx)<lbaseline-0.6*hx;return cy(t)<lbaseline-0.6*hx}
 function raisedTok(t){return t.text||t.eq?false:(cy(t)<lbaseline-0.45*hx&&eb(t)<lbaseline-0.2*hx)}
 for(i=0;i<its.length;i++){var t=its[i];
  if(toks.length&&raised(t,its[i+1])){var grp=[t];while(i+1<its.length&&raisedTok(its[i+1])){grp.push(its[i+1]);i++}
   toks[toks.length-1].sup=parse(ctx,grp,depth+1);continue}
  toks.push({it:t})}
 var s='';
 for(i=0;i<toks.length;i++){var tk=toks[i],it=tk.it,g;
  if(it.text)g=it.text;
  else if(it.eq)g='=';
  else{var w=W_(it),h=H_(it);
   if(it._c&&it._c.paren){g=it._c.l}
   else{var c=it._c;g=c.l;ctx.n++;ctx.sum+=c.d}}
  s+=g;if(tk.sup!==undefined)s+='^('+tk.sup+')'}
 return s}
function finish(s){
 s=s.replace(/\u00f7/g,'/');
 var prot=[];s=s.replace(/[\uE000\uE001]/g,function(m){prot.push(m);return'#'});
 var o=s.split(''),n=o.length,i;
 for(i=0;i<n;i++){var c=o[i],p=i?o[i-1]:'',q=i+1<n?s[i+1]:'';
  if(c=='l'&&q!='n'&&q!='o')o[i]='1';else if(c=='1'&&q=='n')o[i]='l';else if(c=='o'&&/[0-9]/.test(p)&&(/[0-9]/.test(q)||['','.',')','+','-','*','/','=','^'].indexOf(q)>=0))o[i]='0'}
 s=o.join('');var k=0;
 s=s.replace(/#/g,function(){return prot[k++]});
 s=s.replace(/sln/g,'sin').replace(/s1n/g,'sin').replace(/c0s/g,'cos').replace(/π/g,'pi');
 s=s.replace(/arcs1n|arcsln/g,'arcsin');
 return s}
function splitTop(s){var d=0,o=[],c='';for(var i=0;i<s.length;i++){var ch=s[i];if(ch=='(')d++;else if(ch==')')d--;if(ch==','&&d==0){o.push(c);c=''}else c+=ch}o.push(c);return o}
function conv(t){var out='',i=0;while(i<t.length){var c=t[i];if(c==MK.sqrt||c==MK.root){var isRoot=c==MK.root,j=i+1;if(t[j]!='('){out+=c;i++;continue}var d=0,k=j;for(;k<t.length;k++){if(t[k]=='(')d++;else if(t[k]==')'){d--;if(d==0)break}}
   var inner=t.slice(j+1,k);if(isRoot){var cs=splitTop(inner);out+='root('+conv(cs[0])+','+conv(cs.slice(1).join(','))+')'}else out+='sqrt('+conv(inner)+')';i=k+1}else{out+=c;i++}}return out}
function engine(s){s=conv(s);return s.replace(/(arcsin|arccos|arctan|sin|cos|tan|ln|log)([a-z0-9]+(?:\^\([^()]*\))?)/g,function(_,f,a){return f+'('+a+')'})}
function hasBar(S_){var xs=S_.map(function(u){return u.b[2]}),x0=S_.map(function(u){return u.b[0]});var span=Math.max.apply(null,xs)-Math.min.apply(null,x0);return S_.some(function(t){return isBar(t)&&W_(t)>=6&&W_(t)>=0.4*span})}
function xr(S_){return[Math.min.apply(null,S_.map(function(u){return u.b[0]})),Math.max.apply(null,S_.map(function(u){return u.b[2]}))]}
function bands(items,W,H){
 var rows=new Int32Array(H);items.forEach(function(t){for(var y=t.b[1];y<t.b[3];y++)rows[y]=1});
 var bs=[],y=0;while(y<H){if(rows[y]){var y0=y;while(y<H&&rows[y])y++;bs.push([y0,y])}else y++}
 var sets=bs.map(function(b){return items.filter(function(t){return cy(t)>=b[0]&&cy(t)<b[1]})});
 var changed=true;
 while(changed){changed=false;for(var i=0;i+1<bs.length;i++){var A=sets[i],B=sets[i+1];if(!A.length||!B.length)continue;var gap=bs[i+1][0]-bs[i][1];
  var hA=bs[i][1]-bs[i][0],hB=bs[i+1][1]-bs[i+1][0];var merge=false;
  [[A,B],[B,A]].forEach(function(pr){var P=pr[0],Q=pr[1];if(merge||!hasBar(P))return;var qr=xr(Q);P.forEach(function(br){if(!isBar(br)||W_(br)<6)return;var ov=Math.min(br.b[2],qr[1])-Math.max(br.b[0],qr[0]);if(ov>=0.5*(qr[1]-qr[0])&&gap<=Math.max(hA,hB,10)+3)merge=true})});
  if(!merge){var small=hA<hB?A:B,big=hA<hB?B:A,smh=Math.min(hA,hB),bgh=Math.max(hA,hB),sr=xr(small),br=xr(big);if(smh<.9*bgh&&gap<.7*bgh&&sr[0]<=br[1]+.5*bgh&&sr[1]>=br[0]-.5*bgh)merge=true}
  if(merge){bs.splice(i,2,[bs[i][0],bs[i+1][1]]);sets.splice(i,2,A.concat(B));changed=true;break}}}
 return bs.map(function(b,i){return{y0:b[0],y1:b[1],items:sets[i]}}).filter(function(b){return b.items.length})}
function readImage(gray,W,H,bank,opt){opt=opt||{};
 var a=S.binarize(gray,W,H),cuts=[];
 // Separate a long fraction rule when low-resolution print joins it to brackets.
 for(var yy=2;yy<H-2;yy++){var xx=0;while(xx<W){if(!a[yy*W+xx]){xx++;continue}var st=xx;while(xx<W&&a[yy*W+xx])xx++;var en=xx;if(en-st<0.65*W)continue;var top=yy,bot=yy+1;while(bot<H&&bot-yy<Math.max(3,0.012*W)){var n=0;for(var z=st;z<en;z++)n+=a[bot*W+z]?1:0;if(n<0.8*(en-st))break;bot++}if(top<0.1*H||bot>0.9*H)continue;cuts.push([st,top,en,bot]);for(var y2=Math.max(0,top-1);y2<Math.min(H,bot+1);y2++)for(var x2=st;x2<en;x2++)a[y2*W+x2]=0;yy=bot;}}
 // Remove isolated faint specks near the cut rule.
 var L=label(a,W,H);cuts.forEach(function(b){L.items.push({id:-1,b:b,area:(b[2]-b[0])*(b[3]-b[1]),_rule:true})});var items=L.items.filter(function(t){return t.area>=3&&!(W_(t)<2&&H_(t)<2)});
 // Recover a glyph fused to a thick fraction rule (small print index touching the bar).
 var fused=[];items.forEach(function(br){if(!isBar(br)||H_(br)<=Math.max(4,0.1*W_(br)))return;var cov=[],y,x;for(y=br.b[1];y<br.b[3];y++){var n=0;for(x=br.b[0];x<br.b[2];x++)if(L.lab[y*W+x]===br.id)n++;cov.push(n)}var r0=-1,r1=-1;for(y=0;y<cov.length;y++)if(cov[y]>=0.8*W_(br)){if(r0<0)r0=y;r1=y}if(r0<0||r1-r0+1>=H_(br)-1)return;if(items.some(function(o){return o!==br&&inside(o,br,2)&&o.b[1]>br.b[1]+r1+1}))return;
 for(y=br.b[1]+Math.max(0,r0-1);y<=Math.min(br.b[3]-1,br.b[1]+r1+1);y++)for(x=br.b[0];x<br.b[2];x++)if(L.lab[y*W+x]===br.id)a[y*W+x]=0;fused.push([br.b[0],br.b[1]+r0,br.b[2],br.b[1]+r1+1])});
 if(fused.length){L=label(a,W,H);cuts=cuts.concat(fused);cuts.forEach(function(b){L.items.push({id:-1,b:b,area:(b[2]-b[0])*(b[3]-b[1]),_rule:true})});items=L.items.filter(function(t){return t.area>=3&&!(W_(t)<2&&H_(t)<2)})}
 var res=[];if(!items.length)return res;
 if(opt.box){var bx=opt.box;items=items.filter(function(t){return cx(t)>=bx[0]&&cx(t)<bx[2]&&cy(t)>=bx[1]&&cy(t)<bx[3]})}
 var localRules=[],baseh=S.med(items.filter(function(t){return !t._rule&&W_(t)>.4*H_(t)&&W_(t)<2*H_(t)}).map(H_))||20;
 items.forEach(function(c){var w=W_(c),h=H_(c);if(c._rule||h<1.55*baseh||h<1.8*w||h>4.5*w)return;var candidates=[];for(var y=c.b[1]+Math.ceil(.3*h);y<c.b[3]-.3*h;y++){var n=0;for(var x=c.b[0];x<c.b[2];x++)if(L.lab[y*W+x]===c.id)n++;if(n>.9*w)candidates.push(y)}if(!candidates.length)return;var mid=candidates[Math.floor(candidates.length/2)],yy0=mid,yy1=mid+1;while(candidates.indexOf(yy0-1)>=0)yy0--;while(candidates.indexOf(yy1)>=0)yy1++;if(yy1-yy0>.1*h)return;
 for(var y=Math.max(c.b[1],yy0-1);y<Math.min(c.b[3],yy1+1);y++)for(var x=c.b[0];x<c.b[2];x++)if(L.lab[y*W+x]===c.id)a[y*W+x]=0;localRules.push([c.b[0],yy0,c.b[2],yy1]);});
 if(localRules.length){L=label(a,W,H);cuts=cuts.concat(localRules);cuts.forEach(function(b){L.items.push({id:-1,b:b,area:(b[2]-b[0])*(b[3]-b[1]),_rule:true})});items=L.items.filter(function(t){return t.area>=3});if(opt.box){var bbx=opt.box;items=items.filter(function(t){return cx(t)>=bbx[0]&&cx(t)<bbx[2]&&cy(t)>=bbx[1]&&cy(t)<bbx[3]})}}
 // Recover print touching a radical roof without treating the roof as a glyph.
 var recovered=[];items.forEach(function(c){var h=H_(c),w=W_(c);if(c._rule||h<10||w<0.8*h||c.area/(w*h)>0.5)return;var inn=items.filter(function(o){return o!==c&&inside(o,c,2)});if(!inn.length)return;
 if(inn.some(function(o){return W_(o)>H_(o)&&o.area/(W_(o)*H_(o))<0.4&&items.some(function(q){return q!==o&&q!==c&&inside(q,o,1)})}))return;
 var x0=Math.round(c.b[0]+0.62*h),y0=c.b[1]+Math.max(2,Math.round(0.12*h));if(x0>=c.b[2])return;var ww=c.b[2]-x0,hh=c.b[3]-y0,sub=new Uint8Array(ww*hh);for(var y=y0;y<c.b[3];y++)for(var x=x0;x<c.b[2];x++)if(L.lab[y*W+x]===c.id)sub[(y-y0)*ww+x-x0]=1;
 var seg=label(sub,ww,hh);seg.items.forEach(function(o){if(o.area<4||H_(o)<0.32*h||W_(o)<0.12*h)return;var id=L.items.length+recovered.length+10000,b=o.b.map(function(v,i){return v+(i%2?y0:x0)});var nr={id:id,b:b,area:o.area};recovered.push(nr);for(var y=o.b[1];y<o.b[3];y++)for(var x=o.b[0];x<o.b[2];x++)if(seg.lab[y*ww+x]===o.id)L.lab[(y+y0)*W+x+x0]=id;});});items=items.concat(recovered);
 var ctx=new Ctx(bank,L.lab,W,H);
 // Split touching ordinary glyphs at narrow vertical necks. Container rules stay intact.
 var base=(refOf(items)||{h:20});var split=[];
 items.forEach(function(it){var w=W_(it),h=H_(it);var dotbody=items.some(function(o){return o!==it&&o.b[3]<=it.b[1]+1&&it.b[1]-o.b[3]<.4*h&&W_(o)<.6*h&&H_(o)<.6*h&&Math.abs(cx(o)-cx(it))<.4*w});if(dotbody){split.push(it);return}var enclosed=items.some(function(o){return o!==it&&inside(o,it,1)});if(!enclosed&&!isBar(it)&&w>1.05*h&&h>6&&h<1.5*base.h){var wd=word(ctx,it);if(wd&&wd.d<15){it._c=wd;split.push(it);return}}if(it._rule||w<1.4*h||w>6*h||h<0.35*base.h||h>1.5*base.h||isBar(it)){split.push(it);return}
 var contains=items.some(function(o){return o!==it&&inside(o,it,1)});if(contains){split.push(it);return}
 var xs=[],minw=Math.max(2,Math.round(h*0.16));for(var x=it.b[0];x<it.b[2];x++){var n=0;for(var y=it.b[1];y<it.b[3];y++)if(L.lab[y*W+x]===it.id)n++;xs.push(n)}
 var cuts=[0];for(var x=minw;x<w-minw;x++){if(xs[x]<=Math.max(1,0.3*h)&&xs[x]<=xs[x-1]&&xs[x]<=xs[x+1]){if(x-cuts[cuts.length-1]>=minw)cuts.push(x)}}cuts.push(w);if(cuts.length<3){split.push(it);return}
 function sub(l,r){var y0=it.b[3],y1=it.b[1];for(var y=it.b[1];y<it.b[3];y++)for(var x=it.b[0]+l;x<it.b[0]+r;x++)if(L.lab[y*W+x]===it.id){y0=Math.min(y0,y);y1=Math.max(y1,y+1)}return{b:[it.b[0]+l,y0,it.b[0]+r,y1],ids:[it.id],area:1}}
 var dp=[{score:0,parts:[]}];for(var j=1;j<cuts.length;j++){var best=null;for(var k=0;k<j;k++){if(!dp[k])continue;var q=sub(cuts[k],cuts[j]);if(H_(q)<2||W_(q)<2)continue;var f=mkFeat(ctx,q,it.b[3]-Math.min(h,0.6*base.h),it.b[3]),c=S.classifyD(bank,f.f,f.e);var sc=dp[k].score+(c.d+2)*W_(q)/w;if(!best||sc<best.score)best={score:sc,parts:dp[k].parts.concat([q])}}dp[j]=best}
 var end=dp[dp.length-1];if(end&&end.parts.length>1)split=split.concat(end.parts);else split.push(it)
 });
 // Rejoin glyph fragments separated by a hairline gap (small-print italic 5 flag, loose dots).
 var used={},mrg={};
 split.forEach(function(p,pi){if(p._rule||isBar(p))return;
  var best=null;
  split.forEach(function(o,oi){if(oi===pi||o._rule||isBar(o))return;if(H_(o)>0.85*H_(p)||W_(o)>1.1*W_(p))return;
   var ox=Math.min(o.b[2],p.b[2])-Math.max(o.b[0],p.b[0]);if(ox<0.5*W_(o))return;
   var vg=o.b[3]<=p.b[1]?p.b[1]-o.b[3]:(p.b[3]<=o.b[1]?o.b[1]-p.b[3]:-2);if(vg>Math.max(2,0.15*H_(p)))return;
   var u=union([p,o]);if(H_(u)>1.8*base.h||H_(u)>2.2*W_(u))return;
   var fu=mkFeat(ctx,u,u.b[3]-Math.min(H_(u),0.6*base.h),u.b[3]),cu=S.classifyD(bank,fu.f,fu.e);
   var fp=mkFeat(ctx,p,p.b[3]-Math.min(H_(p),0.6*base.h),p.b[3]),cp=S.classifyD(bank,fp.f,fp.e);
   var fo=mkFeat(ctx,o,o.b[3]-Math.min(H_(o),0.6*base.h),o.b[3]),co=S.classifyD(bank,fo.f,fo.e);
   if(cu.d+1<Math.min(cp.d,co.d)&&(!best||cu.d<best.d))best={u:u,d:cu.d,oi:oi}});
  if(best){used[best.oi]=true;mrg[pi]=best.u}});
 var split2=[];
 split.forEach(function(p,pi){if(used[pi])return;split2.push(mrg[pi]||p)});
 items=split2;
 bands(items,W,H).forEach(function(bd){ctx.n=0;ctx.sum=0;var raw=parse(ctx,bd.items,0);
  var bb=union(bd.items).b;res.push({raw:engine(raw),text:engine(finish(raw)),conf:ctx.n?ctx.sum/ctx.n:9,n:ctx.n,box:bb})});
 return res}
root.SCAN2D={readImage:readImage,label:label};
if(typeof module!='undefined')module.exports=root.SCAN2D;
})(typeof window!='undefined'?window:globalThis);
