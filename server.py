"""Local storefront demo server."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import re
import sqlite3
import os

ROOT = Path(__file__).resolve().parent
DB = ROOT / "store.sqlite3"
os.chdir(ROOT)

def catalog():
    rows = []
    for line in (ROOT / "products.js").read_text().splitlines():
        match = re.match(r"\['([^']+)','([^']+)','([^']+)',([\d.]+)", line)
        if match:
            name, category, size, price = match.groups()
            rows.append(dict(id=len(rows), name=name, category=category, size=size, price=float(price)))
    return rows

def initialize():
    with sqlite3.connect(DB) as db:
        db.execute("CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, created_at TEXT DEFAULT CURRENT_TIMESTAMP, items TEXT NOT NULL, total REAL NOT NULL)")

class Handler(SimpleHTTPRequestHandler):
    def reply(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/catalog":
            self.reply(200, catalog())
        else:
            super().do_GET()

    def do_POST(self):
        if self.path != "/api/orders":
            self.reply(404, {"error": "Not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 20000:
                raise ValueError()
            items = json.loads(self.rfile.read(length))["items"]
            products = catalog()
            sale = [0, 2, 3]
            lines = []
            cents = 0
            for item in items:
                i, qty = item["id"], item["quantity"]
                if type(i) is not int or type(qty) is not int or not 0 <= i < len(products) or not 1 <= qty <= 100:
                    raise ValueError()
                price = round(products[i]["price"] * 100)
                if i in sale:
                    price = (price + 1) // 2
                lines.append({"id": i, "name": products[i]["name"], "quantity": qty, "unit_cents": price})
                cents += price * qty
            if not lines:
                raise ValueError()
        except (ValueError, KeyError, TypeError):
            self.reply(400, {"error": "Invalid order"})
            return
        with sqlite3.connect(DB) as db:
            cursor = db.execute("INSERT INTO orders (items, total) VALUES (?, ?)", (json.dumps(lines), cents / 100))
            order_id = cursor.lastrowid
        self.reply(201, {"id": order_id, "total": cents / 100})

if __name__ == "__main__":
    initialize()
    print("Open http://localhost:8000")
    ThreadingHTTPServer(("127.0.0.1", 8000), Handler).serve_forever()
