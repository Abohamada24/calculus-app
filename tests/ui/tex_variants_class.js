// Class: the same expression written in different valid TeX styles must convert to the same engine input.
(function(){var o=document.createElement('pre');o.id='out';document.body.appendChild(o);setTimeout(function(){
var N=function(s){var r=t2e(s).replace(/\s+/g,'').replace(/\*/g,'');for(var i=0;i<4;i++)r=r.replace(/\(\(([^()]*)\)\)/g,'($1)');return r.replace(/pi\*?/g,'pi').replace(/exp\(/g,'e^(')};
// each row: canonical (what the keypad produces) and variants
var B=[
 ['x^{2}-4\\ge 0',['x^2-4\\geq0','x^{2}-4\\geqslant 0','x^{2}-4\\ge0']],
 ['x^{2}-4\\le 0',['x^2-4\\leq0','x^{2}-4\\leqslant 0','x^{2}-4\\le0']],
 ['x\\ne 2',['x\\neq 2','x\\not= 2']],
 ['\\lim_{x\\to\\infty}\\frac{1}{x}',['\\lim_{x\\rightarrow\\infty}\\frac{1}{x}','\\lim_{x\\to +\\infty}\\frac{1}{x}','\\displaystyle\\lim_{x\\to\\infty}\\frac{1}{x}','\\lim_{x\\longrightarrow\\infty}\\dfrac{1}{x}']],
 ['\\int x\\,dx',['\\displaystyle\\int x\\,dx','\\textstyle\\int x\\,dx','\\int x\\,\\mathrm{d}x','\\int{x}\\,dx']],
 ['\\mathrm{e}^{x}',['e^{x}','\\exp(x)','e^x']],
 ['x\\cdot y',['x\\times y','x*y','x\\ast y']],
 ['\\frac{1}{2}',['\\frac12','\\dfrac{1}{2}','{1\\over 2}']],
 ['\\frac{d}{dx}\\left(x^{2}\\sin x\\right)',['\\frac{d}{dx}(x^2\\sin x)','\\frac{\\mathrm{d}}{\\mathrm{d}x}\\left(x^2\\sin x\\right)','\\dfrac{d}{dx}\\left(x^{2}\\sin\\left(x\\right)\\right)','\\frac{d}{dx}\\left(x^{2}\\cdot\\sin x\\right)','\\frac{d}{dx}\\left(x^{2}\\sin(x)\\right)']],
 ['\\int x^{2}e^{x}\\,dx',['\\int x^2e^x\\,dx','\\int x^{2}e^{x}dx','\\int x^{2}e^{x}\\,\\mathrm{d}x','\\int x^{2}\\cdot e^{x}\\,dx','\\int x^{2}e^{x}\\ dx','\\int x^{2}e^{x}\\;dx']],
 ['\\int_{0}^{1}x^{2}\\,dx',['\\int_0^1x^2\\,dx','\\int_{0}^{1}x^{2}dx','\\int_0^1 x^2\\,\\mathrm{d}x','\\int\\limits_{0}^{1}x^{2}\\,dx']],
 ['\\lim_{x\\to 0}\\frac{\\sin x}{x}',['\\lim_{x\\rightarrow 0}\\frac{\\sin x}{x}','\\lim_{x\\to0}\\dfrac{\\sin\\left(x\\right)}{x}','\\lim_{x\\to 0}\\frac{\\sin(x)}{x}']],
 ['\\sqrt{x^{2}+1}',['\\sqrt{x^2+1}']],
 ['\\frac{x+1}{x-1}',['\\dfrac{x+1}{x-1}','\\tfrac{x+1}{x-1}','\\frac{\\left(x+1\\right)}{\\left(x-1\\right)}']],
 ['2\\cdot x',['2\\times x','2x','2\\,x']],
 ['x^{2}-5x+6=0',['x^2-5x+6=0','x^{2}-5x+6=0','x^2 - 5 x + 6 = 0','x^{2}-5x+6\\;=\\;0']],
 ['e^{-x^{2}}',['e^{-x^2}','\\exp\\left(-x^{2}\\right)','\\mathrm{e}^{-x^{2}}']],
 ['\\ln\\left(x\\right)',['\\ln(x)','\\ln x','\\log_e x']],
 ['\\sin\\left(2x\\right)',['\\sin(2x)','\\sin 2x','\\sin\\left(2\\cdot x\\right)']],
 ['\\left|x-3\\right|',['|x-3|','\\lvert x-3\\rvert']],
 ['\\pi r^{2}',['\\pi r^2','\\pi\\,r^{2}','\\pi\\cdot r^{2}']]
];
var n=0,bad=0,ex=[];B.forEach(function(row){var c=N(row[0]);row[1].forEach(function(v){n++;var e=N(v);if(e!==c){bad++;ex.push([v,e,c])}})});
o.textContent=JSON.stringify({cases:n,bad:bad,ex:ex})},1500)})()
