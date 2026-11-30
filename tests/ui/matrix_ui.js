var res=[];
function T(l,x){res.push([l,x])}
mf.setValue('\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}');onType();T('bare',E());
setTimeout(function(){T('chips',$('opch').children.length);T('disp',$('opch').style.display);
 mf.setValue('\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}+2\\begin{bmatrix}1&1\\\\1&1\\end{bmatrix}');onType();T('expr',E());
 mf.setValue('\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}^{-1}');onType();T('inv',E());
 mf.setValue('\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix},\\begin{bmatrix}5\\\\6\\end{bmatrix}');onType();T('two',E());T('chips2',[].map.call($('opch').children,function(x){return x.textContent}).join(' '));
 OP='m:solve';T('solveE',E());
 OP='';mf.setValue('');matDlg();$('mr+').onclick();$('mc+').onclick();T('dlg',$('mrv').textContent+'x'+$('mcv').textContent);$('mok').onclick();T('ins',mf.getValue());
 setTimeout(function(){mf.setValue('\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}');onType();setTimeout(function(){T('live',$('ansbox').textContent.slice(0,60));
  OP='m:inv';onType();setTimeout(function(){T('live-inv',$('ansbox').textContent.slice(0,80));var p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(res);document.body.appendChild(p)},1500)},1500)},300)},800);
