#!/usr/bin/env python3
"""What Santa would have to endure: as a particle, and as a wave.

Reads cache/physics_inputs.npz (written by santa_households.py) and writes data/physics.json.

PARTICLE. A classical Santa visits every household on the list, one after another. He may be
in a time zone only while its children are asleep (local NIGHT_START to NIGHT_END). Between
two households d metres apart he starts and ends at rest, so the gentlest possible hop taking
time t is "accelerate for half, brake for half": a = 4 d / t^2. Sharing the available time
between hops in the best possible way, the peak acceleration cannot be lower than

    a_min = ( 2 * sum(sqrt(d)) / T )^2

and that has to hold for every run of consecutive time zones, with T the time between the
first of them going to bed and the last of them waking up. Every hop is at least as long as
the distance from a household to its nearest neighbour, so sum(sqrt(d)) is bounded below
using the 1 km population grid (households scattered at random within each square kilometre:
E[sqrt(nearest-neighbour distance)] = Gamma(5/4) (pi rho)^(-1/4)). No time at all is allowed
for chimneys, mince pies or reindeer. Everything is therefore a lower bound.

WAVE. A quantum Santa has no route. His state is spread over every household whose night is
in progress, with probability proportional to the number of households (the "wave function"
tables in data/). The only thing that moves is that probability. By Ehrenfest's theorem the
average force on him is his mass times the acceleration of his average position, so that is
the acceleration reported for the wave.
"""
import json, math, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
NIGHT_START, NIGHT_END = 22.0, 6.0          # local clock hours: asleep by ten, up at six
G0 = 9.80665
EARTH_R = 6_371_008.8                       # m
SANTA_KG = 100.0
BHH = 0.7124                                # tour length through n random points in area A: 0.7124 sqrt(n A)
NN_SQRT = math.gamma(1.25) * math.pi ** -0.25   # E[sqrt(nearest-neighbour distance)] * rho^(1/4) = 0.6808

def window_bound(offsets, S, night_s):
    """Smallest peak acceleration for which every run of consecutive zones fits in its night."""
    order = np.argsort(-offsets)                              # east to west
    off, s = offsets[order], S[order]
    best = (0.0, None)
    csum = np.concatenate([[0.0], np.cumsum(s)])
    for i in range(len(off)):
        for j in range(i, len(off)):
            T = night_s + (off[i] - off[j]) * 3600.0
            a = (2.0 * (csum[j + 1] - csum[i]) / T) ** 2
            if a > best[0]:
                best = (a, (float(off[i]), float(off[j]), T))
    return best

def main():
    d = np.load(os.path.join(HERE, "cache", "physics_inputs.npz"))
    off, n, lat, lon = d["utc_offset"], d["santa"], d["lat"], d["lon"]
    night_s = ((NIGHT_END - NIGHT_START) % 24) * 3600.0
    zones = np.unique(off)
    N = float(n.sum())
    out = {"assumptions": {"night_start_local": NIGHT_START, "night_end_local": NIGHT_END, "santa_mass_kg": SANTA_KG,
                           "dwell_time_per_household_s": 0.0}}

    # ----------------------------------------------------------------- particle
    S_zone = np.array([NN_SQRT * d["q"][off == z].sum() * math.sqrt(1000.0) for z in zones])      # sum sqrt(d), in sqrt(m)
    N_zone = np.array([n[off == z].sum() for z in zones])
    live = N_zone > 0.5
    first, last = zones[live].max(), zones[live].min()
    T_total = night_s + (first - last) * 3600.0
    route_m = BHH * d["r"].sum() * 1000.0
    a_all = (2.0 * S_zone.sum() / T_total) ** 2
    a_min, (zi, zj, T_bind) = window_bound(zones[live], S_zone[live], night_s)
    mean_sqrt_d = S_zone.sum() / N
    typical_hop = mean_sqrt_d ** 2                              # the hop whose sqrt equals the mean sqrt
    v_peak = math.sqrt(a_min * typical_hop)
    out["particle"] = {
        "households": round(N),
        "first_zone_utc_offset": float(first), "last_zone_utc_offset": float(last),
        "hours_available": T_total / 3600.0,
        "average_time_per_household_ms": 1000.0 * T_total / N,
        "households_per_second": N / T_total,
        "shortest_route_km": route_m / 1000.0,
        "average_speed_km_per_s": route_m / 1000.0 / T_total,
        "typical_hop_m": typical_hop,
        "min_peak_acceleration_m_s2": a_min,
        "min_peak_acceleration_g": a_min / G0,
        "binding_run_of_zones": {"from_utc_offset": zi, "to_utc_offset": zj, "hours": T_bind / 3600.0},
        "min_peak_acceleration_g_ignoring_time_zones": a_all / G0,
        "peak_speed_on_typical_hop_km_per_s": v_peak / 1000.0,
        "peak_speed_fraction_of_light": v_peak / 299_792_458.0,
        "force_on_santa_newtons": SANTA_KG * a_min,
        "kinetic_energy_spent_joules": SANTA_KG * a_min * route_m,   # accelerate and brake on every hop, no recovery
    }

    # ----------------------------------------------------------------- wave
    lgam = math.lgamma(N + 1.0)
    rad = np.radians
    xyz = np.c_[np.cos(rad(lat)) * np.cos(rad(lon)), np.cos(rad(lat)) * np.sin(rad(lon)), np.sin(rad(lat))] * EARTH_R
    R_zone = np.array([(xyz[off == z] * n[off == z, None]).sum(0) / max(n[off == z].sum(), 1e-9) for z in zones])
    t = np.arange(0.0, T_total + 1.0, 20.0)                     # seconds since the first zone's bedtime
    opens = (first - zones) * 3600.0
    tau = (t[:, None] - opens[None, :]) / night_s
    w = np.where((tau > 0) & (tau < 1), np.sin(np.pi * np.clip(tau, 0, 1)) ** 2, 0.0) * N_zone[None, :]   # each night fades in and out
    tot = w.sum(1)
    ok = tot > 1e-6 * tot.max()
    mean_pos = (w[ok] @ R_zone) / tot[ok, None]
    vel = np.gradient(mean_pos, t[ok], axis=0)
    acc = np.gradient(vel, t[ok], axis=0)
    speed, amag = np.linalg.norm(vel, axis=1), np.linalg.norm(acc, axis=1)
    # Judge the motion while Santa's list is actually in play: between the moments when 1% and 99%
    # of the night's deliveries are done. (Before that the only open zones are a few Pacific atolls,
    # and the average position lurches from one to the next as each wakes.)
    mass = tot[ok]
    done = np.cumsum(mass) / mass.sum()
    core = (done > 0.01) & (done < 0.99)
    wmean = lambda v: float((v[core] * mass[core]).sum() / mass[core].sum())
    out["wave"] = {
        "delivery_orders_log10": lgam / math.log(10.0),
        "delivery_orders_digits": math.floor(lgam / math.log(10.0)) + 1,
        "typical_acceleration_of_mean_position_g": math.sqrt(wmean(amag ** 2)) / G0,        # rms, weighted by deliveries under way
        "peak_acceleration_of_mean_position_m_s2": float(amag[core].max()),
        "peak_acceleration_of_mean_position_g": float(amag[core].max() / G0),
        "typical_speed_of_mean_position_km_per_h": wmean(speed) * 3.6,
        "peak_speed_of_mean_position_km_per_h": float(speed[core].max() * 3.6),
        "particle_to_wave_acceleration_ratio": a_min / (math.sqrt(wmean(amag ** 2))),
        "hours_between_1_and_99_percent": float((t[ok][core][-1] - t[ok][core][0]) / 3600.0),
    }

    # ----------------------------------------------------------------- why it would not last
    kT = 1.380649e-23 * 273.15
    n_air = 101_325.0 / kT                                      # molecules per m^3 at 0 C, 1 atm
    m_air = 28.96 * 1.66053907e-27
    v_air = math.sqrt(8 * kT / (math.pi * m_air))
    hits = 0.25 * n_air * v_air * 2.0                           # collisions per second on a 2 m^2 Santa
    out["decoherence"] = {
        "air_molecule_collisions_per_second": hits,
        "coherence_time_in_air_s": 1.0 / hits,
        "de_broglie_wavelength_at_peak_speed_m": 6.62607015e-34 / (SANTA_KG * v_peak),
        "santa_mass_in_daltons": SANTA_KG / 1.66053907e-27,
    }
    # ----------------------------------------------------------------- could he just hurry?
    # Finish one whole time zone, classically, inside the coherence time. Same bound as above.
    tau = 1.0 / hits
    busiest = int(np.argmax(N_zone))
    a_hurry = (2.0 * S_zone[busiest] / tau) ** 2
    out["hurry"] = {
        "zone_utc_offset": float(zones[busiest]), "households": round(float(N_zone[busiest])),
        "time_allowed_s": tau,
        "newtonian_acceleration_g": a_hurry / G0,
        "newtonian_acceleration_log10_g": math.log10(a_hurry / G0),
        "speed_needed_on_typical_hop_in_units_of_c": typical_hop / tau / 299_792_458.0,
        "distance_light_travels_m": 299_792_458.0 * tau,
        "proton_diameters_light_travels": 299_792_458.0 * tau / 1.68e-15,       # proton charge radius 0.84 fm
    }
    out["zones"] = [{"utc_offset": float(z), "households": round(float(nz)), "sum_sqrt_hop_sqrt_m": float(s)}
                    for z, nz, s in sorted(zip(zones, N_zone, S_zone), reverse=True)]

    os.makedirs(os.path.join(HERE, "data"), exist_ok=True)
    with open(os.path.join(HERE, "data", "physics.json"), "w") as f:
        json.dump(out, f, indent=1)

    p, q, dc = out["particle"], out["wave"], out["decoherence"]
    print(f"""Santa as a particle (lower bounds)
  households                 {p['households']:,}
  night                      {NIGHT_START:.0f}:00 to {NIGHT_END:.0f}:00 local, UTC{first:+g} first, UTC{last:+g} last: {p['hours_available']:.0f} hours
  time per household         {p['average_time_per_household_ms']:.2f} ms  ({p['households_per_second']:,.0f} per second)
  shortest route             {p['shortest_route_km'] / 1e6:.1f} million km, average {p['average_speed_km_per_s']:.0f} km/s
  typical hop                {p['typical_hop_m']:.0f} m
  peak acceleration          at least {p['min_peak_acceleration_m_s2']:.2e} m/s^2 = {p['min_peak_acceleration_g']:.2e} g
                             (set by UTC{zi:+g} to UTC{zj:+g}, {T_bind / 3600:.0f} h; ignoring time zones: {p['min_peak_acceleration_g_ignoring_time_zones']:.2e} g)
  peak speed on that hop     {p['peak_speed_on_typical_hop_km_per_s']:.0f} km/s  ({100 * p['peak_speed_fraction_of_light']:.2f}% of light speed)
  force on a {SANTA_KG:.0f} kg Santa    {p['force_on_santa_newtons']:.2e} N
  energy, start-stop         {p['kinetic_energy_spent_joules']:.2e} J
Santa as a wave
  possible delivery orders   a number with {q['delivery_orders_digits']:,} digits
  mean position moves at     about {q['typical_speed_of_mean_position_km_per_h']:,.0f} km/h (peak {q['peak_speed_of_mean_position_km_per_h']:,.0f})
  its acceleration           about {q['typical_acceleration_of_mean_position_g']:.3f} g, never more than {q['peak_acceleration_of_mean_position_g']:.2f} g
                             (over the {q['hours_between_1_and_99_percent']:.0f} hours in which the middle 98% of deliveries happen)
  particle / wave            {q['particle_to_wave_acceleration_ratio']:.1e}
Why it would not last
  air molecules hitting him  {dc['air_molecule_collisions_per_second']:.1e} per second, so coherence survives about {dc['coherence_time_in_air_s']:.0e} s
  de Broglie wavelength      {dc['de_broglie_wavelength_at_peak_speed_m']:.1e} m at peak speed
Could he hurry instead?
  UTC{out['hurry']['zone_utc_offset']:+g} ({out['hurry']['households']:,} households) inside {tau:.1e} s: 10^{out['hurry']['newtonian_acceleration_log10_g']:.0f} g by Newton's laws,
  at {out['hurry']['speed_needed_on_typical_hop_in_units_of_c']:.0e} times the speed of light; light itself covers {out['hurry']['distance_light_travels_m']:.0e} m in that time,
  1/{1 / out['hurry']['proton_diameters_light_travels']:,.0f} of the width of a proton""")

if __name__ == "__main__":
    main()
