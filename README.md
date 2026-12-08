<p align="center"><img src="docs/banner.png" alt="d/dx banner" width="100%"></p>

<p align="center">
<a href="../../releases/latest"><img alt="release" src="https://img.shields.io/github/v/release/Abohamada24/calculus-app"></a>
<a href="LICENSE"><img alt="license" src="https://img.shields.io/badge/license-MIT-blue"></a>
<img alt="platform" src="https://img.shields.io/badge/platform-Android%20%7C%20desktop-3ddc84">
<img alt="offline" src="https://img.shields.io/badge/internet%20permission-none-success">
<img alt="languages" src="https://img.shields.io/badge/languages-7-orange">
<img alt="ads" src="https://img.shields.io/badge/ads-none-lightgrey">
</p>

<p align="center">
<a href="https://github.com/Abohamada24/calculus-app/releases/latest"><img alt="Download the app (APK)" src="https://img.shields.io/badge/%E2%AC%87%20DOWNLOAD%20THE%20APP-Android%20APK-3ddc84?style=for-the-badge&logoColor=white" height="56"></a>
</p>
<p align="center"><sub>Tap the green button to open the latest release page. (<a href="../../releases">All versions and notes</a>)</sub></p>

### Install in 4 steps (no GitHub knowledge needed)
1. On your Android phone, tap the green **DOWNLOAD THE APP** button above. It opens the release page. Scroll down to **Assets** and tap **calculus-arm64.apk**. If your browser warns that the file "may be harmful", tap **Download anyway**. The app is safe and has no internet permission.
2. Open the downloaded file `calculus-arm64.apk` (from the browser's downloads, or the **Files / Downloads** app).
3. If Android asks, tap **Settings** and turn on **Allow from this source**, then go back and tap **Install**.
4. Open **d/dx** and type your problem. It works fully offline.

<div dir="rtl" align="right">

### التثبيت في 4 خطوات
1. من موبايل الأندرويد اضغط الزرار الأخضر **DOWNLOAD THE APP** فوق. هيفتح صفحة الإصدار، انزل لتحت لحد **Assets** واضغط **calculus-arm64.apk**. لو المتصفح قال إن الملف "ممكن يكون ضار" اضغط **تنزيل على أي حال**. التطبيق آمن ومفيهوش صلاحية إنترنت.
2. افتح الملف `calculus-arm64.apk` من تنزيلات المتصفح أو من تطبيق **الملفات / Downloads**.
3. لو أندرويد سأل، اضغط **الإعدادات** وفعّل **السماح من هذا المصدر**، وارجع واضغط **تثبيت**.
4. افتح **d/dx** واكتب مسألتك. بيشتغل بدون إنترنت.

</div>

> Not sure which file? Download the one ending in `.apk` (not the source zip).

# d/dx: free offline calculus solver for Android

**Type it. Solve it. See every step.** Derivatives, integrals, limits, differential equations and Laplace transforms
with step-by-step solutions. No account, no ads, and the app does not even have the INTERNET permission.
Built for engineering students. A built-in keypad (no system keyboard) enters math, and results are typeset as real math.

<p align="center">
<img src="docs/screenshots/integral.png" width="260" alt="Integral with steps and graph">
<img src="docs/screenshots/cubic.png" width="260" alt="Cubic equation and keypad">
<img src="docs/screenshots/limit.png" width="260" alt="Limit with steps">
</p>
<sub>Screenshots are real renders of the current UI in headless Chrome (same page the Android WebView loads), not mock-ups.</sub>

## Features
- **Calculus**: derivatives, single and multiple integrals (nested to any depth), limits, series, differential equations, Laplace / Fourier / Z transforms.
- **Step by step**, with a `?` button that explains why each rule is used (38 rules).
- **Algebra**: equations, systems, inequalities, cubic and quartic roots (long Cardano forms shown as numbers), complex numbers, matrices, vectors.
- **Variables and memory**: `a=5` then use `a` later, Ans, registers, undo / redo, history and library.
- **Function analysis**: domain, range, intercepts, extrema, inflection points, asymptotes. Plots with zoom.
- **Practice generator** in three difficulty levels; every answer is computed, not stored.
- **Export PDF** of the steps and **Trace** on graphs.
- **Units**, exact / decimal toggle, share solution with steps.
- **Typeset math everywhere**, offline (KaTeX and MathLive bundled).
- **Languages**: English (default), Arabic (right-to-left), Spanish, French, German, Portuguese, Turkish, Chinese (Simplified).
- **Private**: no INTERNET permission, everything runs on the device with an embedded SymPy engine.

## Usage examples
| Type | You get |
|---|---|
| `∫ x e^x dx` | `(x - 1) e^x` with the by-parts steps and a graph |
| `lim x→0 (√(x+1) - 1)/x` | `1/2` with the conjugate steps |
| `x³ - 2x - 5 = 0` | `x ≈ 2.0946` plus the complex pair |
| `a=5` then `2a + 1` | `11` |
| `d/dx (x² sin x)` | product rule steps |

## Install
1. Open the [latest release](../../releases/latest) and download `calculus-arm64.apk`
   (most modern phones). Releases ship this APK and the source zip.
2. Allow installs from your browser or file manager when Android asks.
3. Open **d/dx**. No setup, no sign-in.

Other CPU types (`armeabi-v7a`, `x86_64`, `x86`, universal) are not published; build one yourself:
`gradle assembleRelease -Pabis=armeabi-v7a` (see below). The APKs are signed with a **debug key** (not a Play Store build).

### Desktop (Windows, macOS, Linux)
Same engine and screen, offline, in your browser on 127.0.0.1. See [`desktop/README.md`](desktop/README.md).
Zips come from the "Desktop builds" workflow (Actions tab). Linux was tested by the author;
**Windows and macOS builds are untested on real machines and unsigned.**

## Tested coverage (honest)
- 13 Python suites (valid, steps, linear algebra, ODE forms, inequalities, paste, nested integrals 140, polynomial roots 120, and more).
- 480 variable cases, 612 typeset-converter cases, 54 keypad UI checks in headless Chrome.
- Bugs are treated as classes: a general fix, generated cases, kept as regression tests (see the [changelog](CHANGELOG.md)).
- **Not covered**: the Android WebView on every device. The author tested on one real phone; most versions are checked only in headless Chrome.

## Roadmap
See [`ROADMAP.md`](ROADMAP.md): interactive graph, PDF export of steps, scan input, Bode / Nyquist, and more.

## Build from source
Requirements: JDK 17, Android SDK (build-tools, platform 34), Gradle 8.7.
```
gradle assembleRelease                      # arm64-v8a by default
gradle assembleRelease -Pabis=arm64-v8a,x86_64
```
Layout: `app/src/main/assets/index.html` (UI), `i18n.js` + `i18n_data.js` (languages), `app/src/main/python/` (math engine), `tests/`.
Run tests from `app/src/main/python`: `PYTHONPATH=. python3 ../../../../tests/valid_suite.py`. UI tests live in `tests/ui`.
The vendored `sympy` (1.12) and `mpmath` (1.3.0) folders are not committed (size); copy them from PyPI or use the full source zip of a release.

## Languages: honest status
English and Arabic are complete. Spanish, French, German, Portuguese, Turkish and Chinese cover all screens, menus and rule titles;
long step sentences and some errors still show in English. All translations are AI-made and **not reviewed by native speakers** (Turkish and Chinese are the least certain).

## Contributing
See [`CONTRIBUTING.md`](CONTRIBUTING.md). Bug reports with the exact input and a screenshot are the most useful thing.

## Third-party components
SymPy (BSD-3-Clause), mpmath (BSD), MathLive (MIT), KaTeX (MIT), Chaquopy (Python on Android).

## License
MIT, see [`LICENSE`](LICENSE). Copyright (c) Abohamada24.
