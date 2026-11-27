import json
import sys
from http.server import BaseHTTPRequestHandler
from pathlib import Path

API_PYTHON_DIR = Path(__file__).resolve().parent.parent / "artifacts" / "api-server" / "python"
if str(API_PYTHON_DIR) not in sys.path:
    sys.path.insert(0, str(API_PYTHON_DIR))

from feeds import portfolio


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            self._send(200, portfolio())
        except Exception as exc:
            self._send(500, {"error": "Unable to load portfolio feeds", "detail": str(exc)})

    def _send(self, status: int, payload: dict):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "s-maxage=60, stale-while-revalidate=300")
        self.end_headers()
        self.wfile.write(body)
