#!/usr/bin/env python3
"""Load the Santa census (data/*.csv) into a SQLite database, santa_routes.db.

Tables
  santa_visits   one row per (1-degree cell, UTC offset): where the households are
  countries      the per-country inputs and results
  timezones      totals per UTC offset
Views
  population_in_timezone            households per UTC offset
  probability_density_in_timezone   for each UTC offset, the probability of finding Santa in each
                                    1-degree latitude band when that zone's turn comes: the
                                    "wave function" (strictly its squared modulus)
"""
import argparse, os, sqlite3
import pandas as pd

def build(data_dir: str, db_path: str):
    cells = pd.read_csv(os.path.join(data_dir, "santa_households_1deg.csv"))
    visits = pd.DataFrame({
        "timezone_offset": cells.utc_offset,
        "latitude": cells.lat_south + 0.5,              # cell centre
        "longitude": cells.lon_west + 0.5,
        "estimated_number_of_households": cells.santa_households,
        "households_low": cells.santa_households_low,
        "households_high": cells.santa_households_high,
        "believing_age_households": cells.believing_households,
        "population": cells.population,
    })
    if os.path.exists(db_path):
        os.remove(db_path)
    conn = sqlite3.connect(db_path)
    visits.to_sql("santa_visits", conn, index=False)
    pd.read_csv(os.path.join(data_dir, "countries.csv")).to_sql("countries", conn, index=False)
    pd.read_csv(os.path.join(data_dir, "timezones.csv")).to_sql("timezones", conn, index=False)
    conn.executescript("""
        CREATE VIEW population_in_timezone AS
          SELECT timezone_offset, SUM(estimated_number_of_households) AS total_households
          FROM santa_visits GROUP BY timezone_offset;
        CREATE VIEW probability_density_in_timezone AS
          SELECT timezone_offset, latitude,
                 1.0 * SUM(estimated_number_of_households) / total_households AS probability_density
          FROM santa_visits JOIN population_in_timezone USING (timezone_offset)
          WHERE total_households > 0
          GROUP BY timezone_offset, latitude;
    """)
    conn.commit()
    n, total = conn.execute("SELECT COUNT(*), SUM(estimated_number_of_households) FROM santa_visits").fetchone()
    conn.close()
    return n, total

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data-directory", default="data")
    parser.add_argument("--output-database", default="santa_routes.db")
    args = parser.parse_args()
    n, total = build(args.data_directory, args.output_database)
    print(f"Database created successfully: {n:,} cells, {total:,} households")
