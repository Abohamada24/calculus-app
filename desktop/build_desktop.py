"""Build a one-folder desktop app with PyInstaller. Run from the repo root: python desktop/build_desktop.py
Needs: pip install pyinstaller sympy==1.12 mpmath==1.3.0"""
import os, subprocess, sys
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sep = ';' if os.name == 'nt' else ':'
py = os.path.join(root, 'app', 'src', 'main', 'python')
assets = os.path.join(root, 'app', 'src', 'main', 'assets')
# add only the engine's own modules; sympy and mpmath come from pip
mods = [f for f in os.listdir(py) if f.endswith('.py')]
cmd = [sys.executable, '-m', 'PyInstaller', '--noconfirm', '--clean', '--name', 'dx-calculus', '--onedir',
       '--add-data', assets + sep + 'assets', '--add-data', py + sep + 'engine', '--paths', py,
       '--collect-submodules', 'sympy', '--collect-data', 'sympy', '--collect-submodules', 'mpmath']
cmd += [os.path.join(root, 'desktop', 'calculus_desktop.py')]
print(' '.join(cmd)); sys.exit(subprocess.call(cmd, cwd=os.path.join(root, 'desktop')))
