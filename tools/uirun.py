#!/usr/bin/env python3
"""Headless-Chrome UI test runner for the d/dx WebView assets.

Serves app/src/main/assets over a local HTTP port, injects a test script into
index.html, loads it in headless Chrome, and prints the JSON rows the test
wrote into <pre id="out">. Each row is [name, value, ...].

usage: python3 tools/uirun.py tests/ui/NAME.js
exit 0 on success (JSON printed), 1 on any harness failure.
"""
import http.server, socketserver, threading, subprocess, sys, os, re, json, functools

ROOT = os.path.dirname(os.path.abspath(os.path.dirname(__file__)))
ASSETS = os.path.join(ROOT, 'app', 'src', 'main', 'assets')

def main():
    if len(sys.argv) != 2:
        print('usage: uirun.py tests/ui/NAME.js'); return 1
    test_src = os.path.join(ROOT, sys.argv[1])
    if not os.path.isfile(test_src):
        print('missing test file: ' + sys.argv[1]); return 1
    page = open(os.path.join(ASSETS, 'index.html'), encoding='utf-8').read()
    shim = os.path.join(ROOT, 'tests', 'ui', 'shim.js')
    if os.path.isfile(shim):
        page = page.replace('<script src="katex/katex.min.js">',
                            '<script src="/__shim.js"></script><script src="katex/katex.min.js">')
    inj = '<script src="/__uitest.js"></script>'
    i = page.rfind('</body>')
    if i >= 0:
        page = page[:i] + inj + page[i:]
    else:
        page += inj
    tmp_page = os.path.join(ASSETS, '_uitest.html')
    tmp_js = os.path.join(ASSETS, '__uitest.js')
    tmp_shim = os.path.join(ASSETS, '__shim.js')
    with open(tmp_page, 'w', encoding='utf-8') as f: f.write(page)
    with open(tmp_js, 'w', encoding='utf-8') as f:
        f.write(open(test_src, encoding='utf-8').read())
    if os.path.isfile(shim):
        with open(tmp_shim, 'w', encoding='utf-8') as f:
            f.write(open(shim, encoding='utf-8').read())
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ASSETS)
    httpd = socketserver.TCPServer(('127.0.0.1', 0), handler)
    httpd.RequestHandlerClass.log_message = lambda *a: None
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True); t.start()
    try:
        url = 'http://127.0.0.1:%d/_uitest.html' % port
        r = subprocess.run(['google-chrome', '--headless=new', '--disable-gpu',
                            '--no-sandbox', '--disable-dev-shm-usage',
                            '--virtual-time-budget=30000', '--dump-dom', url],
                           capture_output=True, text=True, timeout=120)
        dom = r.stdout
        m = re.search(r'<pre id="out">(.*?)</pre>', dom, re.S)
        if not m:
            sys.stderr.write(r.stderr[-2000:])
            print('NO #out BLOCK'); return 1
        rows = json.loads(m.group(1).replace('&quot;', '"').replace('&amp;', '&'))
        print(json.dumps(rows))
        return 0
    finally:
        httpd.shutdown()
        for p in (tmp_page, tmp_js, os.path.join(ASSETS, '__shim.js')):
            try: os.remove(p)
            except OSError: pass

if __name__ == '__main__':
    sys.exit(main())
