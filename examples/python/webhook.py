"""Get the result without asking for it: a small server that receives TikiAPI webhooks and checks their signature.

1. Save your public https address at https://tikiapi.com/dashboard/webhooks and copy the signing secret.
2. TIKIAPI_WEBHOOK_SECRET=... python webhook.py
"""

import hashlib
import hmac
import json
import os
import time
from http.server import BaseHTTPRequestHandler, HTTPServer


def is_signed(secret, header, body, now=None):
    """X-TikiAPI-Signature is `t=<unix time>,v1=<HMAC-SHA256 of "<t>.<raw body>">`. Older than 5 minutes is refused."""
    parts = dict(part.split("=", 1) for part in (header or "").split(",") if "=" in part)
    sent = parts.get("t", "")
    if not sent.isdigit() or abs((now or time.time()) - int(sent)) > 300:
        return False
    expected = hmac.new(secret.encode(), f"{sent}.".encode() + body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, parts.get("v1", ""))


class Webhook(BaseHTTPRequestHandler):
    def do_POST(self):
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        if not is_signed(os.environ["TIKIAPI_WEBHOOK_SECRET"], self.headers.get("X-TikiAPI-Signature"), body):
            self.send_response(400)
            self.end_headers()
            return
        # Answer first, work later: a slow answer counts as a failed delivery and is sent again.
        self.send_response(200)
        self.end_headers()
        event = json.loads(body)
        order = event["data"]
        if event["type"] == "generation.succeeded":
            print("Ready:", order["outputs"][0]["url"])
        elif event["type"] == "generation.failed":
            print("Failed, nothing charged:", order["error"]["code"])


if __name__ == "__main__":
    HTTPServer(("", int(os.environ.get("PORT", 8000))), Webhook).serve_forever()
