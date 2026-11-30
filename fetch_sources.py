#!/usr/bin/env python3
"""Download the public datasets the Santa census is built from into cache/ (not committed).

Nothing here is estimated or generated: these are the raw inputs.

  GHS-POP R2023A, epoch 2025, 30 arc-seconds   European Commission JRC (Schiavina et al. 2023)
  Natural Earth 10m admin-0 map units, admin-1  naturalearthdata.com (public domain)
  World Population Prospects 2024, single ages  UN DESA Population Division
  Household Size and Composition 2022           UN DESA Population Division
"""
import os, sys, urllib.request, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "cache")
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
SOURCES = {
    "ghs_pop_2025_30ss.zip": "https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_POP_GLOBE_R2023A/GHS_POP_E2025_GLOBE_R2023A_4326_30ss/V1-0/GHS_POP_E2025_GLOBE_R2023A_4326_30ss_V1_0.zip",
    "ne_10m_admin_0_map_units.zip": "https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_0_map_units.zip",
    "ne_10m_admin_1.zip": "https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_1_states_provinces.zip",
    "wpp2024_single_age.csv.gz": "https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_PopulationBySingleAgeSex_Medium_2024-2100.csv.gz",
    "un_hh_2022.xlsx": "https://www.un.org/development/desa/pd/sites/www.un.org.development.desa.pd/files/undesa_pd_2022_hh-size-composition.xlsx",
}
UNZIP = {
    "ghs_pop_2025_30ss.zip": (".", ["GHS_POP_E2025_GLOBE_R2023A_4326_30ss_V1_0.tif"]),
    "ne_10m_admin_0_map_units.zip": ("ne_mapunits", None),
    "ne_10m_admin_1.zip": ("ne_admin1", None),
}

def main():
    os.makedirs(CACHE, exist_ok=True)
    for name, url in SOURCES.items():
        path = os.path.join(CACHE, name)
        if not os.path.exists(path):
            print("downloading", name, file=sys.stderr)
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=3000) as r, open(path + ".part", "wb") as f:
                while chunk := r.read(1 << 20):
                    f.write(chunk)
            os.replace(path + ".part", path)
        if name in UNZIP:
            sub, members = UNZIP[name]
            dest = os.path.join(CACHE, sub)
            want = members or zipfile.ZipFile(path).namelist()
            if not all(os.path.exists(os.path.join(dest, m)) for m in want):
                zipfile.ZipFile(path).extractall(dest, members)
    print("sources ready in", CACHE)

if __name__ == "__main__":
    main()
