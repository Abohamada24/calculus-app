const c=require(process.env.HOME+'/calc/app/src/main/assets/ptex.js');const katex=require(process.env.HOME+'/calc/app/src/main/assets/katex/katex.min.js');
const F=['sqrt','sin','cos','tan','cot','sec','csc','ln','log','exp','abs','arcsin','arccos','arctan','sinh','cosh','tanh'];
const pre=['','y ,','a, ','f(x,y)=x^2*y ,','2*','3','63','x+','1,2, '];let n=0,bad=0;
for(const f of F)for(const p of pre)for(const a of ['x','2x','x^2+1','(x+1)/2']){const s=p+f+'('+a+')';const t=c(s);n++;
 let ok=!/(^|[^\\a-z])(sqrt|sin|cos|tan|cot|sec|csc|ln|log|exp|abs|arcsin|arccos|arctan|sinh|cosh|tanh)\(/.test(t)&&!/[a-z]{3,}\(/.test(t.replace(/\\[a-z]+/g,''));
 try{katex.renderToString(t,{throwOnError:true})}catch(e){ok=false}
 if(!ok){bad++;if(bad<8)console.log('BAD',s,'=>',t)}}
console.log('fn-class cases',n,'bad',bad);process.exit(bad?1:0)
