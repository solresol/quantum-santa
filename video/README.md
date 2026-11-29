# Explainer video

`quantum-santa-explainer.mp4` (1080p, about two minutes) explains what this repository is:
Santa as a probability distribution, estimated by asking a local LLM 720 questions, and
what the answers say about the model rather than about Santa.

The numbers and model answers on screen are read from the repository itself (`../outputs`,
`../Makefile`) by `make_data.py`; quotations from the answers, the README and the commit log
are verbatim.

## How it is made

| Step | File | What it does |
| --- | --- | --- |
| Data | `make_data.py` | Collects the 720 answers, per-time-zone probabilities, Makefile facts and commits into `web/data.js` |
| Script | `script.json` | The narration, in segments with the pause after each |
| Voice | `tts.py` | One ElevenLabs take with character timestamps; re-spaces pauses; writes `audio/narration.flac`, `audio/timing.json` and `web/timing.js` |
| Score, effects | `music.py`, `sfx.py` | ElevenLabs music (sections cut to the narration) and a few sound effects |
| Mix | `mix.py` | Levels the voice, ducks the score under it, places effects on cues |
| Animation | `web/` | Canvas animation; `renderAt(t)` draws any frame, timed to the spoken words |
| Render | `render.mjs` | Headless Chromium, frame by frame, then ffmpeg |

`./build.sh` rebuilds the video from the saved audio. `./build.sh --audio` also regenerates
the narration, score and effects, which needs ElevenLabs API access (`ELEVENLABS_API_KEY`);
the raw narration take is not committed, so without that flag the saved `audio/narration.flac`
and its timings are used as they are.

To preview the animation in a browser, run `python3 make_data.py`, serve this folder
(`python3 -m http.server`) and open `/web/index.html` (add `?t=42` for a still).
