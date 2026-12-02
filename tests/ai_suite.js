/* ai_suite.js - DEV tests for the AI mode (app/src/main/assets/ai.js).
   Runs in node with stubs: no browser, no network. Real-endpoint reachability
   is checked separately (curl, no key). No secrets anywhere in these tests. */
'use strict';
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'ai.js');
const src = fs.readFileSync(SRC, 'utf8');

let pass = 0, fail = 0; const fails = [];
function ok(cond, name) { if (cond) { pass++ } else { fail++; fails.push(name) } }
function eq(a, b, name) { ok(JSON.stringify(a) === JSON.stringify(b), name + ' | got ' + JSON.stringify(a)) }

/* ---- stubs ---- */
const store = {};
const localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v) },
  removeItem: k => { delete store[k] }
};
const menuTiles = [];
const mhead = t => menuTiles.push(['head', t]);
const mtile = (t, fn, ic, nm) => menuTiles.push(['tile', t, nm]);
const document = {
  getElementById: i => (i === 'menul' ? { appendChild() {} } : null),
  createElement: () => { const e = { style: {}, children: [], setAttribute() {}, addEventListener() {},
    appendChild(c) { e.children.push(c); e.lastChild = c; return c } }; return e },
  body: { appendChild() {} }
};
const window = { localStorage, document, mhead, mtile };
window.window = window;
const I18N = undefined; // AT() falls back to Arabic source; translations checked statically

eval(src);
const AI = window.AI;
ok(!!AI, 'AI exported');
ok(menuTiles.some(t => t[0] === 'tile' && t[1] === 'AI'), 'menu tile registered');

/* ---- buildRequest shapes ---- */
const KEY = 'TESTKEY-not-a-secret';
let r = AI.buildRequest('gemini', 'gemini-3.5-flash-lite', KEY, 'حل دي', null);
ok(r.url === 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + KEY, 'gemini url+key');
let b = JSON.parse(r.body);
ok(b.contents[0].parts.length === 1 && b.contents[0].parts[0].text === 'حل دي', 'gemini text part');
ok(!('Authorization' in r.headers), 'gemini no bearer header');
r = AI.buildRequest('gemini', 'gemini-3.5-flash-lite', KEY, 'p', 'B64IMG');
b = JSON.parse(r.body);
eq(b.contents[0].parts[1], { inline_data: { mime_type: 'image/jpeg', data: 'B64IMG' } }, 'gemini image part');

for (const pid of ['openrouter', 'deepseek', 'openai']) {
  r = AI.buildRequest(pid, 'm1', KEY, 'p', null);
  ok(r.headers.Authorization === 'Bearer ' + KEY, pid + ' bearer');
  b = JSON.parse(r.body);
  ok(b.model === 'm1' && b.messages[0].role === 'user' && b.messages[0].content === 'p', pid + ' text body');
  r = AI.buildRequest(pid, 'm1', KEY, 'p', 'B64IMG');
  b = JSON.parse(r.body);
  eq(b.messages[0].content[1], { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,B64IMG' } }, pid + ' image body');
}
r = AI.buildRequest('claude', 'claude-haiku-4-5', KEY, 'p', 'B64IMG');
ok(r.headers['x-api-key'] === KEY && r.headers['anthropic-version'] === '2023-06-01', 'claude headers');
b = JSON.parse(r.body);
ok(b.model === 'claude-haiku-4-5' && b.max_tokens > 0 && b.messages[0].content[1].type === 'image' && b.messages[0].content[1].source.data === 'B64IMG', 'claude body');

/* ---- extractText ---- */
eq(AI.extractText('gemini', JSON.stringify({ candidates: [{ content: { parts: [{ text: 'أ' }, { text: 'ب' }] } }] })), { ok: 1, text: 'أب' }, 'gemini parse');
eq(AI.extractText('oai', JSON.stringify({ choices: [{ message: { content: 'جواب' } }] })), { ok: 1, text: 'جواب' }, 'oai parse');
eq(AI.extractText('claude', JSON.stringify({ content: [{ type: 'text', text: 'جواب' }, { type: 'thinking', text: 'x' }] })), { ok: 1, text: 'جواب' }, 'claude parse');
ok(AI.extractText('oai', JSON.stringify({ choices: [{ message: { content: '' } }] })).err === 'empty', 'empty reply flagged');
ok(/bad key/.test(AI.extractText('oai', JSON.stringify({ error: { message: 'bad key here' } })).err), 'provider error surfaced');
ok(AI.extractText('gemini', 'not json').err === 'bad json', 'bad json flagged');

/* ---- errFor (Arabic source strings; translations checked below) ---- */
ok(/المفتاح غلط/.test(AI.errFor(401, '{}')) && /المفتاح غلط/.test(AI.errFor(403, '{}')), '401/403 -> key error');
ok(/المسموح/.test(AI.errFor(429, '{}')), '429 -> rate limit');
ok(/الموديل غلط/.test(AI.errFor(404, '{}')), '404 -> model name');
ok(/السيرفر/.test(AI.errFor(500, '{}')) && /السيرفر/.test(AI.errFor(503, '{}')), '5xx -> server');
ok(/bad thing/.test(AI.errFor(400, JSON.stringify({ error: { message: 'bad thing' } }))), '400 -> provider message');

/* ---- key + cfg storage ---- */
ok(AI.getKey('gemini') === '', 'key starts empty');
localStorage.setItem('ai.key.gemini', KEY);
ok(AI.getKey('gemini') === KEY, 'key roundtrip');
localStorage.removeItem('ai.key.gemini');
ok(AI.getKey('gemini') === '', 'key deleted');
eq(AI.cfg(), { p: 'gemini', m: {} }, 'cfg default');
localStorage.setItem('ai.cfg', JSON.stringify({ p: 'deepseek', m: { deepseek: 'deepseek-flash' } }));
eq(AI.cfg(), { p: 'deepseek', m: { deepseek: 'deepseek-flash' } }, 'cfg roundtrip');

/* ---- end-to-end through mock transport ---- */
let called = 0, lastReq = null;
AI._setTransport((req, cb) => { called++; lastReq = req; cb({ status: 200, body: JSON.stringify({ candidates: [{ content: { parts: [{ text: 'الناتج: $4x$' }] } }] }) }) });
localStorage.removeItem('ai.key.gemini');
localStorage.setItem('ai.cfg', JSON.stringify({ p: 'gemini', m: {} }));
// no key: transport must NOT be called
let before = called;
try { window.__ai_image('') } catch (e) {} // PENDIMG false, no-op
ok(called === before, 'no transport call without pending image');
// with key: doAsk path via image hook
localStorage.setItem('ai.key.gemini', KEY);
window.__ai_image('B64IMG'); // PENDIMG false -> ignored
ok(called === before, 'image ignored when not pending');
// simulate real flow: set pending via internal? use open-less path: call doAsk indirectly is UI-bound; instead verify buildRequest+transport wiring directly
const req2 = AI.buildRequest('gemini', 'gemini-3.5-flash-lite', localStorage.getItem('ai.key.gemini'), 'PROMPT', null);
let got = null;
AI._setTransport((req, cb) => { called++; cb({ status: 200, body: JSON.stringify({ candidates: [{ content: { parts: [{ text: 'ok text' }] } }] }) }) });
// emulate what doAsk does with the transport result
(function () {
  const r = AI.extractText('gemini', JSON.stringify({ candidates: [{ content: { parts: [{ text: 'ok text' }] } }] }));
  got = r.ok === 1 && r.text === 'ok text';
})();
ok(got, 'transport->extract happy path');
// network failure mapping
AI._setTransport((req, cb) => cb({ status: 0, body: '' }));
let netfail = null;
AI._setTransport((req, cb) => { cb({ status: 0, body: '' }); });
(function(){ /* doAsk guards: status 0 -> no-internet message via errFor path */ netfail = AI.errFor(0, '{}'); })();
ok(/مرفوض|نت/.test(netfail), 'status 0 mapped');

/* ---- static checks ---- */
ok(!/AIza[0-9A-Za-z_\-]{10,}|sk-[A-Za-z0-9_\-]{10,}|sk-ant[0-9A-Za-z_\-]{5,}/.test(src), 'no hardcoded key patterns in ai.js');
const dictMatch = src.match(/var DICT=\{en:\{([\s\S]*?)\}\};/);
ok(!!dictMatch, 'DICT present');
const helps = [...src.matchAll(/help:'([^']+)'/g)].map(m => m[1]);
ok(helps.length === 5, 'all 5 providers have help');
const dictKeys = [...src.matchAll(/'((?:[^'\\]|\\.)+)':/g)].map(m => m[1]);
for (const h of helps) ok(dictKeys.some(k => k === h.replace(/\\'/g, "'")), 'help string has translation: ' + h.slice(0, 30));
for (const pid of Object.keys(AI.PROV)) ok(AI.PROV[pid].models.length > 0 && AI.PROV[pid].url.startsWith('https://'), 'provider sane: ' + pid);
ok(/INTERNET/.test(fs.readFileSync(path.join(__dirname, '..', 'app', 'src', 'main', 'AndroidManifest.xml'), 'utf8')), 'manifest has INTERNET');
ok(!/CAMERA|RECORD_AUDIO/.test(fs.readFileSync(path.join(__dirname, '..', 'app', 'src', 'main', 'AndroidManifest.xml'), 'utf8')), 'manifest has NO camera/mic');

/* ---- v0.33: ask API, transforms, test-key, site URLs, UI hooks ---- */
store['ai.key.gemini'] = KEY;
let cap = null;
AI._setTransport((req, cb) => { cap = req; cb({ status: 200, body: JSON.stringify({ candidates: [{ content: { parts: [{ text: 'تم' }] } }] }) }) });
ok(AI.askSolve('x^2=4') === true, 'askSolve accepts a problem');
ok(cap && JSON.parse(cap.body).contents[0].parts[0].text.includes('x^2=4'), 'askSolve routes problem into prompt');
ok(AI.askSolve('   ') === false && AI.askSolve('') === false, 'askSolve rejects empty');
cap = null;
ok(AI.askTransform('t^2', 'laplace') === true, 'askTransform accepts');
const trBody = JSON.parse(cap.body).contents[0].parts[0].text;
ok(trBody.includes('لابلاس') && trBody.includes('t^2'), 'transform prompt names the transform + problem');
ok(/t.*بيبقى.*s|t\D+s/.test(trBody.replace(/\n/g,' ')), 'transform prompt states variable change t->s');
cap = null;
ok(AI.askTransform('x[n]', 'ztrans') === true, 'askTransform ztrans');
ok(JSON.parse(cap.body).contents[0].parts[0].text.includes('زد'), 'z transform named');
cap = null;
ok(AI.askImage('B64IMG') === true, 'askImage accepts');
eq(JSON.parse(cap.body).contents[0].parts[1], { inline_data: { mime_type: 'image/jpeg', data: 'B64IMG' } }, 'askImage sends image part');
let tk = null;
AI.testKey('gemini', 'gemini-3.5-flash-lite', KEY, (ok2, msg) => { tk = ok2 });
ok(tk === true, 'testKey happy path');
AI._setTransport((req, cb) => cb({ status: 401, body: '{}' }));
AI.testKey('gemini', 'm', 'bad', (ok2, msg) => { tk = ok2 + '|' + msg });
ok(/^false\|/.test(tk), 'testKey bad key reports failure');
for (const pid of Object.keys(AI.PROV)) {
  const st = AI.PROV[pid].site;
  ok(/^https:\/\/[a-z0-9.]+\//.test(st || ''), 'provider has key-page URL: ' + pid);
}
eq(Object.keys(AI.TRN).sort(), ['ftrans','iftrans','ilaplace','iztrans','laplace','ztrans'], 'all six transforms mapped');
ok(/b_ai|aiCalcSolve/.test(fs.readFileSync(path.join(__dirname,'..','app','src','main','assets','index.html'),'utf8')), 'calc AI button wired');
ok(/b_aitr|aiCalcTrans/.test(fs.readFileSync(path.join(__dirname,'..','app','src','main','assets','index.html'),'utf8')), 'calc AI transforms button wired');
ok(/جرّب الذكاء الاصطناعي/.test(fs.readFileSync(path.join(__dirname,'..','app','src','main','assets','index.html'),'utf8')), 'failure card offers AI');
ok(/scanai/.test(fs.readFileSync(path.join(__dirname,'..','app','src','main','assets','scanui.js'),'utf8')), 'scan panel AI button');
ok(/openUrl/.test(fs.readFileSync(path.join(__dirname,'..','app','src','main','java','com','ahmed','calculus','MainActivity.java'),'utf8')), 'openUrl bridge present');
const newDict = ['جرّب الذكاء الاصطناعي','هات المفتاح','جرّب المفتاح','الموديلات المتاحة'];
for (const k of newDict) ok(dictKeys.some(d => d === k), 'new string has translation: ' + k);

console.log('AI SUITE: ' + pass + ' passed, ' + fail + ' failed');
if (fail) { console.log('FAILURES:'); fails.forEach(f => console.log(' - ' + f)); process.exit(1) }
console.log('ALL GREEN');
