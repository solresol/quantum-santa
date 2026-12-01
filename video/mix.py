#!/usr/bin/env python3
"""Final audio mix: narration (levelled), score ducked under the voice using the
word timings, and a few quiet sound effects placed on visual cues. -> audio/mix.wav"""
import json, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
EDITION = sys.argv[sys.argv.index("--dir") + 1] if "--dir" in sys.argv else ""      # "short" for the vertical cut
BASE = os.path.join(HERE, EDITION)
# phones are louder rooms than desks: the short runs a little hotter, with the score ducked further
VOICE_LUFS, MUSIC_LUFS, DUCK_DB = (-14.0, -21.5, -8.0) if EDITION == "short" else (-16.0, -26.0, -7.0)
LIMIT = 0.76 if EDITION == "short" else 0.84          # ceiling before encoding; the short has a splat in it
SR = 48000
T = json.load(open(os.path.join(BASE, "audio", "timing.json")))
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
voice = fit(load(os.path.join(BASE, "audio", "narration.flac"),
                 ["-af", "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=1"]))
voice *= db(VOICE_LUFS - lufs(voice))

# --- score: sits well under the voice, comes up when nobody is speaking
music = fit(load(os.path.join(BASE, "audio", "music.mp3")))
music *= db(MUSIC_LUFS - lufs(music))
speaking = np.zeros(N, np.float32)
for s in T["segments"]:
    for w in s["words"]:
        speaking[int(max(0, w["s"] - 0.12) * SR): int((w["e"] + 0.22) * SR)] = 1
k = int(0.35 * SR); win = np.hanning(k); win /= win.sum()
speaking = np.convolve(speaking, win, mode="same")
duck = db(DUCK_DB * speaking)                               # under speech
t = np.arange(N) / SR
swell = db(3.0 * np.clip((t - T["speechEnd"]) / 0.8, 0, 1))  # the score takes over on the end card
fade = np.clip(t / 0.25, 0, 1) * np.clip((TOTAL - t) / 1.6, 0, 1)
music *= (duck * swell * fade)[:, None]

# --- sound effects: (file, cue time, peak level dB, align-to-onset)
cues = [] if EDITION == "short" else [
    ("boom", wt("hook2", "twenty-four"), -14, True), ("bloom", wt("hook2", "wave") - 0.15, -19, False),
    ("sparkle", wt("census", "evidence"), -24, False), ("chime", wt("count", "sixty-five"), -19, True),
    ("impact", wt("hops", "twenty-four") - 0.9, -18, False),
    ("thump", wt("gforce", "bullet") + 0.3, -15, True), ("thump", wt("gforce", "ultracentrifuge") + 0.3, -15, True), ("thump", wt("gforce", "Santa") + 0.3, -12, True),
    ("bloom", wt("rule", "interfere") - 0.2, -19, False), ("chime", wt("order", "did", 1), -19, True),
    ("sparkle", wt("scale", "does") - 0.1, -23, False),
    ("thump", wt("copen", "exactly"), -15, True),
    ("bloom", wt("psi", "Santa's") - 0.2, -19, False),
    ("thump", wt("catch", "last"), -14, True), ("boom", wt("hurry", "ten"), -15, True), ("boom", wt("record", "three"), -14, True),
    ("bells", SEG["outro"]["s"] - 0.1, -20, False), ("chime", wt("outro", "Don't") + 0.2, -19, True),
]
if EDITION == "short":
    splat = wt("pancake", "pancake") + 0.08
    cues = [
        ("bloom", wt("hook", "quantum") - 0.15, -17, False), ("sparkle", wt("count", "who"), -23, False), ("chime", SEG["total"]["s"] + 0.75, -18, True),
        ("impact", wt("gforce", "twenty-four") - 0.7, -17, False), ("boom", wt("gforce", "g") + 0.2, -13, True), ("thump", wt("gforce", "ninety"), -14, True),
        ("thump", splat, -11, True), ("splat", splat, -11, True), ("boing", splat + 0.32, -17, True),
        ("sparkle", wt("rule", "every") - 0.1, -22, False), ("bloom", SEG["wave"]["s"] - 0.1, -18, False),
        ("typing", wt("catch", "ten") - 0.3, -25, False), ("thump", wt("catch", "lasts") + 0.3, -13, True),
        *[("thump", wt("isolated", "Never", i), -14, True) for i in range(3)],
        ("bells", SEG["outro"]["s"] - 0.1, -19, False), ("chime", wt("outro", "Christmas", 0, "e") + 0.15, -18, True),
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
out = os.path.join(BASE, "audio", "mix.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-af", f"alimiter=limit={LIMIT}:attack=5:release=60:level=disabled", "-c:a", "pcm_s16le", out],
               input=mix.astype("<f4").tobytes(), check=True)
print(f"voice {lufs(voice):.1f} LUFS | music bed {lufs(music):.1f} LUFS | fx {lufs(fx):.1f} LUFS | mix {lufs(load(out)):.1f} LUFS, {TOTAL:.2f}s")
print("cues:", ", ".join(f"{n}@{a:.2f}" for n, a, *_ in cues))
