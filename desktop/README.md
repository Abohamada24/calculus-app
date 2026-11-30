# d/dx for desktop (Windows, macOS, Linux)

Same engine and screen as the Android app. It runs on your computer, offline, and only listens on 127.0.0.1.
It opens in your default browser.

## Run from source
    pip install sympy==1.12 mpmath==1.3.0
    python desktop/calculus_desktop.py

## Build a standalone app
    pip install pyinstaller sympy==1.12 mpmath==1.3.0
    python desktop/build_desktop.py        # result: desktop/dist/dx-calculus/

## Ready-made builds
GitHub Actions builds Linux, Windows and macOS: Actions tab, "Desktop builds", "Run workflow".
Type a release tag (for example v0.9) to attach the zips to that release.

## Honest status
- Linux: built and smoke-tested by the author (starts, solves, tokens and host checks work).
- Windows and macOS: built only by the workflow. **Not tested on a real Windows or Mac machine.**
  The apps are **not signed**, so Windows SmartScreen and macOS Gatekeeper will warn. On macOS use right-click, Open.
- The app is large (about 400 MB unpacked) because it bundles SymPy.
