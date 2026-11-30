import http.server,urllib.parse,sys,os
sys.path.insert(0,'/home/sandbox/calc/app/src/main/python')
import api
A='/home/sandbox/calc/app/src/main/assets/'
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        u=urllib.parse.urlparse(self.path); q=urllib.parse.parse_qs(u.query)
        if u.path=='/run':
            out=api.run_limited(*[q.get(k,[''])[0] for k in ('k','a','b','c','d')]).encode();ct='application/json; charset=utf-8'
        else:
            p=u.path.strip('/')
            if p=='index.html':
                out=open(A+p,'rb').read().replace(b'<script src="katex/katex.min.js">',b'<script src="shim.js"></script><script src="katex/katex.min.js">');ct='text/html; charset=utf-8'
            elif p=='shim.js':
                out=open('/tmp/ui/shim.js','rb').read();ct='text/javascript'
            else:
                out=open(A+p,'rb').read();ct={'js':'text/javascript','css':'text/css','woff2':'font/woff2'}.get(p.split('.')[-1],'text/html')
        self.send_response(200);self.send_header('Content-Type',ct);self.end_headers();self.wfile.write(out)
    def log_message(self,*a):pass
http.server.ThreadingHTTPServer(('127.0.0.1',8765),H).serve_forever()
