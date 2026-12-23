/* Message coverage check: every user-facing message must come out in one language.

   Loads the real assets, translates each candidate (collected by msgsrc.py) the way the app
   does, and fails if any English string still contains Arabic. That is the bug Ahmed hit:
   "⚠ مفيش Ans لسه" turned into "there is no Ans لسه, Compute حاجة first".

   Run from the repo root:  python3 tests/i18n/msgsrc.py && node tests/i18n/msgcover.js
   Optional argument: a language code (en, es, fr, de, pt, tr, zh). Default en. */
const fs = require('fs');
const path = require('path');
global.window = global;
global.document = { documentElement: {}, createTreeWalker() {} };
/* second argument (optional): an assets folder to test, e.g. one extracted from a built APK */
const A = process.argv[3] || path.join(__dirname, '..', '..', 'app', 'src', 'main', 'assets');
eval(fs.readFileSync(path.join(A, 'msgs.js'), 'utf8'));
eval(fs.readFileSync(path.join(A, 'i18n_data.js'), 'utf8'));
eval(fs.readFileSync(path.join(A, 'i18n.js'), 'utf8'));

const lang = process.argv[2] || 'en';
const cands = JSON.parse(fs.readFileSync('/tmp/msg_candidates.json', 'utf8'));
/* language names are shown in their own script on purpose, in every UI language */
const ALLOW = new Set(['العربية', 'English']);
const bad = [];
for (const s of cands) {
  if (ALLOW.has(s)) continue;
  /* the strict check: the message itself must translate fully. The Tmsg fallback in the app is
     only a safety net, so a message that needs it counts as a failure here. */
  const t = I18N.T(s, lang);
  if (I18N.HAS.test(String(t))) bad.push([s, t]);
}
console.log(lang + ': messages checked', cands.length, '| still mixed:', bad.length);
for (const [s, t] of bad.slice(0, 40)) console.log('  -', s.slice(0, 90), '\n    ->', String(t).slice(0, 110));
if (bad.length) process.exit(1);
console.log('OK: every message reads as one language');
