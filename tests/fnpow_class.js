/* fnpow_class.js - unit class for the function-power convention (scan2d engine()).
   A power glued to a function name moves after the argument: sec^(2)x -> sec(x)^(2).
   Generated table: every function name x powers x argument shapes x followers,
   plus the guard cases that must stay untouched. DEV generated set. */
'use strict';
const path = require('path');
const S2 = require(path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'scan2d.js'));
let bad = 0, n = 0;
function chk(got, exp, name) { n++; if (got !== exp) { bad++; console.log('FAIL', name, JSON.stringify(got), '!=', JSON.stringify(exp)) } }

const FNS = ['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'sinh', 'cosh', 'tanh', 'coth',
             'arcsin', 'arccos', 'arctan', 'ln', 'log', 'exp'];
const POWERS = ['2', '3', 'n', '1/2'];
const BARE_ARGS = ['x', '3x', 't', '2y'];
const FOLLOWERS = ['', 'dy', '+x', '*y', 'sin(z)', '=0'];

for (const f of FNS) for (const p of POWERS) for (const a of BARE_ARGS) for (const fol of FOLLOWERS) {
  // follower that starts with d+letter ends the argument (differential); a function follower ends it too
  const stops = /^d[a-z]/.test(fol) || FNS.some(g => fol.indexOf(g) === 0);
  const gluedArg = a + (stops ? '' : fol === '' ? '' : '');
  const inp = f + '^(' + p + ')' + a + fol;
  const exp = stops || !fol ? f + '(' + a + ')^(' + p + ')' + fol
    : /^[+*=]/.test(fol) ? f + '(' + a + ')^(' + p + ')' + fol
    : f + '(' + a + ')^(' + p + ')' + fol;
  chk(S2._engine(inp), exp, [f, p, a, fol].join(' '));
}
/* parenthesized arguments keep their parens */
for (const f of FNS) {
  chk(S2._engine(f + '^(2)(x+y)'), f + '(x+y)^(2)', f + ' paren arg');
  chk(S2._engine(f + '^(3)(x+y)dy'), f + '(x+y)^(3)dy', f + ' paren arg + diff');
}
/* guards: no argument, differential-only, arg carrying its own power, no power at all */
for (const f of FNS) {
  chk(S2._engine(f + '^(2)'), f + '^(2)', f + ' no arg');
  chk(S2._engine(f + '^(2)dx'), f + '^(2)dx', f + ' diff only');
  chk(S2._engine(f + '^(2)x^(3)'), f + '^(2)x^(3)', f + ' arg has own power');
}
chk(S2._engine('sin3x'), 'sin(3x)', 'plain arg still parenthesized');
chk(S2._engine('xsin(y)'), 'x*sin(y)', 'glued factor gets explicit product');
chk(S2._engine('sin^(2)5x+cos^(2)5x'), 'sin(5x)^(2)+cos(5x)^(2)', 'two powers one line');
chk(S2._engine('2ycos^(3)3xdy'), '2y*cos(3x)^(3)dy', 'glued factor before function');
chk(S2._engine('yarcsin^(2)x'), 'y*arcsin(x)^(2)', 'arc name not cut by glued letter');
chk(S2._engine('sec^(2)xsin(y)'), 'sec(x)^(2)sin(y)', 'argument stops at next function');
/* finish() turns sin^(-1) into arcsin before engine() runs: no double handling */
chk(S2._engine(S2._finish('sin^(-1)x')), S2._engine('arcsinx'), 'arc conversion composes');
chk(S2._engine(S2._finish('sin^(-1)(x+1)')), 'arcsin(x+1)', 'arc conversion parenthesized');

console.log('fnpow_class', n + ' cases', bad ? bad + ' bad' : 'ALL GREEN');
process.exit(bad ? 1 : 0);
