"""Reader in a browser-like context (no node globals): shipped files must read without any exception. Skips without headless Chrome."""
import subprocess, sys, os, shutil
H = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(H, '..', 'tools')
if not shutil.which('google-chrome'): print('scan_browser_suite SKIPPED'); sys.exit(0)
d = '/tmp/_bctx_44'
subprocess.run([sys.executable, os.path.join(T, 'gen_expe.py'), d, '44'], check=True, capture_output=True, timeout=120)
r = subprocess.run(['node', os.path.join(H, 'scan_browser_ctx.js'), d, '15'], capture_output=True, text=True, timeout=120)
print(r.stdout.strip()); print('scan_browser_suite', 'FAIL' if r.returncode else 'ALL GREEN'); sys.exit(r.returncode)
