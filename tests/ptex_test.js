const conv=require(process.env.HOME+'/calc/app/src/main/assets/ptex.js');const katex=require(''+process.env.HOME+'/calc/app/src/main/assets/katex/katex.min.js');
const chips=['x^2*sin(x)','∫ x*e^x dx','integral of x^2 من 0 الى 3','lim x->0 sin(x)/x','x^2-5x+6=0','x^2-4>0','x+y=5; x-y=1',"y''-3y'+2y=0",'تايلور e^x','[[1,2],[3,4]]','5 kN * 3 m','f(x)=x^2+1','2,4,6,8','C(10,3)','(x^2 + 1)/(x - 2)','(x+1)^2','x^2+2x+1','f(x, y) = x^2·y','f(x,y)=x^2*y','sqrt(x^2+1)/(1+e^(-x))','sin(x)^2+cos(x)^2','abs(x-3)<=2','e^(2x)*ln(x)','1/(x^2-1)','(3x+2)/(x^2+5x+6)','arctan(x)/x','x^(1/3)','2^(x+1)'];
let bad=0;for(const c of chips){const t=conv(c);let ok=true,err='';try{katex.renderToString(t,{throwOnError:true})}catch(e){ok=false;err=e.message}
 const txt=katex.renderToString(t,{throwOnError:false,output:'mathml'}).replace(/<annotation[\s\S]*?<\/annotation>/,'');
 const raw=/[\^*]/.test(txt.replace(/<[^>]*>/g,''))
 if(!ok||raw){bad++;console.log('BAD',c,'=>',t,err)}else console.log(c.padEnd(32),'=>',t)}
console.log('bad',bad);
