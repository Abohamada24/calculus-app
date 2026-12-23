/* d/dx i18n: translates the app's Arabic strings at the display boundary.
   Arabic is the source language. English is the default. Unknown words fall back to English, never to Arabic
   where a translation exists. Math (LaTeX/ASCII) is never touched. */
(function(){
var LANGS=[['en','English'],['ar','العربية'],['es','Español'],['fr','Français'],['de','Deutsch'],['pt','Português'],['tr','Türkçe'],['zh','中文']];
var LANG='en';
var AR='\u0621-\u0652\u0671-\u06D3\u0640';
var RUN=new RegExp('['+AR+']+(?:[ \u00a0]['+AR+']+)*','g');
var HAS=new RegExp('['+AR+']');
var DATA=window.I18N_DATA||{};
var MSG=window.I18N_MSG||{};
var GEN=(MSG.gen&&(MSG.gen[LANG]||MSG.gen.en))||'\u26a0 Could not read that input';
var NORM={};
var MAXN=1;
function norm(s){return s.replace(/[\u064B-\u0652\u0640]/g,'').replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647')}
function merge(o,d){if(!d)return;for(var k in d){var n=norm(k).replace(/\s+/g,' ').trim();o[n]=d[k];var c=n.split(' ').length;if(c>MAXN)MAXN=c}}
/* the message table holds whole sentences, so a user-facing message is never rebuilt word by word */
function build(l){if(NORM[l])return NORM[l];var o={};merge(o,DATA[l]);if(l!=='en')merge(o,MSG[l]);merge(o,MSG.en);return NORM[l]=o}
var TPLC=null;
var TRD=0;
/* translate a value that was substituted into a message template (a nested error, a name) */
function Td(v){TRD++;try{return T(v)}finally{TRD--}}
function tplBuild(){
 if(TPLC)return TPLC;TPLC=[];var t=MSG.tpl||[];
 for(var i=0;i<t.length;i++){
  var parts=norm(t[i][0]).replace(/\s+/g,' ').split('{}'),rx='^';
  for(var j=0;j<parts.length;j++){rx+=parts[j].replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(j<parts.length-1)rx+='(.+?)'}
  TPLC.push([new RegExp(rx+'$'),t[i][1]])
 }
 return TPLC
}
function tplTry(k){
 var T=tplBuild();
 for(var i=0;i<T.length;i++){var m=k.match(T[i][0]);if(!m)continue;var j=0;
  return T[i][1].replace(/\{\}/g,function(){var v=m[++j];return (TRD<3&&HAS.test(v))?Td(v):v})}
 return null
}
var CACHE={};
var CJK=false;
function runTr(run,D,E){
 var k=norm(run);
 if(D[k]!==undefined)return D[k];
 if(E&&E[k]!==undefined)return E[k];
 var tp=tplTry(k);
 if(tp!==null)return tp;
 var ow=run.split(' '),w=k.split(' '),out=[],i=0;
 while(i<w.length){
  var done=false;
  for(var n=Math.min(w.length-i,MAXN);n>0;n--){
   var p=w.slice(i,i+n).join(' ');
   if(D[p]!==undefined){out.push(D[p]);i+=n;done=true;break}
   if(E&&E[p]!==undefined){out.push(E[p]);i+=n;done=true;break}
  }
  if(!done){out.push(ow[i]!==undefined?ow[i]:w[i]);i++}
 }
 if(!CJK)return out.join(' ');
 var r=out[0]||'',H=/[\u3000-\u9fff\uff00-\uffef]/;
 for(var j=1;j<out.length;j++){var a=r.slice(-1),b=out[j].charAt(0);r+=(H.test(a)&&H.test(b)?'':' ')+out[j]}
 return r
}
function T(s,lang){
 lang=lang||LANG;
 if(typeof s!=='string'||lang==='ar'||!HAS.test(s))return s;
 var ck=lang+'\u0001'+s,c=CACHE[ck];if(c!==undefined)return c;
 var D=build(lang),E=lang==='en'?null:build('en');CJK=(lang==='zh');
 /* a whole message is looked up as one string first: translating it run by run is what used
    to leave Arabic words inside an English sentence */
 var k=norm(s).replace(/\s+/g,' ').trim(),ex;
 if(D[k]!==undefined)ex=D[k];
 else if(E&&E[k]!==undefined)ex=E[k];
 else ex=tplTry(k);
 if(ex!==null&&ex!==undefined){CACHE[ck]=ex;return ex}
 var r=s.replace(RUN,function(m){return runTr(m,D,E)}).replace(/\u060C/g,CJK?'\uFF0C':',').replace(/\u061F/g,CJK?'\uFF1F':'?').replace(/\u061B/g,CJK?'\uFF1B':';');
 if(Object.keys(CACHE).length>6000)CACHE={};
 CACHE[ck]=r;return r
}
function Tmsg(s){
 if(typeof s!=='string'||LANG==='ar')return s;
 var t=T(s);
 if(HAS.test(t))return (MSG.gen&&(MSG.gen[LANG]||MSG.gen.en))||GEN;
 return t
}
function RT(en){var d=(DATA.rules||{})[LANG];return(d&&d[en])||en}
function WT(en){if(LANG==='ar')return en;var d=(DATA.why||{})[LANG];return(d&&d[en])||en}
var SKIP={curves:1,surface:1,region:1,points:1,_ar:1};
function W(o,key){
 if(typeof o==='string')return HAS.test(o)?T(o):o;
 if(Array.isArray(o)){for(var i=0;i<o.length;i++)o[i]=W(o[i]);return o}
 if(o&&typeof o==='object'){
  for(var k in o){if(SKIP[k])continue;o[k]=W(o[k],k)}
  if(typeof o.en==='string'&&typeof o.ar==='string'&&o.t!==undefined)o.ar=RT(o.en);
 }
 return o
}
function res(r){
 if(LANG==='ar'||!r||typeof r!=='object')return r;
 try{r._ar={title:r.title||'',e:String(r.err_raw||r.err||r.result||'')};W(r)}catch(e){}
 /* a message is never left half translated: if anything Arabic survived, show a plain sentence */
 try{
  if(typeof r.err==='string')r.err=Tmsg(r.err);
  if(typeof r.check==='string')r.check=Tmsg(r.check);
  if(typeof r.title==='string')r.title=Tmsg(r.title);
  if(r.ok===false&&typeof r.result==='string')r.result=Tmsg(r.result);
 }catch(e){}
 return r
}
/* ---- DOM ---- */
var TM=new WeakMap(),AM=new WeakMap();
var ATTR=['placeholder','title','aria-label','alt'];
function skipEl(n){var e=n.nodeType==1?n:n.parentNode;return e&&e.closest&&e.closest('[data-nt],script,style')}
function tnode(n){
 var v=n.data,m=TM.get(n),o;
 if(m&&v===m.t){if(m.l===LANG)return;o=m.o}else o=v;
 if(!HAS.test(o)){if(m)TM.delete(n);return}
 if(skipEl(n))return;
 var t=LANG==='ar'?o:T(o);TM.set(n,{o:o,t:t,l:LANG});if(t!==v)n.data=t
}
function tattr(e){
 if(e.nodeType!==1||skipEl(e))return;
 var m=AM.get(e);if(!m){m={};AM.set(e,m)}
 for(var i=0;i<ATTR.length;i++){var a=ATTR[i],v=e.getAttribute(a);if(v==null)continue;var x=m[a],o;
  if(x&&v===x.t){if(x.l===LANG)continue;o=x.o}else o=v;
  if(!HAS.test(o)){delete m[a];continue}
  var t=LANG==='ar'?o:T(o);m[a]={o:o,t:t,l:LANG};if(t!==v)e.setAttribute(a,t)}
}
function walk(root){
 if(!root)return;
 if(root.nodeType==3){tnode(root);return}
 if(root.nodeType!=1&&root.nodeType!=9)return;
 if(root.nodeType==1)tattr(root);
 var w=document.createTreeWalker(root,5,null),n;
 while((n=w.nextNode())){if(n.nodeType==3)tnode(n);else tattr(n)}
}
var OBS=null;
function startObs(){
 if(OBS||!window.MutationObserver)return;
 OBS=new MutationObserver(function(ms){
  for(var i=0;i<ms.length;i++){var m=ms[i];
   if(m.type=='characterData')tnode(m.target);
   else if(m.type=='attributes')tattr(m.target);
   else for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j])}
 });
 OBS.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
}
function setLang(l){
 if(!DATA[l]&&l!=='ar')l='en';
 LANG=l;CJK=(l==='zh');CACHE={};
 var h=document.documentElement;h.lang=l;h.dir=l==='ar'?'rtl':'ltr';
 try{document.title=T('حاسبة التفاضل والتكامل')+''}catch(e){}
 walk(document.documentElement);startObs();
}
/* dialogs */
['alert','confirm','prompt'].forEach(function(f){var o=window[f];if(!o)return;window[f]=function(m,d){return o.call(window,Tmsg(String(m)),d)}});
window.I18N={T:T,Tmsg:Tmsg,res:res,RT:RT,WT:WT,setLang:setLang,get lang(){return LANG},LANGS:LANGS,walk:walk,HAS:HAS,RUN:RUN,norm:norm,_build:build};
})();
