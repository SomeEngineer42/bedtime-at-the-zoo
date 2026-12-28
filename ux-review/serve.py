# serves the game and /cap.js; POST /save?name=... writes a picture or text into the shots folder
import http.server,os,sys,re
from urllib.parse import urlparse,parse_qs
ZOO,OUT,CAP=sys.argv[1:4]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ZOO,**k)
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
    def do_GET(s):
        if s.path.startswith('/cap.js'):
            b=open(CAP,'rb').read(); s.send_response(200); s.send_header('Content-Type','text/javascript'); s.end_headers(); s.wfile.write(b)
        else: super().do_GET()
    def do_POST(s):
        n=parse_qs(urlparse(s.path).query)['name'][0]
        if not re.fullmatch(r'[\w-]+(/[\w.-]+)',n) or '..' in n: s.send_error(400); return
        p=os.path.join(OUT,n); os.makedirs(os.path.dirname(p),exist_ok=True)
        open(p,'wb').write(s.rfile.read(int(s.headers['Content-Length']))); s.send_response(204); s.end_headers()
    def log_message(s,*a): pass
http.server.ThreadingHTTPServer(('127.0.0.1',8790),H).serve_forever()
