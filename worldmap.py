import sqlite3

import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
from matplotlib.colors import LogNorm
from mpl_toolkits.basemap import Basemap


def plot_world_map():
    conn = sqlite3.connect('santa_routes.db')
    df = pd.read_sql_query('SELECT * FROM santa_visits WHERE estimated_number_of_households > 0', conn)
    zones = pd.read_sql_query('SELECT * FROM population_in_timezone', conn)
    conn.close()

    fig = plt.figure(figsize=(14, 7.6))
    m = Basemap(projection='robin', lon_0=0, resolution='c')
    m.drawmapboundary(fill_color='#0b1230', linewidth=0)
    m.fillcontinents(color='#1b2552', lake_color='#0b1230')
    m.drawcoastlines(color='#3a4a8c', linewidth=0.4)
    m.drawcountries(color='#2c3a70', linewidth=0.3)

    df = df.sort_values('estimated_number_of_households')
    x, y = m(df['longitude'].values, df['latitude'].values)
    sc = m.scatter(x, y, c=df['estimated_number_of_households'], s=3 + np.sqrt(df['estimated_number_of_households']) / 18,
                   cmap='magma', norm=LogNorm(vmin=30, vmax=df['estimated_number_of_households'].max()),
                   alpha=0.9, linewidths=0, zorder=5)
    cb = plt.colorbar(sc, shrink=0.55, pad=0.02)
    cb.set_label('Santa-believing households per 1° cell')
    total = zones['total_households'].sum()
    plt.title(f'Where Santa has to be: {total / 1e6:.0f} million households, Christmas 2026')

if __name__ == "__main__":
    plot_world_map()
    plt.savefig('worldmap.png', dpi=110, bbox_inches='tight')
