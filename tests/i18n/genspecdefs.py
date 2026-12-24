"""Generate the English rows for the special-function definition sentences.

Every antiderivative that lands on a special function shows one honest sentence:
"no elementary antiderivative; the result is written with X, defined as ...".
The Arabic sentence is built in engine.spec_sentence(); this script prints the matching
msgs.js rows so the sentence is translated as a whole, never word by word.

Run from the repo root: python3 tests/i18n/genspecdefs.py
"""
import os, sys, json

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'app', 'src', 'main', 'python'))
import engine  # noqa: E402

EN = {
    'Ei': "This integral has no elementary antiderivative: the result is written with the exponential integral Ei, defined as Ei(u) = \u222b e^t/t dt from \u2212\u221e to u (principal value at 0)",
    'li': "This integral has no elementary antiderivative: the result is written with the logarithmic integral li, defined as li(u) = \u222b dt/ln t from 0 to u (principal value)",
    'Si': "This integral has no elementary antiderivative: the result is written with the sine integral Si, defined as Si(u) = \u222b sin t/t dt from 0 to u",
    'Ci': "This integral has no elementary antiderivative: the result is written with the cosine integral Ci, defined as Ci(u) = \u2212\u222b cos t/t dt from u to \u221e",
    'Shi': "This integral has no elementary antiderivative: the result is written with the hyperbolic sine integral Shi, defined as Shi(u) = \u222b sinh t/t dt from 0 to u",
    'Chi': "This integral has no elementary antiderivative: the result is written with the hyperbolic cosine integral Chi, defined as Chi(u) = \u03b3 + ln u + \u222b (cosh t \u2212 1)/t dt from 0 to u",
    'erf': "This integral has no elementary antiderivative: the result is written with the error function erf, defined as erf(u) = (2/\u221a\u03c0) \u222b e^(\u2212t\u00b2) dt from 0 to u",
    'erfc': "This integral has no elementary antiderivative: the result is written with the complementary error function erfc, defined as erfc(u) = 1 \u2212 erf(u) = (2/\u221a\u03c0) \u222b e^(\u2212t\u00b2) dt from u to \u221e",
    'erfi': "This integral has no elementary antiderivative: the result is written with the imaginary error function erfi, defined as erfi(u) = (2/\u221a\u03c0) \u222b e^(t\u00b2) dt from 0 to u",
    'fresnels': "This integral has no elementary antiderivative: the result is written with the Fresnel integral S, defined as S(u) = \u222b sin(\u03c0 t\u00b2/2) dt from 0 to u",
    'fresnelc': "This integral has no elementary antiderivative: the result is written with the Fresnel integral C, defined as C(u) = \u222b cos(\u03c0 t\u00b2/2) dt from 0 to u",
    'polylog': "This integral has no elementary antiderivative: the result is written with the polylogarithm Li, defined as Li_s(u) = \u03a3 u^k/k^s from k = 1 to \u221e",
    'besselj': "This integral has no elementary antiderivative: the result is written with the Bessel function of the first kind J, where J_n(u) solves Bessel's equation u\u00b2y\u2033 + u y\u2032 + (u\u00b2 \u2212 n\u00b2) y = 0",
    'bessely': "This integral has no elementary antiderivative: the result is written with the Bessel function of the second kind Y, the solution independent of J_n in Bessel's equation",
    'besseli': "This integral has no elementary antiderivative: the result is written with the modified Bessel function I, where I_n(u) solves u\u00b2y\u2033 + u y\u2032 \u2212 (u\u00b2 + n\u00b2) y = 0",
    'besselk': "This integral has no elementary antiderivative: the result is written with the modified Bessel function K, the second solution of the modified Bessel equation",
    'uppergamma': "This integral has no elementary antiderivative: the result is written with the upper incomplete gamma \u0393, defined as \u0393(a,u) = \u222b t^(a\u22121) e^(\u2212t) dt from u to \u221e",
    'lowergamma': "This integral has no elementary antiderivative: the result is written with the lower incomplete gamma \u03b3, defined as \u03b3(a,u) = \u222b t^(a\u22121) e^(\u2212t) dt from 0 to u",
    'expint': "This integral has no elementary antiderivative: the result is written with the exponential integral E, defined as E_n(u) = \u222b e^(\u2212u t)/t^n dt from 1 to \u221e",
    'zeta': "This integral has no elementary antiderivative: the result is written with the zeta function \u03b6, defined as \u03b6(s) = \u03a3 1/k^s from k = 1 to \u221e",
    'hyper': "This integral has no elementary antiderivative: the result is written with the generalized hypergeometric pFq, defined as pFq(a1\u2026ap; b1\u2026bq; u) = \u03a3 (a1)_k\u2026(ap)_k/((b1)_k\u2026(bq)_k) \u00b7 u^k/k! from k = 0 to \u221e",
}


def rows():
    out = []
    for cls, name, dfn, _ in engine._SPEC_INFO:
        key = cls.__name__
        en = EN.get(key)
        if en is None:
            raise SystemExit('no English row for ' + key)
        ar = engine.spec_sentence(cls)
        out.append((ar, en))
    return out


if __name__ == '__main__':
    print(json.dumps(rows(), ensure_ascii=False, indent=0))
