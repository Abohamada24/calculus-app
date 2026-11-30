# d/dx — free offline calculus solver for Android

**Type it. Solve it. See every step.** Derivatives, integrals, limits, differential equations and Laplace transforms
with step-by-step solutions, no account, no ads, and no internet needed. The app does not even have the INTERNET permission.

English by default, plus Arabic, Spanish, French, German, Portuguese and Turkish.
MIT licensed. [Download the APK from Releases](../../releases).

---

## Details
Built for engineering students. A built-in keypad (no system keyboard) lets you enter math, and the answer shows inline with
steps: derivatives, integrals (single and multiple), limits, series, equations, differential equations, Laplace / Fourier
transforms, matrices, vectors, units, plots and more. Everything is computed on the device by an embedded SymPy engine.

Default language: **English**. Also Arabic, Spanish, French, German, Portuguese, Turkish
(Settings > Language).

## Languages: honest status
- English and Arabic: complete (all screens and all step wording).
- Spanish, French, German, Portuguese, Turkish: all screens, menus, keypad labels, settings and step rule titles.
  Long step sentences and some error messages still appear in English in these five.
- All translations were made by an AI and were **not reviewed by native speakers**. Turkish is the least certain.
  Wording corrections are welcome.

## Download
APKs are in the Releases (or the `apk/` folder). Pick the one for your phone:
| File | For |
|---|---|
| `d-dx-v0.8-arm64-v8a.apk` | most modern Android phones |
| `d-dx-v0.8-armeabi-v7a.apk` | older 32-bit ARM phones |
| `d-dx-v0.8-x86_64.apk` / `-x86.apk` | emulators, x86 Android devices |
| `d-dx-v0.8-universal.apk` | all of the above in one (bigger) |

The APKs are signed with a **debug key** (not a Play Store release). Android will ask to allow installs from this source.
Earlier versions of the app were tested by the user on one real phone. The per-architecture builds were built and
signature-checked but not run on devices, and v0.8 itself was tested only in a headless browser, not on a phone.

## Desktop (Windows, macOS, Linux)
Same engine and screen, offline, runs in your browser on 127.0.0.1. See [`desktop/README.md`](desktop/README.md).
Ready-made zips come from the "Desktop builds" workflow (Actions tab). Linux was tested by the author;
**Windows and macOS builds are untested on real machines and unsigned.**

## Build from source
Requirements: JDK 17, Android SDK (build-tools, platform 34), Gradle 8.7.
```
gradle assembleRelease                      # arm64-v8a by default
gradle assembleRelease -Pabis=arm64-v8a,x86_64
```
Layout: `app/src/main/assets/index.html` (UI), `i18n.js` + `i18n_data.js` (languages),
`app/src/main/python/` (math engine), `tests/` (test suites).

Tests (from `app/src/main/python`): `PYTHONPATH=. python3 ../../../../tests/valid_suite.py`, `campaign.py`, `step_suite.py`, ...
UI tests in `tests/ui` run in headless Chrome with a small bridge (`srv.py`, `shim.js`).

## Third-party components
SymPy (BSD-3-Clause), mpmath (BSD), MathLive (MIT), KaTeX (MIT), Chaquopy (Python on Android).
See each project for license text.

## License
MIT License (see `LICENSE`). Copyright (c) Abohamada24.

## Source layout note
The vendored `sympy` (1.12) and `mpmath` (1.3.0) folders under `app/src/main/python/` are not committed here because of the
size. Copy them from PyPI releases of those versions (or use the full source zip attached to the v0.7 release, which
contains them) before building.
