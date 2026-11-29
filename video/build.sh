#!/bin/sh
# Rebuild the explainer video end to end. Needs node (with playwright + chromium), python3 (numpy, pillow), ffmpeg.
#   ./build.sh            reuse the saved narration, score and sound effects in audio/ and build/
#   ./build.sh --audio    also regenerate narration / score / effects (needs ElevenLabs access)
set -e
cd "$(dirname "$0")"
FRAMES="${FRAMES_DIR:-build/frames}"
[ -d node_modules ] || npm install --no-audit --no-fund
python3 make_data.py
if [ "$1" = "--audio" ]; then
  python3 tts.py --seed 11 --take greg11 --tempo 1.07 --tail 4.5
  python3 music.py
  python3 sfx.py
elif [ -f build/greg11.json ]; then
  python3 tts.py --reuse --take greg11 --tempo 1.07 --tail 4.5
fi
python3 mix.py
rm -rf "$FRAMES" && node render.mjs --out "$FRAMES" --workers 4 --format jpeg
ffmpeg -v error -y -framerate 30 -start_number 0 -i "$FRAMES/f_%06d.jpg" -i audio/mix.wav \
  -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow -crf 24 -x264-params aq-mode=3 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest quantum-santa-explainer.mp4
node render.mjs --out build/thumb --stills 10.6 --format jpeg --no-captions && cp build/thumb/still_0010.60.jpg thumbnail.jpg
ls -la quantum-santa-explainer.mp4 thumbnail.jpg
