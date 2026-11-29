#!/usr/bin/env python3
"""Santa's delivery list, from data instead of guesses.

    believing households = children aged 3-8 (UN WPP 2024, year 2026) / k
    Santa households     = believing households x santa_share

k (believing-age children per household that has any) comes from sibling_model.py, driven by
the UN's household composition statistics. santa_share is the researched share of those
households that expect Santa on the night of 24-25 December (sources/santa_traditions.csv,
with a low and a high value; the low end also assumes belief stops a year earlier). Households are spread inside each country in proportion to
population on the GHS-POP 1 km grid (optionally re-weighted by region where the tradition is
known to be regional, sources/subnational_weights.csv), and every place is tagged with the
UTC offset in force at local midnight on 25 December 2026.

Run fetch_sources.py and population_grid.py first. Writes data/*.csv and cache/physics_inputs.npz.
"""
import csv, datetime, gzip, os, sys, zoneinfo
import numpy as np
import pandas as pd
from scipy.spatial import cKDTree

from sibling_model import children_per_believing_household

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE, DATA, SOURCES = (os.path.join(HERE, d) for d in ("cache", "data", "sources"))
YEAR = 2026
STRICT_AGES = (3, 8)            # used for the low end of the range only
NCOL, CELL = 3600, 0.1
log = lambda *a: print(*a, file=sys.stderr)

# territories that the UN does not tabulate separately, or tiny ones without their own research row
PARENT = {"SJM": "NOR", "CCK": "AUS", "CXR": "AUS", "NFK": "AUS", "HMD": "AUS", "PCN": "GBR", "SGS": "GBR", "IOT": "GBR",
          "ATF": "FRA", "UMI": "USA", "BVT": "NOR", "ALA": "FIN"}

# ------------------------------------------------------------------------------- UN population
def load_wpp():
    """Per country and year: population, children 0-14, children 3-8, women 20-49 (thousands)."""
    path = os.path.join(CACHE, "wpp_condensed.csv")
    if not os.path.exists(path):
        out = {}
        for fn, years in (("wpp2024_single_age_1950_2023.csv.gz", range(1995, 2024)), ("wpp2024_single_age.csv.gz", range(2024, 2028))):
            ys = {str(y) for y in years}
            if not os.path.exists(os.path.join(CACHE, fn)):
                continue
            with gzip.open(os.path.join(CACHE, fn), "rt") as f:
                r = csv.reader(f); h = [c.lstrip("﻿") for c in next(r)]; ix = {k: i for i, k in enumerate(h)}
                for row in r:
                    if not row[ix["ISO3_code"]] or row[ix["Time"]] not in ys:
                        continue
                    a, p = int(row[ix["AgeGrpStart"]]), float(row[ix["PopTotal"]])
                    d = out.setdefault((row[ix["ISO3_code"]], int(row[ix["Time"]])), [row[ix["LocID"]], row[ix["Location"]], 0.0, 0.0, 0.0, 0.0])
                    d[2] += p
                    if a < 15: d[3] += p
                    if 3 <= a <= 8: d[4] += p
                    if 20 <= a < 50: d[5] += float(row[ix["PopFemale"]])
        with open(path, "w", newline="") as f:
            w = csv.writer(f); w.writerow(["iso3", "year", "m49", "name", "pop_k", "pop_0_14_k", "pop_3_8_k", "women_20_49_k"])
            for (iso, y), d in sorted(out.items()):
                w.writerow([iso, y, d[0], d[1]] + [round(v, 3) for v in d[2:]])
    return pd.read_csv(path)

def children_per_household(wpp):
    """nbar for 2026: the latest UN observation per country, moved to 2026 along the cross-country
    relation between nbar and the child-woman ratio; predicted from that relation where unobserved."""
    hh = pd.read_excel(os.path.join(CACHE, "un_hh_2022.xlsx"), sheet_name="HH size and composition 2022", header=4)
    hh = hh.rename(columns={hh.columns[0]: "country", hh.columns[1]: "m49", hh.columns[3]: "date", hh.columns[26]: "nbar"})
    hh["nbar"] = pd.to_numeric(hh["nbar"], errors="coerce")
    hh["year"] = pd.to_datetime(hh["date"], errors="coerce", dayfirst=True).dt.year
    hh = hh.dropna(subset=["nbar", "year"])
    wpp = wpp.assign(cwr=wpp.pop_0_14_k / wpp.women_20_49_k)
    obs = hh.merge(wpp[["m49", "iso3", "year", "cwr"]], on=["m49", "year"])
    b, a = np.polyfit(obs.cwr, obs.nbar, 1)
    r2 = np.corrcoef(obs.cwr, obs.nbar)[0, 1] ** 2
    latest = obs.sort_values("year").groupby("iso3").tail(1).set_index("iso3")
    now = wpp[wpp.year == YEAR].set_index("iso3")
    rows = {}
    for iso, w in now.iterrows():
        if iso in latest.index:
            o = latest.loc[iso]
            rows[iso] = (max(1.02, o.nbar + b * (w.cwr - o.cwr)), f"UN HSC {int(o.year)}, adjusted to {YEAR}")
        else:
            rows[iso] = (max(1.02, a + b * w.cwr), "predicted from child-woman ratio")
    log(f"nbar ~ {a:.2f} + {b:.2f} x child-woman ratio (R2 {r2:.2f}, {len(obs)} surveys); observed for {len(latest)} of {len(now)} countries")
    return rows

# ------------------------------------------------------------------------------- where people are
def load_population():
    d = np.load(os.path.join(CACHE, "population_cells.npz"))
    g = pd.DataFrame({k: d[k] for k in ("row", "col", "cid", "pop", "q", "r", "lat", "lon")})
    codes = [""] + [str(c) for c in d["codes"]]
    # people on pixels that fall just outside every border polygon (coastline generalisation):
    # give them to the country with the most people in the same cell, else the nearest populated cell
    g["cid"] = g.cid.astype("int64")
    stray = g[g.cid == 0]
    main = g[g.cid != 0]
    best = main.sort_values("pop").groupby(["row", "col"], as_index=False).tail(1)[["row", "col", "cid"]]
    same = stray[["row", "col"]].merge(best, on=["row", "col"], how="left").cid.values
    dist, j = cKDTree(np.c_[main.row.values, main.col.values]).query(np.c_[stray.row.values, stray.col.values])
    near = np.where(dist <= 15, main.cid.values[j], 0)
    newcid = np.where(np.isnan(same), near, np.nan_to_num(same)).astype("int64")
    dropped = stray["pop"].values[newcid == 0].sum()
    g.loc[g.cid == 0, "cid"] = newcid
    g = g[g.cid != 0].copy()
    g["plat"], g["plon"] = g.lat * g["pop"], g.lon * g["pop"]
    g = g.groupby(["row", "col", "cid"], as_index=False)[["pop", "q", "r", "plat", "plon"]].sum()
    g["lat"], g["lon"] = g.plat / g["pop"], g.plon / g["pop"]
    g["iso3"] = [codes[c] for c in g.cid]
    log(f"population grid: {len(g):,} (cell, country) groups, {g['pop'].sum() / 1e9:.3f} billion people; "
        f"{stray['pop'].sum() / 1e6:.1f}M coastal strays reassigned, {dropped / 1e3:.0f} thousand dropped")
    return g.drop(columns=["plat", "plon", "cid"])

def utc_offsets(g):
    from timezonefinder import TimezoneFinder
    tf = TimezoneFinder(in_memory=True)
    names = [tf.timezone_at(lng=float(x), lat=float(y)) for x, y in zip(g.lon.values, g.lat.values)]
    cache = {}
    def off(tz):
        if tz not in cache:
            cache[tz] = datetime.datetime(YEAR, 12, 25, 0, 0, tzinfo=zoneinfo.ZoneInfo(tz)).utcoffset().total_seconds() / 3600
        return cache[tz]
    return names, np.array([off(n) for n in names])

def subnational_weights(g):
    """Relative weight of each group inside its country (1 everywhere unless a region is listed)."""
    path = os.path.join(SOURCES, "subnational_weights.csv")
    w = np.ones(len(g))
    if not os.path.exists(path):
        return w
    import geopandas as gpd
    from rasterio.features import rasterize
    from rasterio.transform import from_origin
    sw = pd.read_csv(path, comment="#")
    adm = gpd.read_file(os.path.join(CACHE, "ne_admin1", "ne_10m_admin_1_states_provinces.shp"))
    adm = adm[adm.iso_3166_2.isin(sw.iso_3166_2)].reset_index(drop=True)
    missing = set(sw.iso_3166_2) - set(adm.iso_3166_2)
    if missing:
        log("subnational_weights.csv: regions not found in Natural Earth:", sorted(missing))
    ras = rasterize(zip(adm.geometry, adm.index + 1), out_shape=(1800, NCOL), transform=from_origin(-180, 90, CELL, CELL), fill=0, dtype="int32", all_touched=True)
    idx = ras[g.row.values, g.col.values]
    wmap = dict(zip(sw.iso_3166_2, sw.weight)); iso_of = dict(zip(sw.iso_3166_2, sw.iso3))
    codes = np.array([""] + list(adm.iso_3166_2))[idx]
    for i, (code, iso) in enumerate(zip(codes, g.iso3.values)):
        if code and iso_of.get(code) == iso:
            w[i] = wmap[code]
    return w

# ------------------------------------------------------------------------------- the model
def main():
    os.makedirs(DATA, exist_ok=True)
    wpp = load_wpp()
    now = wpp[wpp.year == YEAR].set_index("iso3")
    nbar = children_per_household(wpp)
    trad = pd.read_csv(os.path.join(SOURCES, "santa_traditions.csv"), comment="#").set_index("iso3")
    g = load_population()
    g["iso3"] = g.iso3.replace(PARENT)

    # --- countries
    rows = []
    ghs = g.groupby("iso3")["pop"].sum()
    for iso, people in ghs.items():
        if iso not in now.index:
            continue
        w = now.loc[iso]
        nb, nb_src = nbar[iso]
        k = float(children_per_believing_household(nb))
        t = trad.loc[iso] if iso in trad.index else None
        rows.append({
            "iso3": iso, "country": w["name"], "population_2026": w.pop_k * 1e3, "ghs_pop_2025": people,
            "children_3_8": w.pop_3_8_k * 1e3, "u15_per_child_household": round(nb, 3), "u15_source": nb_src,
            "children_per_believing_household": round(k, 3), "believing_households": w.pop_3_8_k * 1e3 / k,
            "christmas_share": t.christmas_share if t is not None else np.nan,
            "santa_role": t.santa_role if t is not None else np.nan,
            "santa_share": t.santa_share if t is not None else 0.0,
            "santa_share_low": t.santa_share_low if t is not None else 0.0,
            "santa_share_high": t.santa_share_high if t is not None else 0.0,
            # the cautious count: belief ends a year earlier (ages 3-7), i.e. five birth cohorts instead of six
            "believing_households_strict": w.pop_3_8_k * 1e3 * (5 / 6) / float(children_per_believing_household(nb, STRICT_AGES)),
            "evidence_grade": t.grade if t is not None else "none",
            "gift_bringer": t.gift_bringer if t is not None else "not researched: assumed none",
        })
    c = pd.DataFrame(rows).set_index("iso3")
    c["santa_households"] = c.believing_households * c.santa_share
    c["santa_households_low"] = c.believing_households_strict * c.santa_share_low
    c["santa_households_high"] = c.believing_households * c.santa_share_high
    skipped = sorted(set(ghs.index) - set(c.index))
    unresearched = c[c.evidence_grade == "none"].sort_values("population_2026", ascending=False)
    log(f"{len(c)} countries; no UN data for {skipped}")
    if len(unresearched):
        log(f"no tradition row for {len(unresearched)} countries ({unresearched.population_2026.sum() / 1e6:.1f}M people): "
            + ", ".join(unresearched.index[:40]))

    # --- places
    g = g[g.iso3.isin(c.index)].copy()
    scale = (c.population_2026 / c.ghs_pop_2025).reindex(g.iso3).values           # GHS 2025 -> UN 2026
    g["population"] = g["pop"] * scale
    wsub = subnational_weights(g)
    g["wpop"] = g.population * wsub
    norm = g.groupby("iso3").wpop.transform("sum")
    for col in ("believing_households", "santa_households", "santa_households_low", "santa_households_high"):
        weight = g.population / g.groupby("iso3").population.transform("sum") if col == "believing_households" else g.wpop / norm
        g[col] = weight.values * c[col].reindex(g.iso3).values
    # household spacing terms for santa_physics.py: households per person on each 1 km pixel
    per_person = (g.santa_households / g["pop"]).values
    g["q_santa"] = per_person ** 0.75 * g.q            # sum over pixels of m^(3/4) A^(1/4)
    g["r_santa"] = per_person ** 0.5 * g.r             # sum over pixels of sqrt(m A)
    g["tz"], g["utc_offset"] = utc_offsets(g)

    # --- outputs
    c_out = c.drop(columns=["believing_households_strict"]).reset_index().sort_values("santa_households", ascending=False)
    for col in ("population_2026", "ghs_pop_2025", "children_3_8", "believing_households", "santa_households", "santa_households_low", "santa_households_high"):
        c_out[col] = c_out[col].round().astype("int64")
    c_out.to_csv(os.path.join(DATA, "countries.csv"), index=False)

    val = ["population", "believing_households", "santa_households", "santa_households_low", "santa_households_high"]
    def grid(step, name, min_households=0.5):
        k = int(round(step / CELL))
        t = g.assign(lat_s=90 - (g.row // k + 1) * step, lon_w=-180 + (g.col // k) * step)
        t = t.groupby(["lat_s", "lon_w", "utc_offset"], as_index=False)[val].sum()
        t = t[t.santa_households_high >= min_households]
        t = t.rename(columns={"lat_s": "lat_south", "lon_w": "lon_west"})
        t[["lat_south", "lon_west"]] = t[["lat_south", "lon_west"]].round(2)
        t[val] = t[val].round().astype("int64")
        t.sort_values(["utc_offset", "lat_south", "lon_west"], ascending=[False, False, True]).to_csv(os.path.join(DATA, name), index=False)
        return len(t)
    n1 = grid(1.0, "santa_households_1deg.csv")
    n4 = grid(0.25, "santa_households_quarter_deg.csv")

    def bands(step, name):
        t = g.assign(lat_south=np.floor(g.lat / step) * step).groupby(["utc_offset", "lat_south"], as_index=False)[val].sum()
        t["probability"] = t.santa_households / t.groupby("utc_offset").santa_households.transform("sum")
        t = t[t.santa_households >= 0.5]
        t[val] = t[val].round().astype("int64")
        t["probability"] = t.probability.round(6)
        t.sort_values(["utc_offset", "lat_south"], ascending=[False, False]).to_csv(os.path.join(DATA, name), index=False)
        return len(t)
    nb1 = bands(1.0, "timezone_latitude.csv")
    nb10 = bands(10.0, "timezone_latitude_10deg.csv")

    z = g.groupby("utc_offset").agg(population=("population", "sum"), believing_households=("believing_households", "sum"),
                                    santa_households=("santa_households", "sum"), santa_households_low=("santa_households_low", "sum"),
                                    santa_households_high=("santa_households_high", "sum"), q_santa=("q_santa", "sum"), r_santa=("r_santa", "sum"))
    zl = g.assign(wl=g.lat * g.santa_households, wo=g.lon * g.santa_households).groupby("utc_offset")[["wl", "wo"]].sum()
    z["mean_lat"], z["mean_lon"] = zl.wl / z.santa_households, zl.wo / z.santa_households
    top = g.groupby(["utc_offset", "tz"]).santa_households.sum().reset_index().sort_values("santa_households", ascending=False)
    z["main_zones"] = [" ".join(top[top.utc_offset == o].tz.head(3)) for o in z.index]
    z["share"] = z.santa_households / z.santa_households.sum()
    zo = z.reset_index().sort_values("utc_offset", ascending=False)
    for col in ("population", "believing_households", "santa_households", "santa_households_low", "santa_households_high"):
        zo[col] = zo[col].round().astype("int64")
    zo[["utc_offset", "population", "believing_households", "santa_households", "santa_households_low", "santa_households_high", "share", "mean_lat", "mean_lon", "main_zones"]] \
        .round({"share": 6, "mean_lat": 2, "mean_lon": 2}).to_csv(os.path.join(DATA, "timezones.csv"), index=False)

    np.savez_compressed(os.path.join(CACHE, "physics_inputs.npz"),
                        row=g.row.values, col=g.col.values, lat=g.lat.values, lon=g.lon.values, utc_offset=g.utc_offset.values,
                        santa=g.santa_households.values, low=g.santa_households_low.values, high=g.santa_households_high.values,
                        believing=g.believing_households.values, population=g.population.values,
                        q=g.q_santa.values, r=g.r_santa.values, iso3=g.iso3.values.astype("U3"))

    tot = c[["believing_households", "santa_households", "santa_households_low", "santa_households_high"]].sum()
    log(f"\nworld {YEAR}: {c.population_2026.sum() / 1e9:.2f} billion people, {c.children_3_8.sum() / 1e6:.0f}M children aged 3-8 "
        f"in {tot.believing_households / 1e6:.0f}M households")
    log(f"Santa households: {tot.santa_households / 1e6:.1f}M (range {tot.santa_households_low / 1e6:.1f}M - {tot.santa_households_high / 1e6:.1f}M) "
        f"across {len(z)} UTC offsets")
    log(f"cells with at least one household: {n1:,} at 1 degree, {n4:,} at a quarter degree; "
        f"{nb1:,} (offset, 1-degree band) cells; {nb10:,} (offset, 10-degree band) cells")
    log(c_out[["iso3", "country", "believing_households", "santa_share", "santa_households", "evidence_grade"]].head(25).to_string(index=False))

if __name__ == "__main__":
    main()
