"""Small, dependency-free Python API for the React portfolio."""
import json
import logging
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

from feeds import portfolio

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("portfolio")


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        path = urlsplit(self.path).path.rstrip("/")
        if path == "/api/healthz":
            self.respond(200, {"status": "ok"})
        elif path == "/api/portfolio":
            try:
                self.respond(200, portfolio())
            except Exception:
                log.exception("Portfolio request failed")
                self.respond(500, {"error": "Unable to load portfolio feeds"})
        else:
            self.respond(404, {"error": "Not found"})

    def respond(self, status, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, message, *args):
        log.info(message, *args)


if __name__ == "__main__":
    port = int(os.environ["PORT"])
    server = ThreadingHTTPServer(("0.0.0.0", port), Handler)
    server.daemon_threads = True
    log.info("Python portfolio API listening on port %s", port)
    server.serve_forever()
