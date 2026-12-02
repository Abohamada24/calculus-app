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
function slantOf(ctx,t){var ids=(t.ids&&t.ids.length)?t.ids:(t.id!==undefined?[t.id]:null);if(!ids)return 0;var h=t.b[3]-t.b[1],k=Math.floor(h/3);if(k<2)return 0;var sx=0,sn=0,ux=0,un=0;for(var y=t.b[1];y<t.b[3];y++)for(var x=t.b[0];x<t.b[2];x++){if(ids.indexOf(ctx.lab[y*ctx.W+x])<0)continue;if(y<t.b[1]+k){sx+=x;sn++}else if(y>=t.b[3]-k){ux+=x;un++}}return sn&&un?(sx/sn-ux/un)/h:0}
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
  if(!idx)rest.forEach(function(o){if(o.text||cont.some(function(q){return q!==c&&(q===o||inside(o,q,1))})||rest.some(function(q){return q!==o&&inside(q,o,1)}))return;if(H_(o)<0.7*Hc&&cy(o)>c.b[1]-0.3*Hc&&cy(o)<c.b[1]+0.4*Hc&&o.b[3]<=c.b[1]+0.62*Hc&&cx(o)<=c.b[0]+0.5*Hc&&o.b[2]>=c.b[0]-0.3*Hc&&o.b[0]>=c.b[0]-1.5*Hc){(idx=idx||[]).push(o)}});
  var tok;if(idx){idx.forEach(function(o){var ri=rest.indexOf(o);if(ri>=0)rest.splice(ri,1)});var iv=parse(ctx,idx,depth+1);tok={b:union([c].concat(idx)).b,ids:[],area:1,text:(iv==='2'?MK.sqrt+'('+rad+')':MK.root+'('+rad+','+iv+')')}}
  else tok={b:c.b.slice(),ids:[],area:1,text:MK.sqrt+'('+rad+')'};
  its=rest.concat([tok])});
 var refH=(refOf(its)||{h:10}).h,best=null;
 // Obelus: a short bar with exactly one dot-sized mark above and one below is the division sign, never a fraction.
 (function(){var again=true;while(again){again=false;for(var bi=0;bi<its.length;bi++){var br=its[bi];if(br.text||!isBar(br)||W_(br)>2.6*refH||W_(br)<0.15*refH)continue;
  var dots=its.filter(function(o){return o!==br&&!o.text&&!isBar(o)&&Math.abs(cx(o)-cx(br))<=0.35*W_(br)+1&&W_(o)<=2.8*H_(br)+1&&H_(o)<=2.8*H_(br)+1&&Math.abs(W_(o)-H_(o))<=0.5*Math.max(W_(o),H_(o))+1&&Math.abs(cy(o)-cy(br))<=0.75*refH});
  var up=dots.filter(function(o){return cy(o)<cy(br)}),dn=dots.filter(function(o){return cy(o)>cy(br)});
  var others=its.some(function(o){return o!==br&&dots.indexOf(o)<0&&!o.text&&Math.abs(cx(o)-cx(br))<=0.5*W_(br)&&Math.abs(cy(o)-cy(br))<=0.9*refH});
  if(up.length===1&&dn.length===1&&!others){var u3=union([br,up[0],dn[0]]);its=its.filter(function(o){return o!==br&&o!==up[0]&&o!==dn[0]});its.push({b:u3.b,ids:[],area:1,text:'/'});its.sort(function(a,b){return a.b[0]-b.b[0]});again=true;break}}}})();
 its.forEach(function(bar){if(!isBar(bar)||W_(bar)<0.12*refH)return;
  // a short bar tucked at the top right of a base letter or bracket is the rule of a stacked fraction exponent, not a row fraction
  var eL=bar.b[0];its.forEach(function(M){if(M!==bar&&isBar(M)&&!M.text&&M.b[2]<=bar.b[0]+2&&M.b[2]>=bar.b[0]-0.7*W_(bar)&&Math.abs(cy(M)-cy(bar))<=0.6*W_(bar))eL=Math.min(eL,M.b[0])});
  var hL=0;its.forEach(function(L){if(L!==bar&&!L.text&&!isBar(L)&&L.b[2]<=bar.b[0]+0.25*W_(bar)&&L.b[2]>=eL-1.0*W_(bar))hL=Math.max(hL,H_(L))});
  var expBase=null;its.forEach(function(L){if(!expBase&&L!==bar&&!L.text&&!L.eq&&!isBar(L)&&H_(L)>=1.8*H_(bar)+0&&L.b[2]>=eL-1.0*W_(bar)&&L.b[2]<=eL+0.25*W_(bar)&&cy(bar)<L.b[1]+0.3*H_(L)&&W_(bar)<2.2*H_(L)&&H_(L)>=0.6*refH)expBase=L});
  var nearSmall=its.filter(function(o){return o!==bar&&!isBar(o)&&Math.abs(cx(o)-cx(bar))<=0.6*W_(bar)});
  // exponent rule: neighbours small against the line, or the rule sits over the base's top and neighbours are small against the base (short expressions where the exponent digits drag refH down)
  if(expBase&&(nearSmall.every(function(o){return H_(o)<0.7*refH||(o.text&&H_(o)<1.5*hL)})||(bar.b[1]<=expBase.b[1]+0.15*H_(expBase)&&nearSmall.every(function(o){return H_(o)<0.8*hL||(o.text&&H_(o)<1.5*hL)}))))return;
  var above=[],below=[];var bT=bar.b[1],bB=bar.b[3];if(H_(bar)>5){var cov=[],yy,xx;for(yy=bT;yy<bB;yy++){var nn=0;for(xx=bar.b[0];xx<bar.b[2];xx++)if(ctx.lab[yy*ctx.W+xx]===bar.id)nn++;cov.push(nn)}var r0=-1,r1=-1;for(yy=0;yy<cov.length;yy++)if(cov[yy]>=0.8*W_(bar)){if(r0<0)r0=yy;r1=yy}if(r0>=0){bT=bar.b[1]+r0;bB=bar.b[1]+r1+1}}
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
  if(!a.text&&isBar(a)){var k=-1;for(j=i+1;j<its.length&&j<i+4;j++){var o=its[j];if(!o.text&&isBar(o)&&Math.abs(W_(o)-W_(a))<=0.35*Math.max(W_(a),W_(o))&&Math.abs(o.b[0]-a.b[0])<=0.3*W_(a)){var gap=o.b[1]>=a.b[3]?o.b[1]-a.b[3]:a.b[1]-o.b[3];if(gap<=Math.max(4*Math.max(H_(a),H_(o))+2,0.42*(refOf(its)||{h:10}).h)){k=j;break}}}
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
  if(h>=1.45*localH&&w<0.5*h){var pk=parenKind(ctx,it);it._c={l:pk==='|'?(slantOf(ctx,it)>0.12?'/':'1'):pk,d:0,paren:true}}
  else{var ft=mkFeat(ctx,it,ref.lt,ref.lb);it._c=S.classifyD(ctx.bank,ft.f,ft.e)}});
 // Case, dot and lone-I rules (see tools/scanlib.py case_fix/dot_fix): capital twins differ only in size, a raised small dot is the
 // multiplication dot, a lone I is the digit one. Only items on the main line are touched.
 (function(){var AMB='cosvwxzpuky',ASC='bdfhklt0123456789ABDEFGHJLMNQRTUY()[]';var line=its.filter(function(t){return t._c&&!t._c.paren&&t._c.l&&t._c.l.length===1&&!t.text&&!isBar(t)&&cy(t)>=ref.lt-0.2*ref.h&&cy(t)<=ref.lb+0.2*ref.h});
  function amb(l){return l>='A'&&l<='Z'&&AMB.indexOf(l.toLowerCase())>=0}
  var top=0;line.forEach(function(t){var l=t._c.l;if(ASC.indexOf(l)>=0&&!amb(l))top=Math.max(top,H_(t))});
  line.forEach(function(t){var l=t._c.l;if(amb(l)&&(!top||H_(t)<0.88*top||((l==='Y'||l==='P')&&t.b[3]>ref.lb+0.12*ref.h)))t._c.l=l.toLowerCase();
   else if((l==='.'||l==='*')&&H_(t)<0.3*ref.h){t._c.l=t.b[3]<ref.lb-0.12*ref.h?'*':'.'}});
  function slant(t){return slantOf(ctx,t)}function slant_old(t){if(!t.ids||!t.ids.length)return 0;var h=H_(t),k=Math.floor(h/3);if(k<2)return 0;var sx=0,sn=0,ux=0,un=0;for(var y=t.b[1];y<t.b[3];y++)for(var x=t.b[0];x<t.b[2];x++){if(t.ids.indexOf(ctx.lab[y*ctx.W+x])<0)continue;if(y<t.b[1]+k){sx+=x;sn++}else if(y>=t.b[3]-k){ux+=x;un++}}return sn&&un?(sx/sn-ux/un)/h:0}
  line.forEach(function(t){var l=t._c.l;if((l==='1'||l==='I'||l==='l')&&H_(t)>=0.5*ref.h&&slant(t)>(l==='l'?0.2:0.12))t._c.l='/'});
  line.forEach(function(t,i){if(t._c.l==='I'){var nb=[line[i-1],line[i+1]].filter(Boolean);if(!nb.some(function(n){return /^[A-Z]$/.test(n._c.l)}))t._c.l='l'}})})();
 var DESC=/^[ypgqj,;]$/;
 var rr=its.filter(function(t){return !t.text&&!t.eq&&!isBar(t)&&!(t._c&&t._c.paren)}),mxs=rr.map(H_).sort(function(a,b){return a-b}),maxH=mxs.length?mxs[mxs.length-1]:ref.h;
 function eb(t){return t.b[3]-(t._c&&DESC.test(t._c.l)?0.3*H_(t):0)}
 var tolb=Math.max(2,0.12*maxH),bins={},lbaseline=ref.lb;
 rr.forEach(function(t){if(H_(t)<0.3*maxH)return;var k=Math.round(eb(t)/tolb);bins[k]=(bins[k]||0)+1;});
 var bk=null,tot=0;Object.keys(bins).forEach(function(k){tot+=bins[k]});Object.keys(bins).sort(function(a,b){return b-a}).forEach(function(k){if(bk===null&&bins[k]>=Math.max(1,0.3*tot))bk=k});
 if(bk!==null)lbaseline=+bk*tolb;var first=rr.slice().sort(function(a,b){return a.b[0]-b.b[0]})[0];if(first&&eb(first)>lbaseline+.35*maxH)lbaseline=eb(first);
 var onb=rr.filter(function(t){return H_(t)>=0.3*maxH&&Math.abs(eb(t)-lbaseline)<=1.3*tolb});if(!onb.length)onb=rr;
 var hx=0;onb.forEach(function(t){hx=Math.max(hx,lbaseline-t.b[1])});if(hx<=0)hx=S.med(onb.map(H_));
function rootEx(t){return !!t.text&&(t.text[0]===MK.sqrt||t.text[0]===MK.root)&&H_(t)<1.8*hx&&eb(t)<lbaseline-0.3*hx&&cy(t)<lbaseline-0.5*hx}
 function raised(t,nx){if(rootEx(t))return true;if(t.text||t.eq||(t._c&&/^[+*=,.]$/.test(t._c.l))||eb(t)>=lbaseline-0.3*hx)return false;if(isBar(t)&&nx&&isBar(nx)&&cy(t)<lbaseline-0.45*hx&&cy(nx)<lbaseline-0.45*hx&&t.b[2]<=nx.b[0]+2&&nx.b[0]-t.b[2]<0.8*W_(t))return true;if(isBar(t))return !!nx&&!isBar(nx)&&!nx.text&&cy(t)<lbaseline-0.45*hx&&(cy(nx)<lbaseline-0.6*hx||its.some(function(o){return o!==t&&o!==nx&&!o.text&&!isBar(o)&&cx(o)>=t.b[0]-0.15*W_(t)&&cx(o)<=t.b[2]+0.15*W_(t)&&o.b[3]<=t.b[1]+1}));return cy(t)<lbaseline-0.6*hx}
 function raisedTok(t){if(rootEx(t))return true;return t.text||t.eq?false:(cy(t)<lbaseline-0.45*hx&&eb(t)<lbaseline-0.2*hx)}
 function isPrime(t){if(t.text||t.eq||isBar(t)||H_(t)<0.12*hx||H_(t)>0.85*hx||cy(t)>=lbaseline-0.45*hx)return false;var fl=t.area/Math.max(1,W_(t)*H_(t)),dd=t._c?+t._c.d:99,r=W_(t)/H_(t);var hr=H_(t)/hx,ok=r<=0.62&&dd>=6&&((hr<=0.55&&fl>=0.44)||(hr<=0.72&&fl>=0.48));return ok}
 function nPrime(t){return W_(t)>0.85*H_(t)?2:1}
 for(i=0;i<its.length;i++){var t=its[i];
  if(toks.length&&isPrime(t)&&eb(t)<lbaseline-0.15*hx){var pn=nPrime(t);while(i+1<its.length&&isPrime(its[i+1])&&cy(its[i+1])<lbaseline-0.45*hx){i++;pn+=nPrime(its[i])}toks[toks.length-1].pr=(toks[toks.length-1].pr||0)+pn;continue}
  var pb=toks.length?toks[toks.length-1].it:null,pl=pb&&pb._c?pb._c.l:'';
  // a superscript never attaches to an opening bracket or an operator ("y(-2)" is not y with an exponent)
  var noBase=/^[(\[{+\-=*\/,<>]$/.test(pl);
  // exponent of a tall closing bracket (bracketed fraction): small mark near the bracket's top right
  var tallEx=pb&&pb._c&&pb._c.paren&&pl===')'&&!t.text&&!t.eq&&!isBar(t)&&t.b[0]>=pb.b[2]-2&&H_(t)<0.6*H_(pb)&&t.b[3]<=pb.b[1]+0.55*H_(pb)&&!(t._c&&/^[*+\-=.,<>:;!|]$/.test(t._c.l));
  if(toks.length&&!noBase&&(tallEx||raised(t,its[i+1]))){var grp=[t];
   // a stacked fraction rule opens the exponent: collect its numerator (above the rule) and denominator (below it) first
   if(isBar(t)){for(var qf=i+1;qf<its.length;qf++){var uf=its[qf];if(uf.text||uf.eq||isBar(uf))continue;if(cx(uf)<t.b[0]-0.15*W_(t)||cx(uf)>t.b[2]+0.15*W_(t))continue;var abv=cy(uf)<cy(t)&&uf.b[3]<=t.b[1]+Math.max(2,0.5*H_(uf))+0.3*hx;var blw=cy(uf)>cy(t)&&H_(uf)<0.9*hx&&uf.b[3]<lbaseline+0.5*hx&&uf.b[1]>=t.b[3]-1;if(abv||blw){grp.push(uf);its.splice(qf,1);qf--}}}
   while(i+1<its.length&&raisedTok(its[i+1])&&!(!(isBar(its[i+1])&&(function(br){var ab=0,bl=0;its.forEach(function(o){if(o===br||isBar(o))return;var m=cx(o);if(m<br.b[0]-0.15*W_(br)||m>br.b[2]+0.15*W_(br))return;if(cy(o)<br.b[1])ab=1;else if(cy(o)>br.b[3])bl=1});return ab&&bl})(its[i+1]))&&its[i+1]._c&&/^[+\-=*]$/.test(its[i+1]._c.l)&&grp.some(function(g){return !isBar(g)&&!g.text&&!(g._c&&/^[+\-=*]$/.test(g._c.l))})&&cy(its[i+1])>=Math.max.apply(null,grp.filter(function(g){return !isBar(g)&&!g.text&&!(g._c&&/^[+\-=*]$/.test(g._c.l))}).map(function(g){return g.b[3]}))-0.1*hx)&&!(grp.some(function(g){return isBar(g)&&grp.some(function(a){return a!==g&&!a.text&&!isBar(a)&&cy(a)<cy(g)&&cx(a)>=g.b[0]-0.15*W_(g)&&cx(a)<=g.b[2]+0.15*W_(g)})})&&its[i+1]._c&&/^[+\-=*]$/.test(its[i+1]._c.l)&&its[i+1].b[0]>=Math.max.apply(null,grp.map(function(g){return g.b[2]}))-2)){grp.push(its[i+1]);i++}
   // a small stacked fraction in the exponent: its denominator sits under the raised bar, lower than the usual exponent band
   var sb=null;grp.forEach(function(g){if(isBar(g)&&H_(g)<0.5*hx&&cy(g)<lbaseline-0.45*hx&&grp.some(function(a){return a!==g&&!a.text&&!isBar(a)&&cy(a)<cy(g)&&cx(a)>=g.b[0]-0.15*W_(g)&&cx(a)<=g.b[2]+0.15*W_(g)})&&!grp.some(function(a){return a!==g&&!isBar(a)&&cx(a)>g.b[2]+0.15*W_(g)}))sb=g});
   if(sb){for(var q=i+1;q<its.length&&q<i+4;q++){var u=its[q];if(!u.text&&!u.eq&&!isBar(u)&&cx(u)<sb.b[2]+0.15*W_(sb)&&cx(u)>sb.b[0]-0.15*W_(sb)&&!(u._c&&/^[*+\-=.,<>:;!|\/]$/.test(u._c.l))&&cy(u)>cy(sb)&&H_(u)<0.9*hx&&u.b[3]<lbaseline+0.5*hx){grp.push(u);its.splice(q,1);q--}}}
   toks[toks.length-1].sup=parse(ctx,grp,depth+1);continue}
  toks.push({it:t})}
 var s='';
 for(i=0;i<toks.length;i++){var tk=toks[i],it=tk.it,g;
  if(it.text)g=it.text;
  else if(it.eq)g='=';
  else{var w=W_(it),h=H_(it);
   if(it._c&&it._c.paren){g=it._c.l}
   else{var c=it._c;g=c.l;ctx.n++;ctx.sum+=c.d}}
  s+=g;if(tk.pr)s+=new Array(tk.pr+1).join("'");if(tk.sup!==undefined)s+='^('+tk.sup+')'}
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
 s=s.replace(/(sin|cos|tan)\^\(?-1\)?/g,'arc$1');s=s.replace(/^\s*\.(?=[^0-9])/,'').replace(/[.,;:]+\s*$/,'');
 return s}
function splitTop(s){var d=0,o=[],c='';for(var i=0;i<s.length;i++){var ch=s[i];if(ch=='(')d++;else if(ch==')')d--;if(ch==','&&d==0){o.push(c);c=''}else c+=ch}o.push(c);return o}
function conv(t){var out='',i=0;while(i<t.length){var c=t[i];if(c==MK.sqrt||c==MK.root){var isRoot=c==MK.root,j=i+1;if(t[j]!='('){out+=c;i++;continue}var d=0,k=j;for(;k<t.length;k++){if(t[k]=='(')d++;else if(t[k]==')'){d--;if(d==0)break}}
   var inner=t.slice(j+1,k);if(isRoot){var cs=splitTop(inner);out+='root('+conv(cs[0])+','+conv(cs.slice(1).join(','))+')'}else out+='sqrt('+conv(inner)+')';i=k+1}else{out+=c;i++}}return out}
/* A power on a function name in print (sec²x, cos³3x) first glues to the function
   token (sec^(2)x). The convention here puts the power after the argument:
   sec(x)^2. Bare arguments stop at a differential (sec^(2)xdy -> sec(x)^2dy) and
   at another function name; a bare argument carrying its own exponent is left
   alone (ambiguous), as is a function with no argument at all. */
var FNS=['arcsinh','arccosh','arctanh','arccoth','arcsech','arccsch','arcsin','arccos','arctan','arccot','arcsec','arccsc','sinh','cosh','tanh','coth','sech','csch','sin','cos','tan','cot','sec','csc','ln','log','exp'];
function fnpow(s){var out='',i=0,n=s.length;
 while(i<n){var fn=null;
  for(var f=0;f<FNS.length;f++){var w=FNS[f];if(s.startsWith(w,i)&&s.substr(i+w.length,2)==='^('){fn=w;break}}
  if(!fn){out+=s[i];i++;continue}
  var j=i+fn.length+2,d=1,k=j;
  for(;k<n;k++){if(s[k]=='(')d++;else if(s[k]==')'){d--;if(d===0)break}}
  if(d!==0||k+1>=n){out+=s[i];i++;continue}
  var N=s.slice(j,k),rest=k+1;
  if(s[rest]==='('){var d2=0,m=rest;for(;m<n;m++){if(s[m]=='(')d2++;else if(s[m]==')'){d2--;if(d2===0)break}}
   if(d2!==0){out+=s[i];i++;continue}
   out+=fn+s.slice(rest,m+1)+'^('+N+')';i=m+1;continue}
  var run=/^[a-z0-9.]+/.exec(s.slice(rest));
  if(!run||/^[a-z0-9.]+\^\(/.test(s.slice(rest))){out+=s[i];i++;continue}
  run=run[0];if(/^d[a-z]/.test(run)){out+=s[i];i++;continue}
  var cut=run.length;
  for(var q=1;q<run.length;q++){var tail=run.slice(q),isfn=/^d[a-z]/.test(tail);
   if(!isfn)for(var f2=0;f2<FNS.length;f2++){if(tail.indexOf(FNS[f2])===0){isfn=true;break}}
   if(isfn){cut=q;break}}
  if(cut===0){out+=s[i];i++;continue}
  out+=fn+'('+run.slice(0,cut)+')^('+N+')';i=rest+cut}
 return out}
function engine(s){s=conv(s);s=fnpow(s);s=s.replace(/(arcsinh|arccosh|arctanh|arcsin(?!h)|arccos(?!h)|arctan(?!h)|sinh|cosh|tanh|sin(?!h)|cos(?!h)|tan(?!h)|ln|log)([a-z0-9]+(?:\^\([^()]*\))?)/g,function(_,f,a){return f+'('+a+')'});
 // a variable or number glued to a function (xsin(x), 2arctan(x)) needs an explicit product; arc/hyperbolic names are matched whole first so they are never cut
 return s.replace(/(arcsinh|arccosh|arctanh|arccoth|arcsech|arccsch|arcsin|arccos|arctan|arccot|arcsec|arccsc|sinh|cosh|tanh|coth|sech|csch|sin|cos|tan|cot|sec|csc|ln|log|sqrt)\(/g,function(m,f,off,str){return(off>0&&/[a-z]/i.test(str[off-1])?'*':'')+m})}
function hasBar(S_){var xs=S_.map(function(u){return u.b[2]}),x0=S_.map(function(u){return u.b[0]});var span=Math.max.apply(null,xs)-Math.min.apply(null,x0);return S_.some(function(t){return isBar(t)&&W_(t)>=6&&W_(t)>=0.4*span})}
function xr(S_){return[Math.min.apply(null,S_.map(function(u){return u.b[0]})),Math.max.apply(null,S_.map(function(u){return u.b[2]}))]}
function bands(items,W,H){
 var rows=new Int32Array(H);items.forEach(function(t){for(var y=t.b[1];y<t.b[3];y++)rows[y]=1});
 var bs=[],y=0;while(y<H){if(rows[y]){var y0=y;while(y<H&&rows[y])y++;bs.push([y0,y])}else y++}
 var sets=bs.map(function(b){return items.filter(function(t){return cy(t)>=b[0]&&cy(t)<b[1]})});
 var changed=true;
 while(changed){changed=false;for(var i=0;i+1<bs.length;i++){var A=sets[i],B=sets[i+1];if(!A.length||!B.length)continue;var gap=bs[i+1][0]-bs[i][1];
  var hA=bs[i][1]-bs[i][0],hB=bs[i+1][1]-bs[i+1][0];var merge=false;
  [[A,B],[B,A]].forEach(function(pr){var P=pr[0],Q=pr[1];if(merge)return;var qr=xr(Q);
    // several rules in one row (dy/dx = (y-x)/(y+x): two fraction rules and the equals bars share the axis line) together cover the other band
    var cvg=0;P.forEach(function(b){if(isBar(b)&&W_(b)>=3)cvg+=Math.max(0,Math.min(b.b[2],qr[1])-Math.max(b.b[0],qr[0]))});var pbs=P.filter(function(b){return isBar(b)&&W_(b)>=6}),qg=Q.filter(function(t){return !isBar(t)}),cq=qg.filter(function(t){return pbs.some(function(b){return cx(t)>=b.b[0]-0.15*W_(b)&&cx(t)<=b.b[2]+0.15*W_(b)})}).length;
    if(gap<=Math.max(hA,hB,10)+3&&pbs.length>=2&&qg.length>=2&&(cvg>=0.5*(qr[1]-qr[0])||cq>=0.9*qg.length)&&P.every(function(t){return isBar(t)||W_(t)<3*H_(t)+8})){merge=true;return}
    if(!hasBar(P))return;P.forEach(function(br){if(!isBar(br)||W_(br)<6)return;var ov=Math.min(br.b[2],qr[1])-Math.max(br.b[0],qr[0]);if(ov>=0.5*(qr[1]-qr[0])&&gap<=Math.max(hA,hB,10)+3)merge=true;
    // a fraction rule inside a longer row (dy/dx = (y-x)/(y+x)): the marks that sit over/under the rule are contained by it, and the rule is wide
    var mh=S.med(items.filter(function(t){return !isBar(t)&&W_(t)>.3*H_(t)}).map(H_))||10;
    if(!merge&&W_(br)>=1.3*mh&&gap<=0.6*mh+2){var inq=Q.filter(function(t){return cx(t)>=br.b[0]&&cx(t)<=br.b[2]});if(inq.length){var ir=xr(inq);if(ir[0]>=br.b[0]-0.15*W_(br)&&ir[1]<=br.b[2]+0.15*W_(br))merge=true}}})});
  // a stacked fraction exponent split into its own upper band: the top band is only a short rule with its
  // numerator above it, sitting over the top right of a base glyph in the band below
  if(!merge&&gap<=0.7*Math.max(hA,hB)+3){var efb=null;A.forEach(function(t){if(!efb&&isBar(t)&&W_(t)>=4&&W_(t)<2.5*hB)efb=t});
   if(efb&&A.some(function(t){return t!==efb&&!isBar(t)&&!t.text&&cy(t)<efb.b[1]&&cx(t)>=efb.b[0]-0.2*W_(efb)&&cx(t)<=efb.b[2]+0.2*W_(efb)})&&A.every(function(t){return t===efb||isBar(t)||(cx(t)>=efb.b[0]-0.2*W_(efb)&&cx(t)<=efb.b[2]+0.2*W_(efb))})&&B.some(function(t){return !isBar(t)&&!t.text&&t.b[2]<=efb.b[0]+2&&t.b[2]>=efb.b[0]-0.9*hB&&efb.b[3]<=t.b[1]+0.35*hB}))merge=true}
  if(!merge){var small=hA<hB?A:B,big=hA<hB?B:A,smh=Math.min(hA,hB),bgh=Math.max(hA,hB),sr=xr(small),br=xr(big);if(smh<.9*bgh&&gap<.7*bgh&&sr[0]<=br[1]+.5*bgh&&sr[1]>=br[0]-.5*bgh&&((sr[1]-sr[0])<0.55*(br[1]-br[0])||(function(){ // a wide raised group (minus + fraction) that starts right at the top right of a base glyph is that glyph's exponent
   var sb=Math.max.apply(null,small.map(function(t){return t.b[3]})),st=Math.min.apply(null,small.map(function(t){return t.b[1]}));
   return big.some(function(t){return !isBar(t)&&!t.text&&t.b[2]>=sr[0]-0.3*bgh&&t.b[2]<=sr[0]+0.15*bgh&&sb<t.b[3]-0.3*H_(t)&&st<t.b[1]+0.2*H_(t)&&(sr[1]-sr[0])<3.5*W_(t)})})()))merge=true}
  if(merge){bs.splice(i,2,[bs[i][0],bs[i+1][1]]);sets.splice(i,2,A.concat(B));changed=true;break}}}
 return bs.map(function(b,i){return{y0:b[0],y1:b[1],items:sets[i]}}).filter(function(b){return b.items.length})}
// ---- ignore text: the reader keeps only math. Arabic (or any script the bank has no glyph for) and English words are dropped; function names (sin, ln ...) stay.
var FUNC_RE=/^(?:(?:(?:arc)?(?:sin|cos|tan|cot|sec|csc)h?|ln|log|exp)[a-z]{0,5}|(?:lim|det|sqrt|abs|max|min|mod)[a-z]{0,2})$/;
var STOP3={the:1,for:1,and:1,use:1,not:1,are:1,let:1,set:1,any:1,all:1,has:1,can:1,why:1,how:1,two:1,one:1,its:1,but:1,with:1,that:1,ode:1,pde:1,eqn:1,sol:1};
function dropText(items,a,W,bank){
 var gl=items.filter(function(t){return !t._rule&&!isBar(t)});if(gl.length<2)return items;
 var bb=gl.map(function(t){return t.b}),mh=0;bb.forEach(function(b){mh=Math.max(mh,b[3]-b[1])});
 var big=bb.filter(function(b){return b[3]-b[1]>=0.6*mh}),lb=S.med(big.map(function(b){return b[3]})),hm=S.med(big.map(function(b){return b[3]-b[1]}));
 var drop={};
 function pass(gapF,arOK){var gap=Math.max(3,gapF*hm),srt=items.slice().sort(function(p,q){return p.b[0]-q.b[0]}),cl=[],cur=null,cmax=-1e9;
 srt.forEach(function(t){if(cur&&t.b[0]-cmax<=gap){cur.push(t);cmax=Math.max(cmax,t.b[2])}else{cur=[t];cl.push(cur);cmax=t.b[2]}});
 cl.forEach(function(c){var g=c.filter(function(t){return !t._rule&&!isBar(t)});if(!g.length)return;var allg=g.length===c.length;if(!allg&&c.some(function(br){if(!(br._rule||isBar(br)))return false;var ab=0,bl=0;c.forEach(function(t){if(t===br)return;var m=cx(t);if(m<br.b[0]-2||m>br.b[2]+2)return;if(cy(t)<br.b[1])ab=1;else if(cy(t)>br.b[3])bl=1});return ab&&bl}))return;
  var big2=g.filter(function(t){return H_(t)>=0.3*hm&&W_(t)>=0.2*hm});if(!big2.length)return;
  var foreign=0,lab='',labE='',nE=0;g.forEach(function(t){var f=S.feat(a,W,t.b,lb-hm,lb),r=S.classifyD(bank,f.f,f.e);if(big2.indexOf(t)>=0&&H_(t)>=0.55*hm&&H_(t)<=1.5*hm&&W_(t)<=2.2*H_(t)&&'+-=*/\u00f7<>.,:;()[]|\u221a'.indexOf(r.l)<0&&r.d>16&&r.d>0.8*r.d2)foreign++;lab+=(H_(t)>=0.3*hm||/[.,]/.test(r.l))?r.l:'';if(!(H_(t)<0.45*hm&&t.b[3]<lb-0.4*hm)&&(H_(t)>=0.3*hm||/[.,]/.test(r.l))){labE+=r.l;nE++}});
  var isAr=arOK&&foreign>=1&&foreign>=0.25*big2.length;
  var s=lab.replace(/[.,;:]+$/,'').toLowerCase(),isEn=false;var sE=labE.replace(/[.,;:]+$/,'').toLowerCase().replace(/8/g,'s').replace(/5/g,'s');
  s=s.replace(/8/g,'s').replace(/5/g,'s');
  var bots=g.filter(function(t){return H_(t)>=0.3*hm}).map(function(t){return t.b[3]}).sort(function(p,q){return p-q}),mb=bots[bots.length>>1],flat=bots.every(function(v){return v>=mb-0.35*hm});
  // a cluster holding a superscript-sized raised glyph is math (e^y dx), never a word: words have no exponents; prime-sized marks are excluded
  var hasSup=g.some(function(t){return H_(t)>=0.45*hm&&H_(t)<0.75*hm&&t.b[3]<mb-0.2*hm});
  if(!isAr&&flat&&allg&&!hasSup&&/^[a-z01]+$/.test(sE)&&nE>=3){var w=sE.replace(/1/g,'l').replace(/0/g,'o');if(!FUNC_RE.test(w)&&!FUNC_RE.test(sE.replace(/1/g,'i').replace(/0/g,'o'))&&(w.length>=4||STOP3[w]))isEn=true}
  if(isEn){ // 'Solve y\'\'\'': a primed variable glued to a word. Primes are small marks high on the line; the glyph before them is a variable, not part of the word
   var so=c.slice().sort(function(p,q){return p.b[0]-q.b[0]}),k=so.length;while(k>0&&H_(so[k-1])<0.45*hm&&so[k-1].b[3]<lb-0.4*hm)k--;
   if(k<so.length&&k>=5){var pre=so.slice(0,k-1),lw='';pre.forEach(function(t){var f=S.feat(a,W,t.b,lb-hm,lb),r=S.classifyD(bank,f.f,f.e);lw+=(H_(t)>=0.3*hm)?r.l:''});
    lw=lw.toLowerCase().replace(/8/g,'s').replace(/5/g,'s').replace(/1/g,'l').replace(/0/g,'o');
    if(/^[a-z]+$/.test(lw)&&lw.length>=4&&!FUNC_RE.test(lw)){pre.forEach(function(t){drop[items.indexOf(t)]=1});return}}}
  if(isAr||isEn)c.forEach(function(t){drop[items.indexOf(t)]=1})})}
 // coarse clusters catch Arabic and glued text; a finer pass finds an English word standing before math after one word space ("Solve (1+x)dy")
 pass(0.55,true);pass(0.33,false);

 var out=items.filter(function(t,i){return !drop[i]});
 // a lone survivor that is only a fragment of the dropped text (dot, stray stroke) is dropped too
 return out}
// Problem-number prefix and stray leading punctuation ("13.", "(13)", "5)", "A.", "Q7.", a lone comma) are never part of the equation.
function stripNum(s){var o;do{o=s;s=s.replace(/^\s*[,.;:*]+(?=[^0-9\s])/,'').replace(/^\s*(?:\(\d{1,3}\)|\d{1,3}[.)]|[A-Z][a-z]?\d{1,3}[.*)]|[A-Z][.)])(?=[^0-9.\s])/,'')}while(s!==o);return s}
function readImage(gray,W,H,bank,opt){var rs=readImage0(gray,W,H,bank,opt);rs.forEach(function(r){if(r&&typeof r.text==='string')r.text=stripNum(r.text)});return rs}
function readImage0(gray,W,H,bank,opt){opt=opt||{};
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
 if(!opt.keepText)items=dropText(items,a,W,bank);if(!items.length)return res;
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
 items.forEach(function(it){var w=W_(it),h=H_(it);var dotbody=items.some(function(o){return o!==it&&o.b[3]<=it.b[1]+1&&it.b[1]-o.b[3]<.4*h&&W_(o)<.6*h&&H_(o)<.6*h&&Math.abs(cx(o)-cx(it))<.4*w});if(dotbody){split.push(it);return}var enclosed=items.some(function(o){return o!==it&&inside(o,it,1)});if(!enclosed&&!isBar(it)&&w>1.05*h&&h>6&&h<1.5*base.h){var wd=word(ctx,it);if(wd&&wd.d<15){var fi=mkFeat(ctx,it,it.b[3]-Math.min(h,0.6*base.h),it.b[3]),ci=S.classifyD(bank,fi.f,fi.e);if(ci.l==='\u221e'&&ci.d<=wd.d+2){split.push(it);return}it._c=wd;split.push(it);return}}if(it._rule||w<1.4*h||w>6*h||h<0.35*base.h||h>1.5*base.h||isBar(it)){split.push(it);return}
 var contains=items.some(function(o){return o!==it&&inside(o,it,1)});if(contains){split.push(it);return}
 var xs=[],minw=Math.max(2,Math.round(h*0.16));for(var x=it.b[0];x<it.b[2];x++){var n=0;for(var y=it.b[1];y<it.b[3];y++)if(L.lab[y*W+x]===it.id)n++;xs.push(n)}
 var cuts=[0];for(var x=minw;x<w-minw;x++){if(xs[x]<=Math.max(1,0.3*h)&&xs[x]<=xs[x-1]&&xs[x]<=xs[x+1]){if(x-cuts[cuts.length-1]>=minw)cuts.push(x)}}cuts.push(w);if(cuts.length<3){split.push(it);return}
 function sub(l,r){var y0=it.b[3],y1=it.b[1];for(var y=it.b[1];y<it.b[3];y++)for(var x=it.b[0]+l;x<it.b[0]+r;x++)if(L.lab[y*W+x]===it.id){y0=Math.min(y0,y);y1=Math.max(y1,y+1)}return{b:[it.b[0]+l,y0,it.b[0]+r,y1],ids:[it.id],area:1}}
 var dp=[{score:0,parts:[]}];for(var j=1;j<cuts.length;j++){var best=null;for(var k=0;k<j;k++){if(!dp[k])continue;var q=sub(cuts[k],cuts[j]);if(H_(q)<2||W_(q)<2)continue;var f=mkFeat(ctx,q,it.b[3]-Math.min(h,0.6*base.h),it.b[3]),c=S.classifyD(bank,f.f,f.e);var sc=dp[k].score+(c.d+2)*W_(q)/w;if(!best||sc<best.score)best={score:sc,parts:dp[k].parts.concat([q])}}dp[j]=best}
 var end=dp[dp.length-1];if(end&&end.parts.length>1)split=split.concat(end.parts);else split.push(it)
 });
 // Percent sign: a slash with one ring inside its upper-left and one inside its lower-right. Merged only when the union classifies as percent.
 (function(){var rm={};split.forEach(function(p,pi){if(rm[pi]||p._rule||isBar(p)||H_(p)<0.5*base.h)return;
  var ins=[];split.forEach(function(o,oi){if(oi===pi||rm[oi]||o._rule||isBar(o))return;if(H_(o)>0.75*H_(p)||W_(o)>1.1*W_(p)+0.4*H_(p))return;var ex=0.3*W_(p)+2;if(o.b[0]>=p.b[0]-ex&&o.b[2]<=p.b[2]+ex+0.4*H_(p)&&o.b[1]>=p.b[1]-ex&&o.b[3]<=p.b[3]+ex)ins.push(oi)});
  if(ins.length!==2)return;var u=union([p,split[ins[0]],split[ins[1]]]);var a1=split[ins[0]],a2=split[ins[1]];var up=cy(a1)<cy(a2)?a1:a2,dn=up===a1?a2:a1;if(!(cx(up)<cx(dn)&&cy(up)<cy(p)&&cy(dn)>cy(p)))return;
  if(H_(u)>1.8*base.h||W_(u)>2.5*H_(u))return;var fu=mkFeat(ctx,u,u.b[3]-Math.min(H_(u),0.6*base.h),u.b[3]),cu=S.classifyD(bank,fu.f,fu.e);
  if(cu.l==='%'){rm[ins[0]]=1;rm[ins[1]]=1;split[pi]=u}});
  split=split.filter(function(_,i){return !rm[i]})})();
 // Rejoin glyph fragments separated by a hairline gap (small-print italic 5 flag, loose dots).
 var used={},mrg={};
 split.forEach(function(p,pi){if(p._rule||isBar(p))return;
  var best=null;
  split.forEach(function(o,oi){if(oi===pi||o._rule||isBar(o))return;if(H_(o)>0.85*H_(p)||W_(o)>1.1*W_(p))return;
   var ox=Math.min(o.b[2],p.b[2])-Math.max(o.b[0],p.b[0]);if(ox<0.5*W_(o))return;
   var vg=o.b[3]<=p.b[1]?p.b[1]-o.b[3]:(p.b[3]<=o.b[1]?o.b[1]-p.b[3]:-2);var u=union([p,o]);var semi=vg>Math.max(2,0.15*H_(p))&&vg<=0.6*H_(u)&&H_(u)<=1.8*base.h&&Math.min(H_(p),H_(o))<=0.8*Math.max(H_(p),H_(o))&&W_(u)<=0.9*H_(u);if(vg>Math.max(2,0.15*H_(p))&&!semi)return;if(!semi&&(H_(u)>1.8*base.h||H_(u)>2.2*W_(u)))return;
   var fu=mkFeat(ctx,u,u.b[3]-Math.min(H_(u),0.6*base.h),u.b[3]),cu=S.classifyD(bank,fu.f,fu.e);
   var fp=mkFeat(ctx,p,p.b[3]-Math.min(H_(p),0.6*base.h),p.b[3]),cp=S.classifyD(bank,fp.f,fp.e);
   var fo=mkFeat(ctx,o,o.b[3]-Math.min(H_(o),0.6*base.h),o.b[3]),co=S.classifyD(bank,fo.f,fo.e);
   if(semi&&(cu.l!==';'||cu.d>Math.min(cp.d,co.d)+3||H_(p.b[1]<o.b[1]?o:p)<1.3*H_(p.b[1]<o.b[1]?p:o)))return;if((semi?cu.d<=Math.min(cp.d,co.d)+3:cu.d+1<Math.min(cp.d,co.d))&&(!best||cu.d<best.d))best={u:u,d:cu.d,oi:oi}});
  if(best){used[best.oi]=true;mrg[pi]=best.u}});
 var split2=[];
 split.forEach(function(p,pi){if(used[pi])return;split2.push(mrg[pi]||p)});
 items=split2;
 bands(items,W,H).forEach(function(bd){ctx.n=0;ctx.sum=0;var raw=parse(ctx,bd.items,0);
  var bb=union(bd.items).b;res.push({raw:engine(raw),text:engine(finish(raw)),conf:ctx.n?ctx.sum/ctx.n:9,n:ctx.n,box:bb})});
 return res}
root.SCAN2D={readImage:readImage,stripNum:stripNum,label:label,_engine:engine,_finish:finish,_fnpow:fnpow};
if(typeof module!='undefined')module.exports=root.SCAN2D;
})(typeof window!='undefined'?window:globalThis);
