import importlib.util
import json
import tempfile
import threading
import urllib.request
import urllib.error
import http.cookiejar
import time
from pathlib import Path

spec = importlib.util.spec_from_file_location("exam", "outputs/reekweorth-exam-server.py")
exam = importlib.util.module_from_spec(spec)
spec.loader.exec_module(exam)
with tempfile.TemporaryDirectory(dir=Path("work").resolve()) as tmp:
    exam.DB = Path(tmp) / "test.sqlite3"
    exam.initialize()
    server = exam.ThreadingHTTPServer(("127.0.0.1", 0), exam.Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:" + str(server.server_port)
    client = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    def call(path, data=None):
        req = urllib.request.Request(base + "/api/" + path,
            data=None if data is None else json.dumps(data).encode(),
            headers={} if data is None else {"Content-Type": "application/json"})
        with client.open(req) as response:
            return json.load(response)
    s = call("start", {"email": "learner@example.com"})
    assert len(s["questions"]) == 25 and len(s["questions"][0]) == 2
    assert 58 < s["remaining"] <= 60
    call("answer", {"question": 0, "answer": 0})
    assert call("session")["answers"][0] == 0
    try:
        call("start", {"email": "LEARNER@example.com"})
        raise AssertionError("Duplicate accepted")
    except urllib.error.HTTPError as e:
        assert e.code == 409
    with exam.connect() as db:
        db.execute("UPDATE attempts SET deadline=?", (time.time() - 1,))
    assert call("session")["score"] == 1
    try:
        call("answer", {"question": 1, "answer": 0})
        raise AssertionError("Late answer accepted")
    except urllib.error.HTTPError as e:
        assert e.code == 409
    Path("work/exam-ui-check.js").write_text(exam.PAGE.split("<script>")[1].split("</script>")[0], encoding="utf-8")
    server.shutdown()
    server.server_close()
print("Integration checks passed")
