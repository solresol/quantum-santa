#!/usr/bin/env python3
"""Final audio mix: narration (levelled), score ducked under the voice using the
word timings, and a few quiet sound effects placed on visual cues. -> audio/mix.wav"""
import json, os, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(os.path.join(HERE, "audio", "timing.json")))
SEG = {s["id"]: s for s in T["segments"]}
TOTAL = T["total"]; N = int(round(TOTAL * SR))
norm = lambda s: "".join(ch for ch in s.lower() if ch.isalnum() or ch == "'")
def wt(seg, word, nth=0, edge="s"):
    return [w for w in SEG[seg]["words"] if norm(w["w"]) == norm(word)][nth][edge]

def load(path, extra=()):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, *extra, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype="<f4").reshape(-1, 2).copy()
def lufs(x):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128", "-f", "null", "-"],
                       input=x.astype("<f4").tobytes(), capture_output=True)
    return float([l for l in r.stderr.decode().splitlines() if l.strip().startswith("I:")][-1].split()[1])
db = lambda d: 10 ** (d / 20)
def fit(x):
    return np.concatenate([x, np.zeros((max(0, N - len(x)), 2), np.float32)])[:N]

# --- narration: gentle compression, then to -16 LUFS
voice = fit(load(os.path.join(HERE, "audio", "narration.flac"),
                 ["-af", "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=1"]))
voice *= db(-16.0 - lufs(voice))

# --- score: sits well under the voice, comes up when nobody is speaking
music = fit(load(os.path.join(HERE, "audio", "music.mp3")))
music *= db(-26.0 - lufs(music))
speaking = np.zeros(N, np.float32)
for s in T["segments"]:
    for w in s["words"]:
        speaking[int(max(0, w["s"] - 0.12) * SR): int((w["e"] + 0.22) * SR)] = 1
k = int(0.35 * SR); win = np.hanning(k); win /= win.sum()
speaking = np.convolve(speaking, win, mode="same")
duck = db(-7.0 * speaking)                                  # -7 dB under speech
t = np.arange(N) / SR
swell = db(3.0 * np.clip((t - T["speechEnd"]) / 0.8, 0, 1))  # the score takes over on the end card
fade = np.clip(t / 0.25, 0, 1) * np.clip((TOTAL - t) / 1.6, 0, 1)
music *= (duck * swell * fade)[:, None]

# --- sound effects: (file, cue time, peak level dB, align-to-onset)
zero = wt("midnight", "midnight", 0, "e") + 0.12
cues = [
    ("tick", zero - 2, -21, True), ("tick", zero - 1, -21, True), ("chime", zero, -17, True),
    ("impact", wt("midnight", "instant") - 0.9, -17, False),
    ("bloom", wt("wave", "wave") - 0.15, -18, False),
    ("typing", SEG["llm"]["s"] + 0.1, -24, False),
    ("thump", wt("llm", "Seven"), -13, True),
    ("sparkle", wt("makefile", "The", 1) - 0.1, -22, False),
    ("thump", wt("errors", "uninhabited") + 0.25, -14, True),
    ("thump", wt("errors", "zero", 0), -13, True), ("thump", wt("errors", "zero", 1), -13, True),
    ("boom", wt("superpos", "Santa"), -12, True),
    ("chime", wt("insight", "model", 1), -19, True),
    ("bells", SEG["outro"]["s"] - 0.1, -19, False),
]
fx = np.zeros((N, 2), np.float32)
cache = {}
for name, at, level, onset in cues:
    if name not in cache:
        x = load(os.path.join(HERE, "audio", "sfx", name + ".mp3"))
        peak = np.abs(x).max()
        first = int(np.argmax(np.abs(x).max(axis=1) > peak * 0.12))      # where the sound really starts
        n = min(len(x), int(0.6 * SR)); x[-n:] *= np.linspace(1, 0, n)[:, None] ** 2
        cache[name] = (x / peak, first)
    x, first = cache[name]
    i0 = int(round(at * SR)) - (first if onset else 0)
    a, b = max(0, i0), min(N, i0 + len(x))
    if b > a: fx[a:b] += x[a - i0:b - i0] * db(level)

mix = voice + music + fx
out = os.path.join(HERE, "audio", "mix.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-af", "alimiter=limit=0.84:attack=5:release=60:level=disabled", "-c:a", "pcm_s16le", out],
               input=mix.astype("<f4").tobytes(), check=True)
print(f"voice {lufs(voice):.1f} LUFS | music bed {lufs(music):.1f} LUFS | fx {lufs(fx):.1f} LUFS | mix {lufs(load(out)):.1f} LUFS, {TOTAL:.2f}s")
print("cues:", ", ".join(f"{n}@{a:.2f}" for n, a, *_ in cues))
