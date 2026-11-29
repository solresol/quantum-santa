#!/usr/bin/env python3
"""Where people live, to 0.1 degree, by country.

Reads the GHS-POP 30 arc-second (about 1 km) population raster in latitude strips,
assigns every populated pixel to a country by rasterising Natural Earth borders at the
same resolution, and accumulates per (0.1-degree cell, country):

  pop     people
  q       sum over pixels of pop^(3/4) * area^(1/4)   (for the minimum-acceleration bound)
  r       sum over pixels of sqrt(pop * area)         (for the shortest-route estimate)
  lat,lon population-weighted centroid                (used to look up the time zone)

The two extra sums are kept because the classical-Santa calculations in santa_physics.py
need the spacing between neighbouring households, which depends on 1 km density and would
be lost by averaging to coarser cells. Output: cache/population_cells.npz
"""
import os, sys, time
import numpy as np
import rasterio
from rasterio.windows import Window
from rasterio.features import rasterize
import geopandas as gpd

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "cache")
RASTER = os.path.join(CACHE, "GHS_POP_E2025_GLOBE_R2023A_4326_30ss_V1_0.tif")
BORDERS = os.path.join(CACHE, "ne_mapunits", "ne_10m_admin_0_map_units.shp")
CELL = 0.1                      # degrees
NCOL, NROW = 3600, 1800
STRIP = 600                     # raster rows per strip
EARTH_R = 6371.0088             # km

# Natural Earth codes that are not ISO / UN WPP codes
FIX = {"KOS": "XKX", "SOL": "SOM", "CYN": "CYP", "PSX": "PSE", "SAH": "ESH", "SDS": "SSD",
       "KAS": "IND", "ESB": "CYP", "WSB": "CYP", "CNM": "CYP", "USG": "CUB", "ALD": "FIN", "IOA": "AUS",
       "ATC": "AUS", "CSI": "AUS", "CLP": "FRA", "KAB": "KAZ", "PGA": "PHL", "SPI": "CHL", "BRT": "SDN",
       "BJN": "COL", "SER": "COL", "SCR": "PHL"}

def country_codes():
    g = gpd.read_file(BORDERS)
    iso = []
    for eh, adm in zip(g["ISO_A3_EH"], g["ADM0_A3"]):
        code = eh if eh and eh != "-99" else FIX.get(adm, adm)
        iso.append(FIX.get(code, code))
    g["iso3"] = iso
    codes = sorted(set(iso))
    index = {c: i + 1 for i, c in enumerate(codes)}       # 0 = no country (sea, or coastline mismatch)
    g["cid"] = [index[c] for c in iso]
    return g, codes

def main():
    g, codes = country_codes()
    bounds = g.geometry.bounds
    src = rasterio.open(RASTER)
    res = src.transform.a
    px_km = np.radians(res) * EARTH_R
    acc = {}                                              # key -> [pop, q, r, pop*lat, pop*lon]
    t0 = time.time()
    for row0 in range(0, src.height, STRIP):
        h = min(STRIP, src.height - row0)
        win = Window(0, row0, src.width, h)
        pop = src.read(1, window=win)
        rr, cc = np.nonzero(pop > 0)
        if len(rr) == 0:
            continue
        tr = src.window_transform(win)
        top, bottom = tr.f, tr.f + tr.e * h
        sel = g[(bounds.miny < top) & (bounds.maxy > bottom)]
        cid = rasterize(zip(sel.geometry, sel.cid), out_shape=(h, src.width), transform=tr, fill=0, dtype="uint16")
        p = pop[rr, cc]
        lat = tr.f + tr.e * (rr + 0.5)
        lon = tr.c + tr.a * (cc + 0.5)
        lon = (lon + 180.0) % 360.0 - 180.0
        area = px_km * px_km * np.cos(np.radians(lat))
        crow = np.clip(np.floor((90.0 - lat) / CELL).astype(np.int64), 0, NROW - 1)
        ccol = np.clip(np.floor((lon + 180.0) / CELL).astype(np.int64), 0, NCOL - 1)
        key = (crow * NCOL + ccol) * 1024 + cid[rr, cc]
        uniq, inv = np.unique(key, return_inverse=True)
        cols = [np.bincount(inv, weights=w, minlength=len(uniq)) for w in
                (p, p ** 0.75 * area ** 0.25, np.sqrt(p * area), p * lat, p * lon)]
        for i, k in enumerate(uniq.tolist()):
            a = acc.get(k)
            if a is None:
                acc[k] = [c[i] for c in cols]
            else:
                for j in range(5):
                    a[j] += cols[j][i]
        print(f"rows {row0:5d}-{row0 + h:5d}  lat {top:6.1f}..{bottom:6.1f}  pixels {len(p):9,d}  "
              f"people {p.sum() / 1e6:8.1f}M  groups {len(acc):9,d}  {time.time() - t0:5.0f}s", file=sys.stderr)
    keys = np.fromiter(acc.keys(), dtype=np.int64, count=len(acc))
    vals = np.array(list(acc.values()))
    order = np.argsort(keys)
    keys, vals = keys[order], vals[order]
    cell, cid = keys // 1024, (keys % 1024).astype(np.int16)
    np.savez_compressed(os.path.join(CACHE, "population_cells.npz"),
                        row=(cell // NCOL).astype(np.int16), col=(cell % NCOL).astype(np.int16), cid=cid,
                        pop=vals[:, 0], q=vals[:, 1], r=vals[:, 2],
                        lat=vals[:, 3] / vals[:, 0], lon=vals[:, 4] / vals[:, 0], codes=np.array(codes))
    print(f"{len(keys):,} (cell, country) groups, {vals[:, 0].sum() / 1e9:.3f} billion people, "
          f"{vals[cid == 0, 0].sum() / 1e6:.1f}M on pixels outside every border polygon", file=sys.stderr)

if __name__ == "__main__":
    main()
