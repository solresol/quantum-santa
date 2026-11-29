#!/usr/bin/env python3
"""Collect what the animation shows from the repository's own data.

Writes web/data.js (numbers, time zones, one-degree cells, the old language-model answers used
in the "first attempt" beat) and four quarter-degree map layers as PNG images:

  web/layer_pop.png      where people live (GHS-POP, rescaled to UN 2026)
  web/layer_believe.png  households with a child aged 3-8
  web/layer_santa.png    households expecting Santa
  web/layer_zone.png     which UTC offset each quarter-degree cell keeps at Christmas

The three brightness layers need ../cache/physics_inputs.npz (run ../santa_households.py); if the
cache is absent the committed PNGs are reused, so the video can be rebuilt from the repo alone.
"""
import json, os, re
import numpy as np
import pandas as pd
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
WEB = os.path.join(HERE, "web")
STEP, W, H = 0.25, 1440, 720

def layer(values, lo, hi, gamma, rgb):
    a = np.clip((np.log10(np.maximum(values, 1e-9)) - np.log10(lo)) / (np.log10(hi) - np.log10(lo)), 0, 1) ** gamma
    a[values < lo] = 0
    img = np.zeros((H, W, 4), np.uint8)
    img[..., 0], img[..., 1], img[..., 2] = rgb
    img[..., 3] = np.round(a * 255)
    return Image.fromarray(img, "RGBA")

def build_layers(zones):
    path = os.path.join(ROOT, "cache", "physics_inputs.npz")
    if not os.path.exists(path):
        print("cache/physics_inputs.npz not found: keeping the committed map layers")
        return
    d = np.load(path)
    r, c = d["row"].astype(np.int64) * 10 // 25, d["col"].astype(np.int64) * 10 // 25   # 0.1 degree -> 0.25 degree
    grid = lambda v: np.bincount(r * W + c, weights=v, minlength=W * H).reshape(H, W)
    pop, bel, san = grid(d["population"]), grid(d["believing"]), grid(d["santa"])
    layer(pop, 300, 3e6, 0.85, (150, 172, 255)).save(os.path.join(WEB, "layer_pop.png"), optimize=True)
    layer(bel, 15, 2e5, 0.85, (196, 168, 255)).save(os.path.join(WEB, "layer_believe.png"), optimize=True)
    layer(san, 30, 1e5, 1.25, (255, 205, 110)).save(os.path.join(WEB, "layer_santa.png"), optimize=True)
    # dominant UTC offset per cell, as an index into DATA.zones (0 = nobody on the list)
    zidx = {z: i + 1 for i, z in enumerate(zones)}
    best = np.zeros(W * H); zone = np.zeros(W * H, np.uint8)
    for z, i in zidx.items():
        m = d["utc_offset"] == z
        v = np.bincount(r[m] * W + c[m], weights=d["santa"][m], minlength=W * H)
        win = v > best
        best[win] = v[win]; zone[win] = i
    Image.fromarray(zone.reshape(H, W), "L").save(os.path.join(WEB, "layer_zone.png"), optimize=True)
    print(f"layers: {int((pop > 300).sum()):,} populated cells, {int((san > 3).sum()):,} with Santa households")

def main():
    physics = json.load(open(os.path.join(ROOT, "data", "physics.json")))
    countries = pd.read_csv(os.path.join(ROOT, "data", "countries.csv"))
    zones = pd.read_csv(os.path.join(ROOT, "data", "timezones.csv")).sort_values("utc_offset", ascending=False)
    cells = pd.read_csv(os.path.join(ROOT, "data", "santa_households_1deg.csv"))
    bands = pd.read_csv(os.path.join(ROOT, "data", "timezone_latitude.csv"))
    zlist = [float(z) for z in zones.utc_offset]
    build_layers(zlist)
    zi = {z: i for i, z in enumerate(zlist)}
    cells = cells[cells.santa_households > 0]

    legacy = []
    ldir = os.path.join(ROOT, "legacy", "llama3.3", "outputs")
    for fn in sorted(os.listdir(ldir)):
        m = re.match(r"population-estimate,([^,]+),(-?\d+)\.json$", fn)
        d = json.load(open(os.path.join(ldir, fn)))
        if d["estimated_number_of_households"] > 0:
            legacy.append([float(m.group(1)), int(m.group(2)), int(d["estimated_number_of_households"])])
    cmp = pd.read_csv(os.path.join(ROOT, "data", "llm_vs_data.csv"))

    data = {
        "total": int(countries.santa_households.sum()),
        "low": int(countries.santa_households_low.sum()), "high": int(countries.santa_households_high.sum()),
        "believing": int(countries.believing_households.sum()), "children": int(countries.children_3_8.sum()),
        "people": int(countries.population_2026.sum()),
        "zones": [{"off": float(r.utc_offset), "n": int(r.santa_households), "lat": float(r.mean_lat), "lon": float(r.mean_lon)}
                  for r in zones.itertuples()],
        "cells": [[float(r.lat_south) + 0.5, float(r.lon_west) + 0.5, zi[float(r.utc_offset)], int(r.santa_households)] for r in cells.itertuples()],
        "bands": [[zi[float(r.utc_offset)], float(r.lat_south), round(float(r.probability), 5)] for r in bands.itertuples() if r.probability >= 0.002],
        "top": [[r.iso3, r.country, int(r.santa_households), float(r.santa_share)] for r in countries.head(12).itertuples()],
        "physics": physics,
        "legacy": legacy,
        "legacyTotal": int(cmp.llama_households.sum()),
        "legacyEmptyButReal": int(cmp.data_households[cmp.llama_households == 0].sum()),
    }
    with open(os.path.join(WEB, "data.js"), "w") as f:
        f.write("window.DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(f"data.js: {data['total']:,} households in {len(zlist)} zones, {len(data['cells']):,} one-degree cells, "
          f"{len(legacy)} non-zero language-model cells")

if __name__ == "__main__":
    main()
