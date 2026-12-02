/* upd_suite.js - DEV tests for the update check (app/src/main/assets/upd.js).
   Runs in node with stubs: no browser, no network. The releases response is
   always a mock. No user data is ever sent: the request is asserted to be a
   plain GET to the public releases API. */
'use strict';
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'upd.js');
const src = fs.readFileSync(SRC, 'utf8');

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
  const window = {
    localStorage, document, APPVER: ver, navigator: { onLine: true },
    mhead: () => {}, mtile: (t, fn, ic, nm) => tiles.push([t, nm]),
    addEventListener: () => {}
  };
  window.window = window;
  return { store, window, appended, tiles };
}
function load(env) {
  const { window } = env;
  const fn = new Function('window', 'document', 'localStorage', 'navigator', 'mhead', 'mtile', src);
  fn(window, window.document, window.localStorage, window.navigator, window.mhead, window.mtile);
  return window.UPD;
}
function mockRelease(tag, extra) {
  return Object.assign({
    tag_name: tag, name: tag + ': title', body: '- first new thing\n- second thing',
    html_url: 'https://github.com/Abohamada24/calculus-app/releases/tag/' + tag,
    assets: [{ name: 'calculus-arm64.apk', browser_download_url: 'https://github.com/x/calculus-arm64.apk' },
             { name: 'source.zip', browser_download_url: 'https://github.com/x/source.zip' }]
  }, extra || {});
}
function fetchWith(payload, calls) {
  return (url, opts) => { calls.push({ url, opts }); return Promise.resolve({ ok: true, json: () => Promise.resolve(payload) }) };
}
const asyncT = (name, p) => p.then(() => ok(true, name)).catch(e => { fail++; fails.push(name + ' threw ' + e) });

/* version compare */
{
  const env = mkenv('0.34.0'); const U = load(env);
  eq(U.newer('v0.34.1', '0.34.0'), 1, 'patch newer');
  eq(U.newer('v0.35.0', '0.34.0'), 1, 'minor newer');
  eq(U.newer('v1.0.0', '0.34.0'), 1, 'major newer');
  eq(U.newer('v0.34.0', '0.34.0'), 0, 'same not newer');
  eq(U.newer('v0.34.0', '0.34.0-dev'), 0, 'same vs dev suffix');
  eq(U.newer('v0.33.0', '0.34.0'), -1, 'older not newer');
  eq(U.newer('v0.34', '0.34.0'), 0, 'short tag equals');
}

/* newer release -> dialog with notes + apk link */
let t1;
{
  const env = mkenv('0.34.0'); const U = load(env); const calls = [];
  U._setFetch(fetchWith(mockRelease('v0.35.0'), calls));
  t1 = U.checkNow(false, r => {
    ok(r.shown === 'v0.35.0', 'newer: dialog shown');
    ok(r.apk === 'https://github.com/x/calculus-arm64.apk', 'newer: arm64 apk picked');
    ok(env.appended.some(e => e.id === 'updbox'), 'newer: dialog in DOM');
  });
  ok(calls.length === 1 && calls[0].url === U.APIU, 'one plain request to releases API');
  ok(!calls[0].opts.method || calls[0].opts.method === 'GET', 'request is a GET');
  ok(JSON.stringify(calls[0].opts.headers || {}) === JSON.stringify({ Accept: 'application/vnd.github+json' }), 'no user-data headers');
}
/* same version -> silent */
let t2;
{
  const env = mkenv('0.34.0'); const U = load(env); const calls = [];
  U._setFetch(fetchWith(mockRelease('v0.34.0'), calls));
  t2 = U.checkNow(false, r => { ok(r.skip === 'none', 'same: silent'); ok(!env.appended.some(e => e.id === 'updbox'), 'same: no dialog') });
}
/* older release -> silent */
let t3;
{
  const env = mkenv('0.34.0'); const U = load(env);
  U._setFetch(fetchWith(mockRelease('v0.32.0'), []));
  t3 = U.checkNow(false, r => ok(r.skip === 'none', 'older: silent'));
}
/* malformed payloads -> silent, no throw */
let t4;
{
  const env = mkenv('0.34.0'); const U = load(env);
  U._setFetch(fetchWith({}, []));
  t4 = U.checkNow(false, r => ok(r.skip === 'bad', 'malformed empty: silent')).then(() => {
    const env2 = mkenv('0.34.0'); const U2 = load(env2);
    U2._setFetch(fetchWith({ tag_name: 42 }, []));
    return U2.checkNow(false, r => ok(r.skip === 'none' || r.skip === 'bad' || r.shown === '42', 'malformed numeric tag handled'));
  }).then(() => {
    const env3 = mkenv('0.34.0'); const U3 = load(env3);
    U3._setFetch((u, o) => Promise.resolve({ ok: true, json: () => Promise.reject(new Error('bad json')) }));
    return U3.checkNow(false, r => ok(r.skip === 'net', 'malformed json: silent'));
  });
}
/* no internet: fetch rejects -> silent; navigator offline -> no request at all */
let t5;
{
  const env = mkenv('0.34.0'); const U = load(env);
  U._setFetch(() => Promise.reject(new Error('down')));
  t5 = U.checkNow(false, r => { ok(r.skip === 'net', 'no internet: silent'); ok(!env.appended.some(e => e.id === 'updbox'), 'no internet: no dialog') }).then(() => {
    const env2 = mkenv('0.34.0'); env2.window.navigator.onLine = false; const U2 = load(env2);
    let called = 0; U2._setFetch(() => { called++; return Promise.reject(new Error('x')) });
    return U2.checkNow(false, r => { ok(r.skip === 'offline' && called === 0, 'offline navigator: no request sent') });
  });
}
/* dismissed version not shown again, next version is */
let t6;
{
  const env = mkenv('0.34.0'); const U = load(env); const calls = [];
  U._setFetch(fetchWith(mockRelease('v0.35.0'), calls));
  env.store['upd.dismiss'] = 'v0.35.0';
  t6 = U.checkNow(false, r => { ok(r.skip === 'dismissed', 'dismissed: not shown'); ok(!env.appended.some(e => e.id === 'updbox'), 'dismissed: no dialog') }).then(() => {
    const U2 = U; // same storage
    U2._setFetch(fetchWith(mockRelease('v0.36.0'), calls));
    return U2.checkNow(false, r => ok(r.shown === 'v0.36.0', 'newer after dismiss: shown again'));
  });
}
/* off switch: no request at all; force (check-now) still works */
let t7;
{
  const env = mkenv('0.34.0'); const U = load(env);
  env.store['upd.off'] = '1';
  let called = 0; U._setFetch(() => { called++; return Promise.resolve({ ok: true, json: () => Promise.resolve(mockRelease('v0.35.0')) }) });
  t7 = U.checkNow(false, r => { ok(r.skip === 'off' && called === 0, 'off switch: no request') }).then(() =>
    U.checkNow(true, r => ok(r.shown === 'v0.35.0' && called === 1, 'manual check-now overrides off')));
}
/* missing apk asset -> falls back to releases page */
let t8;
{
  const env = mkenv('0.34.0'); const U = load(env);
  U._setFetch(fetchWith(mockRelease('v0.35.0', { assets: [] }), []));
  t8 = U.checkNow(false, r => ok(r.shown === 'v0.35.0' && r.apk === '', 'no apk asset: releases-page fallback'));
}
/* menu tile registered */
{
  const env = mkenv('0.34.0'); load(env);
  ok(env.tiles.some(t => t[0] === 'التحديث'), 'menu tile registered');
}
/* APPVER matches the build */
{
  const gradle = fs.readFileSync(path.join(__dirname, '..', 'app', 'build.gradle'), 'utf8');
  const gv = (gradle.match(/versionName "([0-9.]+(?:-[a-z0-9.]+)?)"/) || [])[1];
  const idx = fs.readFileSync(path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'index.html'), 'utf8');
  ok(idx.includes('window.APPVER="' + gv + '"'), 'APPVER matches versionName (' + gv + ')');
  ok(idx.includes('<script src="upd.js"></script>'), 'upd.js loaded');
  ok(idx.indexOf('window.APPVER') < idx.indexOf('upd.js'), 'APPVER set before upd.js loads');
}
/* static: no user data, no corpus, no keys */
ok(!/AIza|sk-[A-Za-z0-9]|localStorage\.getItem\('ai\./.test(src), 'no keys or AI storage touched');
ok(!/fetch\([^)]*method|navigator\.sendBeacon|XMLHttpRequest/.test(src), 'single plain fetch pattern only');

Promise.all([t1, t2, t3, t4, t5, t6, t7, t8]).then(() => {
  console.log('UPD SUITE: ' + pass + ' passed, ' + fail + ' failed');
  if (fail) { console.log('FAILURES:'); fails.forEach(f => console.log(' - ' + f)); process.exit(1) }
  console.log('ALL GREEN');
});
