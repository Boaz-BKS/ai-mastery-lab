# Data integrity checks that need no Node.js: run with  python tests/data_check.py
# (jsdom smoke tests in tests/smoke.mjs cover the browser journeys; this covers the data files.)
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
fails = 0


def ok(cond, msg):
    global fails
    if not cond:
        fails += 1
    print(("PASS " if cond else "FAIL ") + msg)


def read(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


cur = read("data/curriculum.json")
cur_fr = read("data/curriculum.fr.json")
res = read("data/resources.json")
res_fr = read("data/resources.fr.json")
qb = read("data/quizzes.json")
qb_fr = read("data/quizzes.fr.json")
prj = read("data/projects.json")
prj_fr = read("data/projects.fr.json")
gls = read("data/glossary.json")
gls_fr = read("data/glossary.fr.json")

ok(len(cur) == len(cur_fr) == 8, "curriculum: 8 weeks in EN and FR")
ok(all(
    len(w["outcomes"]) == len(f["outcomes"])
    and len(w["days"]) == len(f["days"])
    and len(w["tasks"]) == len(f["tasks"])
    and w["resources"] == f["resources"]
    for w, f in zip(cur, cur_fr)
), "curriculum: EN/FR weeks have the same shape and resource lists")

ok(all(len(w.get("taskIds", [])) == 5 and len(set(w["taskIds"])) == 5 for w in cur + cur_fr),
   "curriculum: every week has 5 unique stable task ids")
ok(all(len(w.get("hints", [])) == 5 and all(h.strip() for h in w["hints"]) for w in cur + cur_fr),
   "curriculum: every week has 5 non-empty hints")
ok(all(w["taskIds"] == f["taskIds"] for w, f in zip(cur, cur_fr)),
   "curriculum: task ids are identical in EN and FR")

ok(len(qb) == len(qb_fr) == 8 and all(len(w) >= 12 for w in qb + qb_fr),
   "quiz banks: at least 12 questions per week in EN and FR")
ok(all(len(q["options"]) == 4 and len(set(q["options"])) == 4 and q["answer"] == 0 and q.get("why")
       for w in qb + qb_fr for q in w), "quiz banks: every question is well-formed (4 options, answer first, has why)")

ids = {r["id"] for r in res}
ok(len(ids) == len(res), "resources: unique ids")
ok(all(f.get("title") and f.get("desc") for f in res_fr.values()), "resources: every one has a FR title and description")
ok(all(id_ in ids for w in cur for id_ in w["resources"]), "curriculum: resource ids all exist")
ok(all(len(w["resources"]) == len(set(w["resources"])) for w in cur), "curriculum: no duplicate resources in a week")
ok(all(r["url"].startswith("https://www.youtube.com/") for r in res if r["type"] == "video"),
   "resources: every video resource links to YouTube (a real video or a YouTube search)")
video = {r["id"] for r in res if r["type"] == "video"}
en_counts = [len([i for i in w["resources"] if i in video]) for w in cur]
fr_counts = [len([i for i in w["resources"] if i in video]) for w in cur_fr]
ok(en_counts == fr_counts, f"curriculum: same number of video links per week in EN and FR ({en_counts})")

ok(len(gls) == len(gls_fr) >= 20, "glossary: at least 20 terms in EN and FR")
ok(all(g["term"] and g["def"] for g in gls + gls_fr), "glossary: every term has a definition")

ok(len(prj) == len(prj_fr) and all(len(p["items"]) == len(f["items"]) for p, f in zip(prj, prj_fr)),
   "projects: EN/FR same shape")

sw = (ROOT / "sw.js").read_text(encoding="utf-8")
for m in re.finditer(r"'((?:data|js|css|icons)/[^']+|index\.html|manifest\.webmanifest)'", sw):
    ok((ROOT / m.group(1)).exists(), f"service worker caches an existing file: {m.group(1)}")

html = (ROOT / "index.html").read_text(encoding="utf-8")
for m in re.finditer(r'(?:src|href)="(?!https?:|#|data:)([^"]+)"', html):
    ok((ROOT / m.group(1)).exists(), f"index.html references an existing file: {m.group(1)}")

print(f"\n{fails} check(s) failed" if fails else "\nAll data checks passed")
sys.exit(1 if fails else 0)
