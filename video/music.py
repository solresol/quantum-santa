#!/usr/bin/env python3
"""Background score via the ElevenLabs Music API, composed in sections that follow
the video's acts (cut points come from audio/timing.json)."""
import json, os, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, "audio", "timing.json")))
seg = {s["id"]: s for s in T["segments"]}
cuts = [0, seg["howmany"]["s"], seg["night"]["s"], seg["rule"]["s"], seg["worlds"]["s"], seg["gentle"]["s"], seg["catch"]["s"],
        seg["outro"]["s"], T["total"] + 2.5]
NEG = ["vocals", "lyrics", "singing", "choir", "heavy drums", "rock", "aggressive", "distortion", "bombastic trailer", "dubstep"]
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
                               "subtle Christmas colour", "minimal", "clean mix", "100 bpm", "D major"],
    "negative_global_styles": NEG,
    "sections": [{"section_name": n, "positive_local_styles": st, "negative_local_styles": NEG[:5],
                  "duration_ms": int(round((cuts[i + 1] - cuts[i]) * 1000)), "lines": []}
                 for i, (n, st) in enumerate(sections)],
}
json.dump(plan, open(os.path.join(HERE, "audio", "music_plan.json"), "w"), indent=1)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "audio", "music.mp3")
req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192",
    data=json.dumps({"composition_plan": plan, "model_id": "music_v1"}).encode(),
    headers={"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected"), "Content-Type": "application/json"})
try:
    with urllib.request.urlopen(req, timeout=900) as r:
        open(out, "wb").write(r.read())
    print("wrote", out, os.path.getsize(out), "bytes; sections:", [s["duration_ms"] for s in plan["sections"]])
except urllib.error.HTTPError as e:
    print("HTTP", e.code, e.read()[:800].decode("utf-8", "replace")); sys.exit(1)
