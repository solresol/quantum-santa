#!/usr/bin/env python3
"""Narration: one ElevenLabs take for the whole script (natural flow), with
character timestamps. Pauses between segments are then re-spaced to the gaps in
script.json, and word timings are written to web/timing.js so the animation and
captions follow the voice exactly. Output: audio/narration.flac.

Auth: the session proxy injects the real key; any placeholder header value works.
Usage: tts.py [--seed N] [--take NAME] [--speed X] [--dir short]
"""
import argparse, base64, json, os, re, subprocess, sys, urllib.request
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 44100
API = "https://api.elevenlabs.io"
KEY = os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")

ap = argparse.ArgumentParser()
ap.add_argument("--seed", type=int, default=7)
ap.add_argument("--take", default="take")
ap.add_argument("--speed", type=float, default=None)
ap.add_argument("--tempo", type=float, default=1.0, help="pitch-preserving speed-up applied to the take")
ap.add_argument("--reuse", action="store_true", help="reuse the saved raw API response")
ap.add_argument("--lead", type=float, default=0.45, help="silence before the first word")
ap.add_argument("--tail", type=float, default=4.2, help="seconds held after the last word")
ap.add_argument("--dir", default="", help="edition folder holding script.json, audio/, web/ and build/ (e.g. short)")
args = ap.parse_args()
BASE = os.path.join(HERE, args.dir)

script = json.load(open(os.path.join(BASE, "script.json")))
segs = script["segments"]
SEP = "\n\n"
full = SEP.join(s["text"] for s in segs)

raw_path = os.path.join(BASE, "build", f"{args.take}.json")
os.makedirs(os.path.dirname(raw_path), exist_ok=True)
if not (args.reuse and os.path.exists(raw_path)):
    body = {"text": full, "model_id": script["model_id"], "seed": args.seed}
    settings = dict(script.get("voice_settings") or {})
    if args.speed:
        settings["speed"] = args.speed
    if settings:
        body["voice_settings"] = settings
    req = urllib.request.Request(
        f"{API}/v1/text-to-speech/{script['voice_id']}/with-timestamps?output_format=pcm_44100",
        data=json.dumps(body).encode(),
        headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        open(raw_path, "wb").write(r.read())
resp = json.load(open(raw_path))
pcm = np.frombuffer(base64.b64decode(resp["audio_base64"]), dtype="<i2").astype(np.float32) / 32768.0
al = resp["alignment"]
chars, cs, ce = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
assert "".join(chars) == full, "alignment text differs from script text"
if abs(args.tempo - 1.0) > 1e-6:      # tighten delivery without changing pitch
    flt = f"rubberband=tempo={args.tempo}:pitchq=quality:formant=preserved" if os.environ.get("USE_RUBBERBAND", "1") == "1" else f"atempo={args.tempo}"
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", flt,
                        "-f", "f32le", "-ar", str(SR), "-ac", "1", "-"], input=pcm.tobytes(), capture_output=True, check=True)
    n_before = len(pcm); pcm = np.frombuffer(r.stdout, dtype="<f4").copy()
    k = (len(pcm) / n_before)             # actual stretch factor
    cs = [t * k for t in cs]; ce = [t * k for t in ce]
print(f"raw take: {len(pcm)/SR:.2f}s, {len(full)} chars, {len(full.split())} words")

# --- locate segments and words in the raw audio
pos, seg_info = 0, []
for s in segs:
    a = full.index(s["text"], pos); b = a + len(s["text"]); pos = b
    words = []
    for m in re.finditer(r"\S+", s["text"]):
        words.append({"w": m.group(0), "s": cs[a + m.start()], "e": ce[a + m.end() - 1]})
    seg_info.append({"id": s["id"], "gap": s["gap"], "s": cs[a], "e": ce[b - 1], "words": words})

# --- clean the pauses: between segments keep only a short tail and lead-in, so breaths and
# stray mouth sounds in the gaps (the model sometimes adds an "mm") do not survive
TAIL, LEAD, EDGE = 0.12, 0.04, int(0.012 * SR)
pcm = pcm.copy()
for prev, nxt in zip(seg_info, seg_info[1:]):
    a, b = int((prev["e"] + TAIL) * SR), int((nxt["s"] - LEAD) * SR)
    if b - a > 2 * EDGE:
        pcm[a:a + EDGE] *= np.linspace(1, 0, EDGE); pcm[b - EDGE:b] *= np.linspace(0, 1, EDGE); pcm[a + EDGE:b - EDGE] = 0.0

# --- re-space the pauses between segments
KEEP = 0.13          # audio always kept either side of a cut (protects word tails / onsets)
FADE = int(0.008 * SR)
out, offsets, cursor = [], [], 0          # cursor: raw sample index consumed so far
t_shift = args.lead - seg_info[0]["s"]    # new_time = raw_time + shift
lead_samples = int(round(max(0.0, args.lead - seg_info[0]["s"]) * SR))
start_raw = int(round(max(0.0, seg_info[0]["s"] - args.lead) * SR))
out.append(np.zeros(lead_samples, np.float32)); cursor = start_raw
def faded(x, fin=True, fout=True):
    x = x.copy(); n = min(FADE, len(x) // 2)
    if n > 0:
        if fin: x[:n] *= np.linspace(0, 1, n)
        if fout: x[-n:] *= np.linspace(1, 0, n)
    return x
for i, si in enumerate(seg_info):
    offsets.append(t_shift)
    if i == len(seg_info) - 1:
        end = min(len(pcm), int(round((si["e"] + 0.6) * SR)))
        out.append(faded(pcm[cursor:end], fin=i > 0)); break
    nxt = seg_info[i + 1]
    g = nxt["s"] - si["e"]; want = si["gap"]
    mid = si["e"] + g / 2
    if g > want:                                   # shorten: drop the middle of the pause
        drop = max(0.0, min(g - want, g - 2 * KEEP))
        a, b = mid - drop / 2, mid + drop / 2
        out.append(faded(pcm[cursor:int(round(a * SR))], fin=i > 0))
        cursor = int(round(b * SR)); t_shift -= drop
    else:                                          # lengthen: insert silence mid-pause
        add = want - g
        out.append(faded(pcm[cursor:int(round(mid * SR))], fin=i > 0))
        out.append(np.zeros(int(round(add * SR)), np.float32))
        cursor = int(round(mid * SR)); t_shift += add
    print(f"  {si['id']:<10} natural gap {g:5.2f}s -> {nxt['s'] + t_shift - (si['e'] + offsets[i]):5.2f}s")
audio = np.concatenate(out)
speech_end = seg_info[-1]["e"] + offsets[-1]
total = speech_end + args.tail
audio = np.concatenate([audio, np.zeros(max(0, int(round(total * SR)) - len(audio)), np.float32)])[: int(round(total * SR))]

out_path = os.path.join(BASE, "audio", "narration.flac")
os.makedirs(os.path.dirname(out_path), exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                "-c:a", "flac", "-sample_fmt", "s16", out_path], input=audio.tobytes(), check=True)

timing = {"total": round(total, 3), "speechEnd": round(speech_end, 3), "segments": []}
for si, off in zip(seg_info, offsets):
    timing["segments"].append({
        "id": si["id"], "s": round(si["s"] + off, 3), "e": round(si["e"] + off, 3),
        "words": [{"w": w["w"], "s": round(w["s"] + off, 3), "e": round(w["e"] + off, 3)} for w in si["words"]]})
with open(os.path.join(BASE, "web", "timing.js"), "w") as f:
    f.write("window.TIMING = " + json.dumps(timing, ensure_ascii=False) + ";\n")
json.dump(timing, open(os.path.join(BASE, "audio", "timing.json"), "w"), indent=1)
print(f"narration.flac: speech ends {speech_end:.2f}s, video length {total:.2f}s")
for s in timing["segments"]:
    print(f"  {s['s']:7.2f} - {s['e']:7.2f}  {s['id']:<10} ({s['e']-s['s']:.1f}s, {len(s['words'])} words)")
