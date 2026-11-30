#!/usr/bin/env python3
"""How many households share Santa's children?

The UN gives us the number of children aged 3 to 8 in every country, but Santa stops at
households, not children. Siblings are born a few years apart, so a household with one
believer quite often has two. This module estimates

    k = (believing-age children) / (households with at least one believing-age child)

as a function of nbar, the average number of under-15s in households that have any
(published per country in the UN Household Size and Composition database).

Model: a sibship of 1 + Poisson(lam) children, births separated by MIN_GAP + Gamma(2, GAP_SCALE)
years (mean 2.5 years, a typical birth interval), seen at a random moment while at least one
child is under 15. lam is swept to cover every observed nbar, which gives k as a curve in nbar:
about 1.3 where one-child families dominate, about 1.9 in the highest-fertility countries.

Check: for the United States (nbar 1.70 in 2026) the model gives 1.41 children under six per
family that has any; the 2024 American Community Survey (tables B09002 and B11003) counts
18.98 million own children under six in 13.52 million families, 1.40.

Sensitivity: moving the mean spacing between 2.0 and 3.1 years moves k by about 5% either way.
That is small beside the uncertainty in who keeps a Santa tradition, and it is folded into the
low/high range in santa_households.py.
"""
import numpy as np

MIN_GAP, GAP_SCALE = 0.8, 0.85        # years; mean spacing = MIN_GAP + 2 * GAP_SCALE = 2.5
BELIEF_AGES = (3, 9)                  # believes from the 3rd birthday until the 9th

def simulate(lam, window=BELIEF_AGES, n=300_000, seed=12345, gap_scale=GAP_SCALE):
    rng = np.random.default_rng(seed)
    size = 1 + rng.poisson(lam, n)
    m = size.max()
    gaps = MIN_GAP + rng.gamma(2.0, gap_scale, (n, m))
    births = np.concatenate([np.zeros((n, 1)), np.cumsum(gaps[:, :m - 1], axis=1)], axis=1)
    exists = np.arange(m)[None, :] < size[:, None]
    last = np.where(exists, births, -1.0).max(axis=1)
    span = last + 15.0                                    # years with a child under 15
    age = (rng.uniform(0, 1, n) * span)[:, None] - births
    age[~exists] = -1.0
    u15 = ((age >= 0) & (age < 15)).sum(1)
    inwin = ((age >= window[0]) & (age < window[1])).sum(1)
    w = span * (u15 > 0)                                  # a cross-section sees long-lived families more often
    nbar = (w * u15).sum() / w.sum()
    k = (w * inwin).sum() / (w * (inwin > 0)).sum()
    return nbar, k

_LAMS = np.concatenate([np.linspace(0.02, 2.0, 23), np.linspace(2.25, 8.0, 16)])
_TABLES = {}
def table(window=BELIEF_AGES):
    if window not in _TABLES:
        pts = sorted(simulate(l, window=window) for l in _LAMS)
        _TABLES[window] = (np.array([p[0] for p in pts]), np.array([p[1] for p in pts]))
    return _TABLES[window]

def children_per_believing_household(nbar, window=BELIEF_AGES):
    """k for a belief window (default ages 3-8), by interpolation in the simulated table (clamped at its ends)."""
    x, y = table(window)
    return np.interp(nbar, x, y)

if __name__ == "__main__":
    x, y = table()
    print("nbar (under-15s per household with any)  ->  believers per believing household")
    for nb in (1.2, 1.4, 1.6, 1.8, 2.0, 2.5, 3.0, 3.5):
        print(f"   {nb:4.1f}   {children_per_believing_household(nb):.3f}")
