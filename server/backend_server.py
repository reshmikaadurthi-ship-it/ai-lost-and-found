import http.server
import socketserver
import json
import urllib.parse
import os
import re
from datetime import datetime

PORT = 5000
DATA_FILE = os.path.join(os.path.dirname(__file__), 'data', 'db.json')

# Ensure data directory exists
os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)

# Default seed data
SEED_DATA = {
    "items": [
        {
            "id": "lost-101",
            "type": "lost",
            "title": "iPhone 15 Pro - Midnight Dark Blue",
            "category": "Electronics",
            "brand": "Apple",
            "color": "Blue",
            "location": "Central Metro Station Terminal 3",
            "date": "2026-08-01",
            "description": "Lost my iPhone 15 Pro in matte dark blue. Has a slight scratch on the top left corner bezel.",
            "secretDetail": "Lock screen is a wallpaper of a Golden Retriever dog wearing space goggles. Serial ends in 8892.",
            "image": "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=800&q=80",
            "tags": ["iPhone", "Apple", "Blue", "Electronics"],
            "contactName": "Alex Rivera",
            "contactEmail": "alex.rivera@example.com",
            "status": "Active"
        },
        {
            "id": "lost-102",
            "type": "lost",
            "title": "Vintage Brown Leather Wallet",
            "category": "Wallet & Bags",
            "brand": "Fossil",
            "color": "Brown",
            "location": "Downtown City Park near Fountain",
            "date": "2026-08-02",
            "description": "Bifold genuine leather wallet with brass snap closure. Contains library card & transit pass.",
            "secretDetail": "Small embossed initials 'A.R.' inside coin pocket + vintage 1995 silver coin.",
            "image": "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80",
            "tags": ["Wallet", "Leather", "Brown"],
            "contactName": "Marcus Vance",
            "contactEmail": "marcus.v@example.com",
            "status": "Active"
        },
        {
            "id": "lost-103",
            "type": "lost",
            "title": "Golden Retriever Dog (Name: Rusty)",
            "category": "Pets",
            "brand": "N/A",
            "color": "Gold",
            "location": "Maplewood Park & Oak Street",
            "date": "2026-08-02",
            "description": "Friendly 2-year-old Golden Retriever. Responds to Rusty. Wearing red collar.",
            "secretDetail": "Microchipped ID #9820003412. Has heart-shaped white fur patch on chest.",
            "image": "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80",
            "tags": ["Pet", "Golden Retriever", "Dog"],
            "contactName": "Sarah Jenkins",
            "contactEmail": "sarah.j@example.com",
            "status": "Active"
        },
        {
            "id": "found-201",
            "type": "found",
            "title": "Dark Blue iPhone found on Metro Bench",
            "category": "Electronics",
            "brand": "Apple",
            "color": "Blue",
            "location": "Central Metro Station Terminal 3 Escalator",
            "date": "2026-08-01",
            "description": "Found a blue iPhone lying on bench near platform escalator. Powered on but locked.",
            "verificationQuestion": "What is the wallpaper background image on the lock screen?",
            "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
            "tags": ["iPhone", "Blue", "Electronics"],
            "finderName": "Officer Miller",
            "finderContact": "transit.security@metro.gov",
            "status": "Active"
        },
        {
            "id": "found-202",
            "type": "found",
            "title": "Brown Genuine Leather Wallet near Park Fountain",
            "category": "Wallet & Bags",
            "brand": "Fossil",
            "color": "Brown",
            "location": "Downtown City Park near Fountain",
            "date": "2026-08-02",
            "description": "Spotted under oak bench by water fountain. Has cards and cash inside intact.",
            "verificationQuestion": "What initials are embossed inside coin pocket or what vintage item is inside?",
            "image": "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80",
            "tags": ["Wallet", "Leather", "Brown"],
            "finderName": "Elena Rostova",
            "finderContact": "elena.r@example.com",
            "status": "Active"
        }
    ],
    "claims": [
        {
            "id": "claim-101",
            "foundItemId": "found-201",
            "lostItemId": "lost-101",
            "claimantName": "Alex Rivera",
            "claimantEmail": "alex.rivera@example.com",
            "proofAnswer": "Lock screen wallpaper is my retriever dog wearing space goggles. Serial ends in 8892.",
            "submittedAt": "2026-08-02T10:15:00Z",
            "status": "Pending Review",
            "verificationScore": 95
        }
    ]
}

def load_db():
    if not os.path.exists(DATA_FILE):
        save_db(SEED_DATA)
        return SEED_DATA
    try:
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return SEED_DATA

def save_db(data):
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2)

def calculate_ai_match(lost, found):
    cat_match = 1.0 if lost.get("category") == found.get("category") else 0.0
    color_match = lost.get("color", "").lower() == found.get("color", "").lower() if lost.get("color") and found.get("color") else False
    loc_match = False
    if lost.get("location") and found.get("location"):
        loc_match = (lost["location"].lower() in found["location"].lower()) or (found["location"].lower() in lost["location"].lower())
    
    score = int(cat_match * 40 + (25 if color_match else 5) + (25 if loc_match else 10) + 10)
    score = max(20, min(98, score))

    reasons = []
    if cat_match == 1.0: reasons.append(f"Category Match ({lost.get('category')})")
    if color_match: reasons.append(f"Color Match ({lost.get('color')})")
    if loc_match: reasons.append(f"Location Proximity ({lost.get('location')})")

    return {
        "score": score,
        "reasons": reasons if reasons else ["Keyword Similarity"],
        "categoryMatch": cat_match == 1.0,
        "colorMatch": color_match,
        "locationMatch": loc_match
    }

class ServerHandler(http.server.SimpleHTTPRequestHandler):
    def send_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_cors_headers()
        self.end_headers()

    def do_GET(self):
        parsed_url = urllib.parse.urlparse(self.path)
        path = parsed_url.path
        query = urllib.parse.parse_qs(parsed_url.query)

        # Static Frontend File Serving
        if path == '/' or path == '/index.html' or path == '/app':
            root_dir = os.path.dirname(os.path.dirname(__file__))
            standalone_path = os.path.join(root_dir, 'standalone.html')
            if os.path.exists(standalone_path):
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_cors_headers()
                self.end_headers()
                with open(standalone_path, 'rb') as f:
                    self.wfile.write(f.read())
                return

        # REST API Routes
        if path == '/api/health':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps({"status": "online", "system": "AI Lost & Found REST API Server"}).encode())
            return

        if path == '/api/items':
            db = load_db()
            items = db.get("items", [])
            item_type = query.get("type", [None])[0]
            category = query.get("category", [None])[0]
            search = query.get("search", [None])[0]

            if item_type:
                items = [i for i in items if i.get("type") == item_type]
            if category and category != 'All Categories':
                items = [i for i in items if i.get("category") == category]
            if search:
                q = search.lower()
                items = [i for i in items if q in i.get("title", "").lower() or q in i.get("location", "").lower()]

            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "count": len(items), "items": items}).encode())
            return

        if path == '/api/matches':
            db = load_db()
            items = db.get("items", [])
            lost_items = [i for i in items if i.get("type") == 'lost']
            found_items = [i for i in items if i.get("type") == 'found']
            matches = []

            for l in lost_items:
                for f in found_items:
                    m = calculate_ai_match(l, f)
                    if m["score"] >= 35:
                        matches.append({
                            "id": f"{l['id']}-{f['id']}",
                            "lostItem": l,
                            "foundItem": f,
                            "match": m
                        })
            matches.sort(key=lambda x: x["match"]["score"], reverse=True)

            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "matches": matches}).encode())
            return

        if path == '/api/claims':
            db = load_db()
            claims = db.get("claims", [])
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "claims": claims}).encode())
            return

        # Fallback to standard HTTP handler
        super().do_GET()

    def do_POST(self):
        parsed_url = urllib.parse.urlparse(self.path)
        path = parsed_url.path
        content_length = int(self.headers.get('Content-Length', 0))
        body_bytes = self.rfile.read(content_length)
        body = json.loads(body_bytes.decode('utf-8')) if body_bytes else {}

        if path == '/api/items':
            db = load_db()
            new_item = {
                "id": f"{body.get('type', 'item')}-{int(datetime.now().timestamp())}",
                "status": "Active",
                "createdAt": datetime.now().isoformat(),
                **body
            }
            db["items"] = [new_item] + db.get("items", [])
            save_db(db)

            self.send_response(201)
            self.send_header('Content-Type', 'application/json')
            self.send_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "item": new_item}).encode())
            return

        if path == '/api/claims':
            db = load_db()
            new_claim = {
                "id": f"claim-{int(datetime.now().timestamp())}",
                "submittedAt": datetime.now().isoformat(),
                "status": "Pending Review",
                "verificationScore": 92,
                **body
            }
            db["claims"] = [new_claim] + db.get("claims", [])
            save_db(db)

            self.send_response(201)
            self.send_header('Content-Type', 'application/json')
            self.send_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "claim": new_claim}).encode())
            return

if __name__ == '__main__':
    root_dir = os.path.dirname(os.path.dirname(__file__))
    os.chdir(root_dir)
    print(f"====================================================")
    print(f"AI Lost & Found Server Running on Port {PORT}")
    print(f"Frontend URL: http://localhost:{PORT}")
    print(f"REST API URL: http://localhost:{PORT}/api/items")
    print(f"====================================================")
    with socketserver.TCPServer(("", PORT), ServerHandler) as httpd:
        httpd.serve_forever()

