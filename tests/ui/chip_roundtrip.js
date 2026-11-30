var L=['sin(x)/cos(x)','1/(x^2+1)','(x^2+1)/(x-1)^3','sqrt(x)/(1+x)','exp(-x^2)/x','ln(x)/x^2','sin(x)^2/cos(x)^3','(sin(x)+cos(x))/(sin(x)-cos(x))','x^(1/3)/(x+1)','1/(1+1/(1+1/x))','abs(x)/x','arctan(x)/(1+x^2)','cos(2*x)/sin(x)^2','e^(x)/(1+e^(2*x))','(x+1)/(x^2+x+1)','sinh(x)/cosh(x)','log(x)/x','tan(x)/(1+tan(x)^2)','x*sin(x)/(1+cos(x))','sqrt(1-x^2)/x','(3*x+5)/(x^2-1)','1/sqrt(x^2+1)','cot(x)/csc(x)','sin(3*x)/(x*cos(x/2))'];
var res=[],i=0;
function nx(){if(i>=L.length){var p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(res);document.body.appendChild(p);return}
 var e=L[i++];setE('int '+e);setTimeout(function(){var v=E();var bad=/frac|\\|[{}]|acfr/.test(v);res.push([e,v,bad?'FAIL':'ok']);nx()},700)}
nx();
