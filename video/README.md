# Explainer video

`quantum-santa-explainer.mp4` (1080p, about four minutes) explains the project in the
author's own voice: how the 64.7 million households were counted, what visiting them does
to a classical Santa (at least 24 million g), the quantum rule that lets him do every order
at once, three interpretations of what that means, how gently the resulting wave moves
(about 0.009 g), and why it could not survive contact with air.

Every number and map on screen is read from `../data/` by `make_data.py`.

## How it is made

| Step | File | What it does |
| --- | --- | --- |
| Data | `make_data.py` | Numbers, time zones and cells into `web/data.js`; three quarter-degree map layers (people, believing-age households, Santa households) as PNGs |
| Script | `script.json` | The narration, in segments with the pause after each |
| Voice | `tts.py` | One ElevenLabs take with character timestamps; re-spaces pauses; writes `audio/narration.flac`, `audio/timing.json` and `web/timing.js` |
| Score, effects | `music.py`, `sfx.py` | ElevenLabs music (sections cut to the narration) and a few sound effects |
| Mix | `mix.py` | Levels the voice, ducks the score under it, places effects on cues |
| Animation | `web/` | Canvas animation; `renderAt(t)` draws any frame, timed to the spoken words |
| Render | `render.mjs` | Headless Chromium, frame by frame, then ffmpeg |

`./build.sh` rebuilds the video from the saved audio. `./build.sh --audio` also regenerates
the narration, score and effects, which needs ElevenLabs API access (`ELEVENLABS_API_KEY`)
and the narrator's voice in that account. The map layers are regenerated when
`../cache/physics_inputs.npz` exists (after running `../santa_households.py`); otherwise the
committed PNGs are used.

To preview the animation in a browser, run `python3 make_data.py`, serve this folder
(`python3 -m http.server`) and open `/web/index.html` (add `?t=42` for a still).
