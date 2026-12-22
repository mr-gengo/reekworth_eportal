            email TEXT PRIMARY KEY, token TEXT UNIQUE NOT NULL,
            deadline REAL NOT NULL, answers TEXT NOT NULL,
            completed INTEGER NOT NULL DEFAULT 0, score INTEGER
        )""")

def finalize(db, row):
    if not row["completed"]:
        answers = json.loads(row["answers"])
        score = sum(a == q[2] for a, q in zip(answers, QUESTIONS))
        db.execute("UPDATE attempts SET completed=1, score=? WHERE token=?",
                   (score, row["token"]))
    else:
        score = row["score"]
    return {"completed": True, "score": score, "total": len(QUESTIONS)}

def state(db, row):
    remaining = row["deadline"] - time.time()
    if row["completed"] or remaining <= 0:
        return finalize(db, row)
    return {"completed": False, "remaining": remaining,
            "questions": [q[:2] for q in QUESTIONS],
            "answers": json.loads(row["answers"])}

class Handler(BaseHTTPRequestHandler):
    def reply(self, status, data, cookie=None, content_type="application/json"):
        body = data.encode("utf-8") if isinstance(data, str) else json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", content_type + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if cookie:
            self.send_header("Set-Cookie", "exam_session=" + cookie + "; HttpOnly; SameSite=Strict; Path=/")
        self.end_headers()
        self.wfile.write(body)

    def token(self):
        try:
            cookies = SimpleCookie(self.headers.get("Cookie", ""))
            return cookies["exam_session"].value if "exam_session" in cookies else ""
        except Exception:
            return ""

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/":
            self.reply(200, PAGE, content_type="text/html")
        elif path == "/api/session":
            with connect() as db:
                db.execute("BEGIN IMMEDIATE")
                row = db.execute("SELECT * FROM attempts WHERE token=?", (self.token(),)).fetchone()
                result = state(db, row) if row else {}
            self.reply(200, result)
        else:
            self.reply(404, {"error": "Not found"})

    def do_POST(self):
        origin = self.headers.get("Origin")
        if origin and urlsplit(origin).netloc != self.headers.get("Host"):
            self.reply(403, {"error": "Invalid origin"})
            return
        if self.headers.get_content_type() != "application/json":
            self.reply(400, {"error": "JSON required"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 4096:
                raise ValueError()
            data = json.loads(self.rfile.read(length))
            if not isinstance(data, dict):
                raise ValueError()
        except (ValueError, UnicodeError):
            self.reply(400, {"error": "Invalid request"})
            return
        path = urlsplit(self.path).path
        if path == "/api/start":
            email = str(data.get("email", "")).strip().lower()
            if len(email) > 254 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
                self.reply(400, {"error": "Enter a valid email address."})
                return
            token = secrets.token_urlsafe(32)
            with connect() as db:
                db.execute("BEGIN IMMEDIATE")
                if db.execute("SELECT 1 FROM attempts WHERE email=?", (email,)).fetchone():
                    result = None
                else:
                    db.execute("INSERT INTO attempts(email, token, deadline, answers) VALUES(?,?,?,?)",
                               (email, token, time.time() + 60, json.dumps([None] * len(QUESTIONS))))
                    row = db.execute("SELECT * FROM attempts WHERE token=?", (token,)).fetchone()
                    result = state(db, row)
            if result is None:
                self.reply(409, {"error": "This email has already used its attempt."})
            else:
                self.reply(200, result, cookie=token)
            return
        if path not in ("/api/answer", "/api/finish"):
            self.reply(404, {"error": "Not found"})
            return
        with connect() as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute("SELECT * FROM attempts WHERE token=?", (self.token(),)).fetchone()
            if not row:
                status, result = 401, {"error": "No active session."}
            elif row["completed"] or time.time() >= row["deadline"]:
                status, result = 200, finalize(db, row)
                if path == "/api/answer":
                    status, result = 409, {"error": "Time has expired or the exam is complete."}
            elif path == "/api/finish":
                status, result = 200, finalize(db, row)
            else:
                n, a = data.get("question"), data.get("answer")
                if type(n) is not int or type(a) is not int or not 0 <= n < len(QUESTIONS) or not 0 <= a < 4:
                    status, result = 400, {"error": "Invalid answer."}
                else:
                    answers = json.loads(row["answers"])
                    answers[n] = a
                    db.execute("UPDATE attempts SET answers=? WHERE token=?", (json.dumps(answers), row["token"]))
                    status, result = 200, {"saved": True}
        self.reply(status, result)

def main():
    parser = argparse.ArgumentParser(description="Run the school exam server")
    parser.add_argument("--host", default="0.0.0.0")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--results", action="store_true", help="Print results as CSV and exit")
    args = parser.parse_args()
    initialize()
    if args.results:
        with connect() as db:
            db.execute("BEGIN IMMEDIATE")
            rows = db.execute("SELECT * FROM attempts ORDER BY email").fetchall()
            writer = csv.writer(sys.stdout)
            writer.writerow(["Email", "Score", "Total", "Status"])
            for row in rows:
                result = state(db, row)
                writer.writerow([row["email"], result.get("score", ""), len(QUESTIONS),
                                 "Completed" if result["completed"] else "In progress"])
        return
    server = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f"Exam running at http://localhost:{args.port}/")
    print("For LAN access, share the server computer's IP and port with learners.")
    print("Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

if __name__ == "__main__":
    main()

