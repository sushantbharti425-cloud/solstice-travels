#!/usr/bin/env python3
"""Lightweight SPA HTTP server for Solstice Travels with clean route fallback."""
import mimetypes
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))

class SPARequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        # Strip query params and hash
        path = self.path.split("?", 1)[0].split("#", 1)[0]
        full_path = os.path.join(ROOT, path.lstrip("/"))

        # Serve real static files directly
        if os.path.isfile(full_path):
            return super().do_GET()

        # Fallback to index.html for SPA routes (/package, /hotels, /services, /booking, /payment, /chatbot, /admin)
        self.path = "/index.html"
        return super().do_GET()

    def log_message(self, format, *args):
        sys.stdout.write(f"[solstice] {format % args}\n")
        sys.stdout.flush()

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    mimetypes.add_type("application/javascript", ".js")
    mimetypes.add_type("text/css", ".css")
    server = ThreadingHTTPServer(("0.0.0.0", port), SPARequestHandler)
    print(f"Solstice Travels server running on http://localhost:{port}")
    sys.stdout.flush()
    server.serve_forever()
