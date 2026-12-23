/* fb_suite.js - DEV tests for the feedback log (app/src/main/assets/fb.js).
   Runs in node with stubs: no browser, no network. The form endpoint is
   always a mock. Nothing but the failed/corrected entries plus plain counts
   may leave the device: the payload is asserted field by field. */
'use strict';
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'fb.js');
const src = fs.readFileSync(SRC, 'utf8');
const IDX = fs.readFileSync(path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'index.html'), 'utf8');
const SCANUI = fs.readFileSync(path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'scanui.js'), 'utf8');
const AI = fs.readFileSync(path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'ai.js'), 'utf8');
const GRADLE = fs.readFileSync(path.join(__dirname, '..', 'app', 'build.gradle'), 'utf8');

let pass = 0, fail = 0; const fails = [];
function ok(cond, name) { if (cond) { pass++ } else { fail++; fails.push(name) } }
function eq(a, b, name) { ok(JSON.stringify(a) === JSON.stringify(b), name + ' | got ' + JSON.stringify(a)) }

function mkenv(ver) {
  const store = {};
  const localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v) },
    removeItem: k => { delete store[k] }
  };
  const appended = [];
  const document = {
    getElementById: i => (i === 'menul' ? { appendChild() {} } : null),
    createElement: () => { const e = { style: {}, children: [], setAttribute() {}, addEventListener() {},
      appendChild(c) { e.children.push(c); e.lastChild = c; return c } }; return e },
    createTextNode: t => ({ text: t }),
    body: { appendChild(c) { appended.push(c) } }
  };
  const tiles = [];
  const formDatas = [];
  class FormData { constructor() { this.fields = {}; formDatas.push(this) } append(k, v) { this.fields[k] = v } }
  const window = {
    localStorage, document, APPVER: ver, navigator: { onLine: true }, FormData,
    mhead: () => {}, mtile: (t, fn, ic, nm) => tiles.push([t, nm]),
    addEventListener: () => {}
  };
  window.window = window;
  return { store, window, appended, tiles, formDatas };
}
function load(env) {
  const { window } = env;
  const fn = new Function('window', 'document', 'localStorage', 'navigator', 'mhead', 'mtile', 'FormData', src);
  fn(window, window.document, window.localStorage, window.navigator, window.mhead, window.mtile, window.FormData);
  return window.FB;
}
function fetchOk(calls) { return (url, opts) => { calls.push({ url, opts }); return Promise.resolve({}) }; }
function fetchBad(calls) { return (url, opts) => { calls.push({ url, opts }); return Promise.reject(new Error('net')) }; }
const asyncT = (name, p, check) => p.then(r => { check(r); ok(true, name) }).catch(e => { fail++; fails.push(name + ' threw ' + e) });

(async function(){
/* recording */
{
  const env = mkenv('0.35.0'); const F = load(env);
  F.op('ok', 'calc', 'diff(x^2,x)', '', '');
  F.op('fail', 'calc', 'int(sin, x)', 'cannot solve', '');
  const b = F._buf();
  eq(b.length, 2, 'two ops recorded');
  eq([b[0].k, b[1].k], ['ok', 'fail'], 'kinds recorded');
  eq(b[1].s, 0, 'failure is pending');
  eq(b[0].s, 1, 'ok is local-only');
  eq(b[1].v, '0.35.0', 'app version on entry');
  eq(F.pending(), 1, 'pending counts unsent failures');
  eq(F.summary(), { ok: 1, fail: 1, fixed: 0, wrong: 0 }, 'summary counts');
}
/* duplicate failures collapse: the retry that lands 1-4 s later is the same failure, not a second one */
{
  const env = mkenv('0.43.0'); const F = load(env);
  const realNow = Date.now; let t = 1000000; Date.now = () => t;
  F.op('fail', 'calc', 'int(sec(x)^2,x)', 'stuck', '');
  t += 2000; F.op('fail', 'calc', 'int(sec(x)^2,x)', 'stuck', '');
  eq(F._buf().length, 1, 'retry within the window is counted once');
  t += 2000; F.op('fail', 'calc', 'int(tan(x)^3,x)', 'stuck', '');
  eq(F._buf().length, 2, 'a different failure is still recorded');
  t += 20000; F.op('fail', 'calc', 'int(sec(x)^2,x)', 'stuck', '');
  eq(F._buf().length, 3, 'the same failure after the window counts as a new attempt');
  F.op('ok', 'calc', 'diff(x^2,x)', '', ''); F.op('ok', 'calc', 'diff(x^2,x)', '', '');
  eq(F._buf().length, 5, 'successes are not collapsed');
  Date.now = realNow;
}
/* truncation */
{
  const env = mkenv('0.35.0'); const F = load(env);
  F.op('fail', 'calc', 'x'.repeat(1000), 'e'.repeat(500), 'd'.repeat(500));
  const b = F._buf();
  eq([b[0].in.length, b[0].er.length, b[0].d.length], [240, 160, 300], 'fields truncated');
}
/* buffer cap: sent/ok rows dropped before pending failures */
{
  const env = mkenv('0.35.0'); const F = load(env);
  for (let i = 0; i < 280; i++) F.op('ok', 'calc', 'ok' + i);
  for (let i = 0; i < 60; i++) F.op('fail', 'calc', 'f' + i, 'boom');
  const b = F._buf();
  ok(b.length <= 300, 'buffer capped at 300');
  eq(F.pending(), 60, 'all 60 failures kept under cap');
  eq(F.summary().ok, 40, 'ok rows capped at 40');
}
/* consent gating: off means no request at all */
{
  const env = mkenv('0.35.0'); const F = load(env); const calls = [];
  F._setFetch(fetchOk(calls));
  F.op('fail', 'calc', 'int(x,x)', 'boom');
  await asyncT('send while off is skipped', F.sendNow(false), r => {
    eq(r.skip, 'off', 'skip reason off'); eq(calls.length, 0, 'no request while off');
  });
  eq(F.pending(), 1, 'failure still pending after off skip');
  /* manual send-now with force while off: also no (dialog force only works when on? no: force bypasses off) */
  await asyncT('forced send goes even when off (send-now button is explicit consent)', F.sendNow(true), r => {
    eq(r.sent, 1, 'one entry sent'); eq(calls.length, 1, 'one request made');
  });
  eq(F.pending(), 0, 'pending cleared after success');
}
/* offline: silent, nothing sent, log kept */
{
  const env = mkenv('0.35.0'); const F = load(env); const calls = [];
  env.window.navigator.onLine = false;
  F._setFetch(fetchOk(calls));
  env.store['fb.on'] = '1';
  F.op('fail', 'ocr', '', 'no-text');
  await asyncT('offline send skipped silently', F.sendNow(false), r => {
    eq(r.skip, 'offline', 'skip reason offline'); eq(calls.length, 0, 'no request while offline');
  });
  eq(F.pending(), 1, 'failure kept for later');
}
/* payload contents: failures only, no user data fields */
{
  const env = mkenv('0.35.0'); const F = load(env); const calls = [];
  F._setFetch(fetchOk(calls));
  env.store['fb.on'] = '1';
  F.op('ok', 'calc', 'diff(x^2,x)', '', '');
  F.op('fail', 'calc', 'int(sec(x)^2,x)', 'stuck', '');
  F.op('fixed', 'ocr', 'sec^2x', '', 'sec(x)^2');
  F.op('wrong', 'calc', 'diff(x^3,x)', '', '3x^2');
  await asyncT('payload has the 3 non-ok entries', F.sendNow(false), r => eq(r.sent, 3, 'three sent'));
  eq(calls.length, 1, 'one POST');
  eq(calls[0].url, F.FORM, 'POST goes to the form endpoint only');
  eq(calls[0].opts.method, 'POST', 'method POST');
  eq(calls[0].opts.mode, 'no-cors', 'no-cors mode');
  const fd = env.formDatas[0];
  const keys = Object.keys(fd.fields);
  eq(keys, [F.ENTRY], 'exactly one form field');
  const p = JSON.parse(fd.fields[F.ENTRY]);
  eq(p.v, '0.35.0', 'payload version');
  eq(p.rows.length, 3, 'three rows');
  eq(p.rows.map(r => r.k), ['fail', 'fixed', 'wrong'], 'failure kinds only, ok excluded');
  eq(p.sum, { ok: 1, fail: 1, fixed: 1, wrong: 1 }, 'counts include local oks');
  const allowed = ['a', 'd', 'er', 'in', 'k', 't'];
  ok(p.rows.every(r => JSON.stringify(Object.keys(r).sort()) === JSON.stringify(allowed)), 'rows carry only k,a,in,er,d,t: no ids, no photos, no device data');
  ok(!/image|b64|photo|device|uuid|imei|mail|name/i.test(JSON.stringify(Object.keys(p))), 'no data-bearing keys in payload');
}
/* sent rows are dropped, ok rows stay local; second send is empty */
{
  const env = mkenv('0.35.0'); const F = load(env); const calls = [];
  F._setFetch(fetchOk(calls));
  env.store['fb.on'] = '1';
  F.op('ok', 'calc', 'x', '', '');
  F.op('fail', 'calc', 'y', 'boom');
  await asyncT('first send', F.sendNow(false), r => eq(r.sent, 1, 'one sent'));
  eq(F._buf().length, 1, 'only the ok row left');
  await asyncT('second send has nothing new', F.sendNow(false), r => eq(r.skip, 'empty', 'empty skip'));
  eq(calls.length, 1, 'still one request total');
}
/* network error: silent, entries kept for the next try */
{
  const env = mkenv('0.35.0'); const F = load(env); const calls = [];
  F._setFetch(fetchBad(calls));
  env.store['fb.on'] = '1';
  F.op('fail', 'ai', 'diff(x,x)', 'http 429: quota');
  await asyncT('net error skip', F.sendNow(false), r => eq(r.skip, 'net', 'net skip'));
  eq(F.pending(), 1, 'entry kept after net error');
}
/* send cap: at most 60 rows per send, oldest overflow kept */
{
  const env = mkenv('0.35.0'); const F = load(env); const calls = [];
  F._setFetch(fetchOk(calls));
  env.store['fb.on'] = '1';
  for (let i = 0; i < 70; i++) F.op('fail', 'calc', 'f' + i, 'boom');
  await asyncT('send capped at 60', F.sendNow(false), r => eq(r.sent, 60, 'sixty sent'));
  eq(F.pending(), 10, 'ten left for next time');
  await asyncT('second send takes the rest', F.sendNow(false), r => eq(r.sent, 10, 'remaining ten'));
}
/* payload byte cap: shrinks rows until it fits */
{
  const env = mkenv('0.35.0'); const F = load(env); const calls = [];
  F._setFetch(fetchOk(calls));
  env.store['fb.on'] = '1';
  for (let i = 0; i < 50; i++) F.op('fail', 'calc', 'x'.repeat(240) + i, 'e'.repeat(160), 'd'.repeat(300));
  await asyncT('big send', F.sendNow(false), r => ok(r.sent >= 1 && r.sent <= 60, 'some rows sent'));
  const p = env.formDatas[0].fields[F.ENTRY];
  ok(p.length <= 9000, 'payload within byte cap, got ' + p.length);
}
/* menu tile registered */
{
  const env = mkenv('0.35.0'); load(env);
  ok(env.tiles.some(t => t[0] === 'التقارير' && t[1] === 'Reports'), 'reports menu tile');
}
/* APPVER matches versionName */
{
  const vn = (GRADLE.match(/versionName "([^"]+)"/) || [])[1];
  const av = (IDX.match(/APPVER="([^"]+)"/) || [])[1];
  eq(av, (vn || '').replace('-dev', ''), 'APPVER matches versionName');
}
/* hooks are wired */
{
  ok(IDX.includes('<script src="fb.js"></script>'), 'fb.js included in index.html');
  ok(IDX.includes("FB.op(r.ok?'ok':'fail',r.kind||el"), 'engine show() hook');
  ok(IDX.includes("FB.op('wrong',r.kind||'calc'"), 'wrong-answer button hook');
  ok(SCANUI.includes("FB.op('fixed','ocr'"), 'scan corrected hook');
  ok(SCANUI.includes("FB.op('fail','ocr','','no-text')"), 'scan empty-read hook');
  ok(SCANUI.includes("FB.op('fail','ocr','','img-load')"), 'scan image-load hook');
  ok(AI.includes("FB.op('fail','ai',_pin,'net'"), 'ai net-failure hook');
  ok(AI.includes("FB.op('ok','ai',_pin"), 'ai success hook');
  ok(AI.includes("'http '+r.status"), 'ai http-error hook');
}
/* static: the module itself holds no image data paths and no user identifiers */
{
  ok(!/b64|toDataURL|pickImage/.test(src), 'fb.js never touches images');
  ok(!/imei|uuid|deviceId|getDeviceId|ANDROID_ID/i.test(src), 'fb.js has no device identifiers');
  ok(/fb\.on/.test(src), 'consent key present');
}

})().then(() => {
  console.log('fb_suite: ' + pass + ' pass, ' + fail + ' fail');
  if (fails.length) { console.log('FAILURES:'); fails.forEach(f => console.log(' - ' + f)) }
  process.exit(fail ? 1 : 0);
}).catch(e => { console.log('fb_suite harness error: ' + e); process.exit(1) });
