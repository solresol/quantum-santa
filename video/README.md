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

## The vertical cut

`quantum-santa-short.mp4` (1080 x 1920, one minute) is the same argument for phone feeds such
as TikTok, Reels and Shorts: why he cannot be Newtonian (the count, 1.8 milliseconds per
house, 24 million g, a pancake), then the rule, the wave and the catch. `short-cover.jpg` is a cover frame.

It has its own script, narration, score and scenes in `short/`, and shares everything else:

| File | What it holds |
| --- | --- |
| `short/script.json` | The narration, about 170 words |
| `short/web/scenes.js` | The eight scenes, laid out for a 9:16 frame |
| `short/web/captions.js` | Large captions, two or three words at a time |
| `short/audio/` | Narration, word timings and score |

Nothing that matters is drawn above y = 200, below y = 1440 or at the right edge of the lower
half, where the phone apps put their own buttons and captions.

`./build.sh short` rebuilds it from the saved audio; `./build.sh short --audio` regenerates the
narration and score as well. `tts.py`, `music.py` and `mix.py` take `--dir short`, and
`render.mjs` takes `--page short/web/index.html --size 1080x1920`. To preview it, serve this
folder and open `/short/web/index.html`.
