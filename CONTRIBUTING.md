# Contributing

Thanks for helping. Three things make a report or patch easy to use:

1. **Bugs**: open an issue with the exact input (as typed on the keypad), what you expected, what you got, the app version and a screenshot.
2. **Fix the class, not the case**: if `x=2` fails, ask which family of inputs fails. Add a generator or a list of cases to `tests/` so the whole class stays fixed.
3. **Keep the rules**: no INTERNET permission, keypad-only input, no plain-text math (typeset with KaTeX), and no prose inside step math.

Before a pull request, run the Python suites from `app/src/main/python` (`PYTHONPATH=. python3 ../../../../tests/<suite>.py`) and the keypad UI test in `tests/ui`.
Do not copy code or assets from other calculator apps. Ideas are fine; code under GPL or other licenses is not.
Translations: wording fixes for es, fr, de, pt, tr are welcome, since they were not reviewed by native speakers.
