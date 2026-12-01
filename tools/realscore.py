import json, re, sys
P = "'"
def primes(s):
    return s.replace('y' + P * 3, 'D3').replace('y' + P * 2, 'D2').replace('y' + P, 'D1')
def canon_exp(s):
    return primes(s.replace(' ', '').replace('*', ''))
def canon_got(s):
    s = re.sub(r'^\d{1,2}\.', '', s.replace(' ', ''))
    s = s.replace('*', '').replace('..', '.')
    s = re.sub(r'\(\(dy\)/\(dx\)\)', 'D1', s)
    s = re.sub(r'\(\(d([a-zA-Z])\)/\(d([a-zA-Z])\)\)', r'd\1/d\2', s)
    return primes(s)
def strip(s):  # structure-blind: all parentheses removed, so fraction/exponent paren style is not an error
    return s.replace('(', '').replace(')', '').replace('dy/dx', 'D1')
def lev(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p = d[:]; d[0] = i
        for j, y in enumerate(b, 1): d[j] = min(p[j] + 1, d[j - 1] + 1, p[j - 1] + (x != y))
    return d[-1]
def score(path, show=False):
    R = json.load(open(path)); ex = 0; sim = 0
    for r in R:
        e = strip(canon_exp(r['exp'])); g = strip(canon_got(r['got']))
        ok = e == g; ex += ok; sim += 1 - lev(e, g) / max(1, len(e))
        if show and not ok: print(r['id'], '\n  exp', e, '\n  got', g)
    return ex, len(R), 100 * sim / len(R)
if __name__ == '__main__':
    for p in sys.argv[1:]: print(p, 'exact %d/%d sim %.1f%%' % score(p))
