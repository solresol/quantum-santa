#!/usr/bin/env python3
"""Background score via the ElevenLabs Music API, composed in sections that follow
the video's acts (cut points come from audio/timing.json)."""
import json, os, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
EDITION = sys.argv[sys.argv.index("--dir") + 1] if "--dir" in sys.argv else ""      # "short" for the vertical cut
BASE = os.path.join(HERE, EDITION)
T = json.load(open(os.path.join(BASE, "audio", "timing.json")))
seg = {s["id"]: s for s in T["segments"]}
NEG = ["vocals", "lyrics", "singing", "choir", "heavy drums", "rock", "aggressive", "distortion", "bombastic trailer", "dubstep"]
if EDITION == "short":
    cuts = [0, seg["count"]["s"], seg["night"]["s"], seg["rule"]["s"], seg["catch"]["s"], seg["outro"]["s"], T["total"] + 1.0]
    tempo = "120 bpm"
    sections = [
        ("Hook", ["immediate bold opening hit", "low pizzicato and sleigh bells", "suspenseful celesta trill"]),
        ("The Count", ["quick playful pizzicato strings", "bright celesta counting motif", "light marimba", "tidy and precise"]),
        ("The Particle", ["driving staccato strings ostinato", "rising tension", "frantic but comic", "pizzicato bass"]),
        ("The Wave", ["mysterious and spacious", "shimmering celesta and harp arpeggios", "soft sustained strings", "sense of wonder"]),
        ("The Catch", ["sneaky tiptoe pizzicato", "wry bassoon", "raised-eyebrow humour", "light and dry"]),
        ("Don't Look", ["warm resolution", "tender celesta melody", "soft sleigh bells", "quiet final chime", "clean ending"]),
    ]
else:
    cuts = [0, seg["howmany"]["s"], seg["night"]["s"], seg["rule"]["s"], seg["worlds"]["s"], seg["gentle"]["s"], seg["catch"]["s"],
            seg["outro"]["s"], T["total"] + 2.5]
    tempo = "100 bpm"
    sections = [
        ("Problem", ["bold curious opening", "single celesta notes over a low warm pad", "soft ticking pulse", "anticipation"]),
        ("The Census", ["playful methodical pizzicato strings", "bright celesta motif", "light marimba counting pattern", "tidy and precise"]),
        ("The Particle", ["driving staccato strings ostinato", "rising tension", "frantic but comic", "accelerating pulse", "pizzicato bass"]),
        ("The Rule", ["mysterious and spacious", "slow shimmering celesta and harp arpeggios", "soft sustained strings", "sense of wonder"]),
        ("Interpretations", ["whimsical waltz feel", "clarinet and bassoon trading phrases", "pizzicato strings", "light and witty"]),
        ("The Wave", ["warm flowing strings", "gentle rolling harp", "tender celesta melody", "calm awe"]),
        ("The Catch", ["sneaky tiptoe pizzicato", "wry bassoon", "raised-eyebrow humour", "light and dry"]),
        ("Don't Look", ["warm resolution", "tender celesta melody", "soft sleigh bells", "quiet final chime", "clean ending"]),
    ]
plan = {
    "positive_global_styles": ["instrumental", "light orchestral", "celesta", "pizzicato strings", "witty science explainer underscore",
                               "subtle Christmas colour", "minimal", "clean mix", tempo, "D major"],
    "negative_global_styles": NEG,
    "sections": [{"section_name": n, "positive_local_styles": st, "negative_local_styles": NEG[:5],
                  "duration_ms": int(round((cuts[i + 1] - cuts[i]) * 1000)), "lines": []}
                 for i, (n, st) in enumerate(sections)],
}
json.dump(plan, open(os.path.join(BASE, "audio", "music_plan.json"), "w"), indent=1)
out = os.path.join(BASE, "audio", "music.mp3")
req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192",
    data=json.dumps({"composition_plan": plan, "model_id": "music_v1"}).encode(),
    headers={"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected"), "Content-Type": "application/json"})
try:
    with urllib.request.urlopen(req, timeout=900) as r:
        open(out, "wb").write(r.read())
    print("wrote", out, os.path.getsize(out), "bytes; sections:", [s["duration_ms"] for s in plan["sections"]])
except urllib.error.HTTPError as e:
    print("HTTP", e.code, e.read()[:800].decode("utf-8", "replace")); sys.exit(1)
