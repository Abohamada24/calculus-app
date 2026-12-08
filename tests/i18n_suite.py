"""i18n coverage: every UI language has the same keys as English, math ($..$) is preserved, rules/why complete,
Chinese is real Chinese (not copied English), the language picker lists it, and no Arabic leaks through T()."""
import json, re, os, sys, subprocess
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'src', 'main', 'assets')
data = json.loads(re.match(r'window\.I18N_DATA=(\{.*\});?\s*$', open(os.path.join(A, 'i18n_data.js'), encoding='utf8').read(), re.S).group(1))
bad = 0
def chk(c, m):
    global bad
    if not c: bad += 1; print('FAIL', m)
LANGS = ('en', 'es', 'fr', 'de', 'pt', 'tr', 'zh')
base = set(data['en'])
for l in LANGS:
    chk(set(data[l]) == base, '%s keys differ from en: missing %d extra %d' % (l, len(base - set(data[l])), len(set(data[l]) - base)))
    chk(all(v.strip() for v in data[l].values()), '%s has empty translations' % l)
for sec in ('rules', 'why'):
    for l in LANGS[1:]:
        chk(set(data[sec][l]) == set(data[sec]['fr']), '%s.%s keys' % (sec, l))
        chk(all(v.strip() for v in data[sec][l].values()), '%s.%s empty' % (sec, l))
M = lambda s: re.findall(r'\$[^$]*\$', s)
for l in LANGS[1:]:
    for k, v in data['why'][l].items(): chk(M(k) == M(v), 'why math %s: %s' % (l, k[:40]))
    for k in base:
        e = data['en'][k]
        if '$' in e: chk(M(e) == M(data[l][k]), 'math %s: %s' % (l, e[:40]))
zh = data['zh']; cjk = re.compile(r'[\u4e00-\u9fff]')
n_cjk = sum(1 for v in zh.values() if cjk.search(v))
chk(n_cjk >= 0.97 * len(zh), 'zh mostly not Chinese: %d/%d' % (n_cjk, len(zh)))
chk(sum(1 for v in data['rules']['zh'].values() if cjk.search(v)) >= 60, 'zh rules not Chinese')
chk(sum(1 for v in data['why']['zh'].values() if cjk.search(v)) >= 36, 'zh why not Chinese')
chk(not any(re.search('[\u0600-\u06FF]', v) for v in zh.values()), 'Arabic inside zh text')
js = open(os.path.join(A, 'i18n.js'), encoding='utf8').read()
chk("['zh','中文']" in js, 'LANGS lacks zh')
chk('<option value="zh">' in open(os.path.join(A, 'index.html'), encoding='utf8').read(), 'picker lacks zh')
# runtime: T() on a sample in zh has no Arabic left, uses CJK punctuation, joins without spaces
t = r'''global.window=global;global.document={documentElement:{},createTreeWalker(){}};const fs=require('fs');
eval(fs.readFileSync(process.argv[1]+'/i18n_data.js','utf8'));eval(fs.readFileSync(process.argv[1]+'/i18n.js','utf8'));
const out=[];const T=s=>I18N.T(s,'zh');
out.push(T('نطلّع الثابت 1/5 بره التكامل'));out.push(T('هل هما متكافئان؟'));out.push(T('لا يوجد'));out.push(T('نعوّض الحدود: F(1) − F(0) = pi/4'));
console.log(JSON.stringify(out))'''
r = subprocess.run(['node', '-e', t, A], capture_output=True, text=True)
out = json.loads(r.stdout or '[]')
chk(len(out) == 4 and not any(re.search('[\u0600-\u06FF]', o) for o in (out[0], out[2], out[3])) and out[1].split()[0]=='هل', 'runtime T zh: %s %s' % (out, r.stderr[:100]))
chk(len(out) == 4 and cjk.search(out[0]) and ' ' not in out[0].replace('1/5', '').strip().replace(' ', ''), 'zh output spacing')
chk(len(out) == 4 and '?' not in out[1], 'zh question mark ASCII: %s' % out[1:2])

# new v0.41.1 step phrases: no Arabic left in any language
t2 = r'''global.window=global;global.document={documentElement:{},createTreeWalker(){}};const fs=require('fs');
eval(fs.readFileSync(process.argv[1]+'/i18n_data.js','utf8'));eval(fs.readFileSync(process.argv[1]+'/i18n.js','utf8'));
const P=['مشتقة عند نقطة','المشتقة غير معرّفة عند','الدالة بتكبر بلا حدود عند','ومساحتها هناك بتزيد من غير حد','الناتج على كل المحور','القيمة المطلقة بتغيّر الصيغة عند الصفر','نكامل كل جزء على حدة ونوصلهم بحيث الدالة تفضل متصلة'];
const bad=[];['en','es','fr','de','pt','tr','zh'].forEach(l=>P.forEach(p=>{if(/[\u0600-\u06FF]/.test(I18N.T(p,l)))bad.push(l+':'+p)}));console.log(JSON.stringify(bad))'''
r2 = subprocess.run(['node', '-e', t2, A], capture_output=True, text=True)
chk(r2.stdout.strip() == '[]', 'new phrases leak Arabic: %s %s' % (r2.stdout[:200], r2.stderr[:100]))
print('i18n_suite', 'FAILS %d' % bad if bad else 'ALL GREEN')
sys.exit(1 if bad else 0)
