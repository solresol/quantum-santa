#!/usr/bin/env python3
"""How wrong was the language model?

Lines up the 720 llama3.3 answers (legacy/llama3.3/outputs) against the data-driven census on
the same grid: UTC offset x ten-degree latitude band. Writes data/llm_vs_data.csv.
"""
import json, os, re
import numpy as np
import pandas as pd

HERE = os.path.dirname(os.path.abspath(__file__))
LEGACY = os.path.join(HERE, "legacy", "llama3.3", "outputs")

def band(lat_south):
    a, b = lat_south, lat_south + 10
    f = lambda v: f"{abs(v):.0f}{'N' if v > 0 else 'S' if v < 0 else ''}"
    return f"{f(a)} to {f(b)}"

def main():
    rows = []
    for fn in os.listdir(LEGACY):
        m = re.match(r"population-estimate,([^,]+),(-?\d+)\.json$", fn)
        d = json.load(open(os.path.join(LEGACY, fn)))
        rows.append({"utc_offset": float(m.group(1)), "lat_south": int(m.group(2)) - 5.0,
                     "llama_households": int(d["estimated_number_of_households"]),
                     "llama_cities": "; ".join(d.get("major_cities") or [])})
    llm = pd.DataFrame(rows)
    real = pd.read_csv(os.path.join(HERE, "data", "timezone_latitude_10deg.csv"))[["utc_offset", "lat_south", "santa_households"]]
    t = llm.merge(real, on=["utc_offset", "lat_south"], how="outer")
    t["zone_exists_at_christmas"] = t.utc_offset.isin(set(real.utc_offset))
    t["zone_asked_of_llama"] = t.utc_offset.isin(set(llm.utc_offset))
    t[["llama_households", "santa_households"]] = t[["llama_households", "santa_households"]].fillna(0).astype("int64")
    t["llama_cities"] = t.llama_cities.fillna("")
    t["band"] = t.lat_south.map(band)
    t = t.sort_values(["utc_offset", "lat_south"], ascending=[False, False])
    t[["utc_offset", "band", "lat_south", "llama_households", "santa_households", "zone_exists_at_christmas", "zone_asked_of_llama", "llama_cities"]] \
        .rename(columns={"santa_households": "data_households"}).to_csv(os.path.join(HERE, "data", "llm_vs_data.csv"), index=False)

    both = t[t.zone_asked_of_llama]
    x, y = both.llama_households.values.astype(float), both.santa_households.values.astype(float)
    rank = lambda v: pd.Series(v).rank().values
    print(f"llama3.3 total {x.sum() / 1e6:.1f}M   data total {t.santa_households.sum() / 1e6:.1f}M")
    print(f"cell-by-cell correlation: Pearson {np.corrcoef(x, y)[0, 1]:.2f}, Spearman {np.corrcoef(rank(x), rank(y))[0, 1]:.2f}")
    print(f"households the model put in cells where the data has none (fewer than 1,000): {x[y < 1000].sum() / 1e6:.1f}M")
    print(f"households in the data that sit in cells the model called empty: {t.santa_households[t.llama_households == 0].sum() / 1e6:.1f}M")
    invented = sorted(set(llm.utc_offset) - set(real.utc_offset)); missed = sorted(set(real.utc_offset) - set(llm.utc_offset))
    print(f"offsets asked about that have no believing households (or do not exist) at Christmas: {invented}")
    print(f"real Christmas offsets never asked about: {missed}")
    worst = t.assign(err=(t.llama_households - t.santa_households).abs()).sort_values("err", ascending=False).head(12)
    print(worst[["utc_offset", "band", "llama_households", "santa_households", "llama_cities"]].to_string(index=False))

if __name__ == "__main__":
    main()
