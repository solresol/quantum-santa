#!/bin/sh
# Rebuild a video end to end. Needs node (with playwright + chromium), python3 (numpy, pillow), ffmpeg.
#   ./build.sh [--audio]          the four-minute explainer, 16:9  -> quantum-santa-explainer.mp4
#   ./build.sh short [--audio]    the one-minute vertical cut, 9:16 -> quantum-santa-short.mp4
# Without --audio the saved narration, score and sound effects are reused; with it they are
# regenerated, which needs ElevenLabs access.
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm install --no-audit --no-fund
python3 make_data.py
encode() {   # frames dir, audio, crf, output
  ffmpeg -v error -y -framerate 30 -start_number 0 -i "$1/f_%06d.jpg" -i "$2" \
    -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
    -c:v libx264 -preset slow -crf "$3" -x264-params aq-mode=3 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest "$4"
}
if [ "$1" = "short" ]; then
  FRAMES="${FRAMES_DIR:-short/build/frames}"
  if [ "$2" = "--audio" ]; then
    python3 tts.py --dir short --seed 11 --take short_b --lead 0.15 --tail 1.9
    python3 music.py --dir short
    python3 sfx.py
  elif [ -f short/build/short_b.json ]; then
    python3 tts.py --dir short --reuse --take short_b --lead 0.15 --tail 1.9
  fi
  python3 mix.py --dir short
  rm -rf "$FRAMES" && node render.mjs --page short/web/index.html --size 1080x1920 --out "$FRAMES" --workers 4 --format jpeg
  encode "$FRAMES" short/audio/mix.wav 21 quantum-santa-short.mp4
  node render.mjs --page short/web/index.html --size 1080x1920 --out short/build/cover --stills 3.7 --format jpeg && cp short/build/cover/still_0003.70.jpg short-cover.jpg
  ls -la quantum-santa-short.mp4 short-cover.jpg
  exit 0
fi
FRAMES="${FRAMES_DIR:-build/frames}"
if [ "$1" = "--audio" ]; then
  python3 tts.py --seed 11 --take greg_v2 --tail 4.5
  python3 music.py
  python3 sfx.py
elif [ -f build/greg_v2.json ]; then
  python3 tts.py --reuse --take greg_v2 --tail 4.5
fi
python3 mix.py
rm -rf "$FRAMES" && node render.mjs --out "$FRAMES" --workers 4 --format jpeg
encode "$FRAMES" audio/mix.wav 24 quantum-santa-explainer.mp4
node render.mjs --out build/thumb --stills 10.6 --format jpeg --no-captions && cp build/thumb/still_0010.60.jpg thumbnail.jpg
ls -la quantum-santa-explainer.mp4 thumbnail.jpg
