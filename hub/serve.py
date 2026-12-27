# Opens Cozy from this folder. Only this computer can see it. Produced by Jack Orville Rose Jr
import http.server, os, re, sys, threading, webbrowser
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TYPES = {'.js': 'text/javascript', '.mjs': 'text/javascript', '.webp': 'image/webp', '.wasm': 'application/wasm', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg'}
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'; extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, **TYPES}
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Accept-Ranges', 'bytes'); self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def do_GET(self):
        m = re.match(r'bytes=(\d*)-(\d*)$', self.headers.get('Range', '')); p = self.translate_path(self.path)
        if not m or not os.path.isfile(p) or m.groups() == ('', ''): return super().do_GET()
        n = os.path.getsize(p); a = int(m[1]) if m[1] else max(0, n - int(m[2])); z = min(int(m[2]), n - 1) if m[1] and m[2] else n - 1
        if a > z: self.send_response(416); self.send_header('Content-Range', f'bytes */{n}'); self.send_header('Content-Length', '0'); return self.end_headers()
        self.send_response(206); self.send_header('Content-Type', self.guess_type(p)); self.send_header('Content-Range', f'bytes {a}-{z}/{n}'); self.send_header('Content-Length', str(z - a + 1)); self.end_headers()
        with open(p, 'rb') as f:
            f.seek(a); left = z - a + 1
            while left > 0:
                b = f.read(min(65536, left))
                if not b: break
                self.wfile.write(b); left -= len(b)
class S(http.server.ThreadingHTTPServer):
    daemon_threads = True; allow_reuse_address = False
    def handle_error(self, *a): pass
for port in range(8620, 8640):
    try: s = S(('127.0.0.1', port), H); break
    except OSError: pass
else: sys.exit('No free port. Close another copy of Cozy and try again.')
url = f'http://localhost:{port}/'
print(f'\n  Cozy is open at {url}\n  Keep this window open while you play. Close it to stop.\n', flush=True)
if not os.environ.get('COZY_NO_BROWSER'): threading.Timer(.4, webbrowser.open, [url]).start()
try: s.serve_forever()
except KeyboardInterrupt: pass
