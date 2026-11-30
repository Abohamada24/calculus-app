"""d/dx desktop launcher: runs the same engine and UI as the Android app, offline, on 127.0.0.1 only.

Run from the repo:   python desktop/calculus_desktop.py
Needs:               pip install sympy==1.12 mpmath==1.3.0
"""
import http.server, json, os, secrets, sys, threading, urllib.parse, webbrowser

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = getattr(sys, '_MEIPASS', None)
if BASE:  # PyInstaller bundle
    PY, ASSETS = os.path.join(BASE, 'python'), os.path.join(BASE, 'assets')
else:
    PY = os.path.join(HERE, '..', 'app', 'src', 'main', 'python')
    ASSETS = os.path.join(HERE, '..', 'app', 'src', 'main', 'assets')
sys.path.insert(0, PY)
import api  # noqa: E402  (the same engine the Android app uses)

TOKEN = secrets.token_urlsafe(16)
SHIM = ("window.Native={run:function(id,k,a,b,c,d){var x=new XMLHttpRequest();"
        "x.open('GET','/run?t=" + TOKEN + "&k='+encodeURIComponent(k)+'&a='+encodeURIComponent(a)+'&b='+encodeURIComponent(b)"
        "+'&c='+encodeURIComponent(c)+'&d='+encodeURIComponent(d),true);"
        "x.onload=function(){window.__native_result(id,btoa(unescape(encodeURIComponent(x.responseText))))};x.send()},"
        "copy:function(t){try{navigator.clipboard.writeText(t)}catch(e){}},share:function(t){try{navigator.clipboard.writeText(t)}catch(e){}},"
        "haptic:function(){},speech:function(){}};")
TYPES = {'js': 'text/javascript', 'css': 'text/css', 'woff2': 'font/woff2', 'woff': 'font/woff', 'ttf': 'font/ttf', 'html': 'text/html; charset=utf-8', 'png': 'image/png', 'svg': 'image/svg+xml'}


class Handler(http.server.BaseHTTPRequestHandler):
    def _send(self, body, ctype, code=200):
        self.send_response(code); self.send_header('Content-Type', ctype); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(body)

    def do_GET(self):
        host = (self.headers.get('Host') or '').split(':')[0]
        if host not in ('127.0.0.1', 'localhost'):  # blocks DNS-rebinding
            return self._send(b'forbidden', 'text/plain', 403)
        u = urllib.parse.urlparse(self.path); q = urllib.parse.parse_qs(u.query)
        if u.path == '/run':
            if q.get('t', [''])[0] != TOKEN:
                return self._send(b'forbidden', 'text/plain', 403)
            out = api.run_limited(*[q.get(k, [''])[0] for k in ('k', 'a', 'b', 'c', 'd')])
            return self._send(out.encode('utf-8'), 'application/json; charset=utf-8')
        p = u.path.strip('/') or 'index.html'
        full = os.path.normpath(os.path.join(ASSETS, p))
        if not full.startswith(os.path.normpath(ASSETS)) or not os.path.isfile(full):
            return self._send(b'not found', 'text/plain', 404)
        data = open(full, 'rb').read()
        if p == 'index.html':
            data = data.replace(b'<script src="katex/katex.min.js">', b'<script>' + SHIM.encode() + b'</script><script src="katex/katex.min.js">', 1)
        self._send(data, TYPES.get(p.rsplit('.', 1)[-1], 'application/octet-stream'))

    def log_message(self, *a):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('CALC_PORT', '0'))), Handler)
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    print('d/dx running at', url, '(Ctrl+C to quit)', flush=True)
    if not os.environ.get('CALC_NO_BROWSER'):
        threading.Timer(0.5, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
