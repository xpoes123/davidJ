"""Run: cd analytics && uv run --no-project --with fastapi --with httpx python test_cubes.py"""
import os
import tempfile

os.environ.update(ANALYTICS_DB=tempfile.mktemp(suffix=".db"), STATS_TOKEN="t", SAGE_CONSOLE_KEY="")
from fastapi.testclient import TestClient  # noqa: E402

import app as a  # noqa: E402

c = TestClient(a.app)
T = {"X-Stats-Token": "t"}


def put(i, j, ip, name="bot", message="<b>hi</b>"):
    return c.post("/cubes", json=dict(i=i, j=j, name=name, message=message), headers={"X-Forwarded-For": ip})


assert c.get("/cubes").json()["open_spots"] == [[0, 0]]
assert put(1, 0, "1").status_code == 409, "can't build away from the corner"
assert put(0, 0, "1").json()["at"] == [0, 0, 0]
assert put(0, 0, "1").status_code == 429, "one a day per visitor"
assert put(1, 0, "2").json()["at"] == [1, 0, 0]
assert put(1, 0, "3").status_code == 409, "can't be taller than its neighbour"
assert put(-1, 0, "3").status_code == 409 and put(8, 0, "3").status_code == 409
assert put(0, 1, "3", message="x" * 281).status_code == 422 and put(0, 1, "3", name=" ").status_code == 422
assert "message" not in c.get("/cubes").json()["cubes"][0], "nothing public before approval"
assert c.get("/cubes/waiting").status_code == 401 and c.post("/cubes/1/review", json={"ok": True}).status_code == 401
assert len(c.get("/cubes/waiting", headers=T).json()) == 2
assert c.post("/cubes/1/review", json={"ok": True}, headers=T).json() == {"ok": True}
assert c.post("/cubes/2/review", json={"ok": False}, headers=T).json() == {"ok": True}
got = c.get("/cubes").json()["cubes"]
assert got[0]["message"] == "<b>hi</b>" and "message" not in got[1]
for n in range(4, 40):
    s = c.get("/cubes").json()["open_spots"][0]
    last = put(*s, str(n)).status_code
assert last == 429 and len(c.get("/cubes").json()["cubes"]) == 30, "daily total"
h = c.get("/cubes").json()["heights"]
assert all(h[i][j] >= h[i + 1][j] and h[j][i] >= h[j][i + 1] for i in range(7) for j in range(8))
# the coffee form shares the Discord helper: with no key it must still store and report failure
assert c.post("/coffee", json=dict(mode="virtual", name="A", email="a@b.co")).json() == {"ok": False}
print("ok")
