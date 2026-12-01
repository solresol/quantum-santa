#!/usr/bin/env python3
"""A handful of quiet sound effects from the ElevenLabs sound-generation API -> audio/sfx/*.mp3"""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "audio", "sfx"); os.makedirs(OUT, exist_ok=True)
SFX = {
    "tick":    (0.6, 0.6, "single soft mechanical clock tick, dry, close microphone, quiet room"),
    "chime":   (3.5, 0.5, "one soft warm bell chime, a distant clock striking once, gentle with a long smooth tail"),
    "impact":  (2.5, 0.5, "soft airy whoosh ending in one muffled deep impact, gentle cinematic, no harshness"),
    "bloom":   (3.0, 0.5, "magical airy shimmer swell opening up, soft sparkling whoosh, bright and gentle"),
    "typing":  (3.0, 0.6, "fast typing on a mechanical keyboard, dry, close microphone, continuous"),
    "thump":   (1.0, 0.6, "single short deep dull thud, rubber stamp hitting a wooden desk, dry"),
    "boom":    (4.0, 0.5, "single deep soft sub bass boom with a long reverb tail, gentle cinematic"),
    "sparkle": (4.0, 0.5, "gentle rising run of many tiny glittering bells, ascending sparkles, magical, soft"),
    "bells":   (3.5, 0.6, "soft sleigh bells shaken gently a few times, warm, close, christmas"),
    "splat":   (1.5, 0.6, "cartoon splat, something heavy squashing something soft and wet, comedic, single hit"),
    "boing":   (1.5, 0.6, "cartoon spring boing, single comedic bounce, short"),
}
only = sys.argv[1:]
for name, (dur, infl, prompt) in SFX.items():
    path = os.path.join(OUT, name + ".mp3")
    if (only and name not in only) or (not only and os.path.exists(path)):
        continue
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",
        data=json.dumps({"text": prompt, "duration_seconds": dur, "prompt_influence": infl}).encode(),
        headers={"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected"), "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        open(path, "wb").write(r.read())
    print("wrote", name, os.path.getsize(path))
