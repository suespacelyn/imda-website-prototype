"""PROTOTYPE ONLY: local server that tells the browser never to cache, so every reload shows the latest files.
Run: python3 serve.py  (serves this folder on http://localhost:8670)"""
import http.server, os, socketserver, sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8670
os.chdir(os.path.dirname(os.path.abspath(__file__)))


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        self.send_header('Expires', '0')
        super().end_headers()


socketserver.TCPServer.allow_reuse_address = True
with http.server.ThreadingHTTPServer(('', PORT), NoCache) as httpd:
    httpd.serve_forever()
