"""
SchaleDB access shared by the data scripts (ADR 0004).

One copy of the spelling fixes and the artifact id scheme, so a new spelling difference
is fixed in one place for every script.
"""
import collections, json, time, urllib.request

BASE = "https://schaledb.com/data/"
UA = "ba-skillup-calc/0.1"

# Our name -> schaledb's, where the two spell a student differently.
NAME_FIX = {"시로코 테러": "시로코*테러"}


def get(url, tries=2):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode("utf-8"))
        except OSError:
            if k == tries - 1:
                raise
            time.sleep(3)


def students(lang="kr"):
    raw = get(f"{BASE}{lang}/students.min.json")
    return list(raw.values()) if isinstance(raw, dict) else raw


def opart_of(item_id):
    """item id = 100 + material*10 + grade; oparts are 100-399, grades 0-3."""
    if 100 <= item_id < 400:
        mi, g = divmod(item_id - 100, 10)
        if g < 4:
            return mi, g
    return None


def opart(ids, amts):
    """One level step's item list -> Counter of (material, grade), oparts only."""
    out = collections.Counter()
    for i, a in zip(ids or [], amts or []):
        key = opart_of(i)
        if key:
            out[key] += a
    return out
