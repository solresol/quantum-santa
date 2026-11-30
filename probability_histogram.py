import sqlite3

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd


def offset_name(offset):
    hours, minutes = divmod(round(abs(offset) * 60), 60)
    return f"UTC{'+' if offset >= 0 else '−'}{hours}" + (f":{minutes:02d}" if minutes else "")


def plot_probability_histogram():
    conn = sqlite3.connect('santa_routes.db')
    df = pd.read_sql_query('SELECT timezone_offset, latitude, probability_density FROM probability_density_in_timezone', conn)
    totals = pd.read_sql_query('SELECT * FROM population_in_timezone', conn).set_index('timezone_offset').total_households
    conn.close()

    offsets = [o for o in sorted(df['timezone_offset'].unique(), reverse=True) if totals[o] >= 1000]   # east to west: the order midnight arrives
    ncols = 8
    nrows = int(np.ceil(len(offsets) / ncols))
    fig, axes = plt.subplots(nrows=nrows, ncols=ncols, figsize=(2.3 * ncols, 3.6 * nrows), sharex=False, sharey=True)
    for ax in axes.flat:
        ax.axis('off')
    for ax, offset in zip(axes.flat, offsets):
        subset = df[df['timezone_offset'] == offset]
        ax.axis('on')
        ax.barh(subset['latitude'], subset['probability_density'], height=1.0, color='#1f9e89')
        ax.set_title(f"{offset_name(offset)}\n{totals[offset] / 1e6:.2f}M households", fontsize=9)
        ax.set_ylim(-60, 75)
        ax.axhline(0, color='0.7', linewidth=0.5)
        ax.tick_params(labelsize=7)
        ax.set_xticks([])
        for side in ('top', 'right', 'bottom'):
            ax.spines[side].set_visible(False)
    for row in axes:
        row[0].set_ylabel('Latitude')
    fig.suptitle("Santa's wave function, zone by zone: probability of finding him at each latitude when that zone's night comes", fontsize=12)
    plt.tight_layout(rect=(0, 0, 1, 0.97))
    plt.savefig('probability_histogram.png', dpi=80)

if __name__ == "__main__":
    plot_probability_histogram()
