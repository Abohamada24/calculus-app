# Roadmap

Plans, not promises. Ideas come from user feedback and from reading other open projects (ideas only, no code or assets copied).

## Done
- **v0.40 (beta)**: user-defined functions: define, save, call, evaluate, differentiate, integrate and plot them (for example `L(t) = integral of t*e^(-s*t) from 0 to oo dt`, then `L(t^2)`).
- **v0.25**: Bode, Nyquist and phase-portrait plots for engineering courses.
- **v0.24**: prime factors and number facts for integer input (as sympy_gamma shows).
- **v0.20**: sub-steps inside a step (tap to expand), as in step-by-step solvers like mathsteps.
- **v0.13**: **PDF export of steps** (Android print dialog, offline) and graph **Trace** (tap or drag to read x and y).

## Next
- **Interactive graph**: sliders for parameters, pinch zoom, tap on an extremum to read it.
- Translate the long step sentences in es, fr, de, pt, tr.

## Later
- Scan or handwriting input (needs an offline model; size and licence to be checked).
- j-notation and polar-angle display for complex numbers and phasors.
- Mortgage / finance helpers and theme colours (as in simple calculator apps).
- Known gaps: integral of `sqrt(tan x)` (no closed form; the app says so instead of answering wrong), matrices in Ans, compound units like `5 kN * 3 m`.

## Reference projects and licences
| Project | Licence (GitHub API) | Use |
|---|---|---|
| tranleduy2000/ncalc | GPL-3.0, archived | idea only (feature list, LaTeX results) |
| axkr/symja_android_library | GPL-3.0 | idea only |
| FossifyOrg/Calculator | GPL-3.0 | idea only |
| google/mathsteps | Apache-2.0, archived | idea only (sub-steps with change types) |
| sympy/sympy_gamma | not stated | idea only |
