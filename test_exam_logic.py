import runpy, tempfile, json, io, time
from pathlib import Path
from email.message import Message
m = runpy.run_path("outputs/reekweorth-exam-server.py")
with tempfile.TemporaryDirectory(dir=Path("work").resolve()) as tmp:
    m["connect"].__wrapped__.__globals__["DB"] = Path(tmp) / "test.sqlite3"
    m["initialize"]()
    def request(path, data, cookie=""):
        h = m["Handler"].__new__(m["Handler"])
        h.path = path
        h.headers = Message()
        raw = json.dumps(data).encode()
        h.headers["Content-Type"] = "application/json"
        h.headers["Content-Length"] = str(len(raw))
        h.headers["Cookie"] = cookie
        h.rfile = io.BytesIO(raw)
        output = []
        h.reply = lambda status, data, cookie=None: output.append((status, data, cookie))
        h.do_POST()
        return output[0]
    status, state, token = request("/api/start", {"email":"student@example.com"})
    assert status == 200 and len(state["questions"]) == 25 and len(state["questions"][0]) == 2
    assert request("/api/start", {"email":"STUDENT@example.com"})[0] == 409
    cookie = "exam_session=" + token
    assert request("/api/answer", {"question":0,"answer":0}, cookie)[0] == 200
    assert request("/api/finish", {}, cookie)[1]["score"] == 1
    assert request("/api/answer", {"question":1,"answer":0}, cookie)[0] == 409
    status, state, token = request("/api/start", {"email":"other@example.com"})
    with m["connect"]() as db:
        db.execute("UPDATE attempts SET deadline=? WHERE token=?", (time.time()-1, token))
    assert request("/api/answer", {"question":0,"answer":0}, "exam_session="+token)[0] == 409
print("Attempt, scoring and expiry checks passed")
