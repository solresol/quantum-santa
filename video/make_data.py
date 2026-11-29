#!/usr/bin/env python3
"""Collect the repo's own data into web/data.js for the explainer animation.

Everything shown on screen comes from here: the 720 LLM answers in ../outputs
and the Makefile. (Commit times and README text used in the film are quoted in web/scenes*.js.)
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

cells = []
for fn in sorted(os.listdir(os.path.join(ROOT, "outputs"))):
    m = re.match(r"population-estimate,([^,]+),(-?\d+)\.json$", fn)
    if not m:
        continue
    d = json.load(open(os.path.join(ROOT, "outputs", fn)))
    cells.append({
        "tz": float(m.group(1)),
        "lat": int(m.group(2)),
        "h": int(d["estimated_number_of_households"]),
        "cities": d.get("major_cities") or [],
        "reasoning": d.get("reasoning") or "",
    })

tzs = sorted({c["tz"] for c in cells})
lats = sorted({c["lat"] for c in cells})
tz_total = {tz: sum(c["h"] for c in cells if c["tz"] == tz) for tz in tzs}
for c in cells:
    tot = tz_total[c["tz"]]
    c["p"] = (c["h"] / tot) if tot else 0.0   # == probability_density_in_timezone view

makefile = open(os.path.join(ROOT, "Makefile")).read()
rule = re.search(r"^(outputs/population-estimate,0,55\.json:.*\n\t.*\n\t.*)$", makefile, re.M)
targets = re.search(r"^all:(.*)$", makefile, re.M).group(1).split()

data = {
    "cells": cells,
    "tzs": tzs,
    "lats": lats,
    "tzTotal": {str(k): v for k, v in tz_total.items()},
    "total": sum(c["h"] for c in cells),
    "nonzero": sum(1 for c in cells if c["h"] > 0),
    "makefileBytes": os.path.getsize(os.path.join(ROOT, "Makefile")),
    "makefileRule": rule.group(1) if rule else "",
    "makefileTargets": targets[:60],
    "makefileTargetCount": len(targets),
}
os.makedirs(os.path.join(HERE, "web"), exist_ok=True)
with open(os.path.join(HERE, "web", "data.js"), "w") as f:
    f.write("window.DATA = " + json.dumps(data, ensure_ascii=False) + ";\n")
print(f"{len(cells)} cells, {len(tzs)} time zones x {len(lats)} bands, total {data['total']:,}, "
      f"nonzero {data['nonzero']}, Makefile {data['makefileBytes']:,} bytes")
print(data["makefileRule"][:400])
