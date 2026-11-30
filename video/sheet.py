#!/usr/bin/env python3
"""Contact sheet of stills for reviewing the animation: sheet.py OUT.png t1 t2 ... [--cols N]"""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[1:]; cols = 3
if "--cols" in args: i = args.index("--cols"); cols = int(args[i + 1]); del args[i:i + 2]
out, times = args[0], [float(x) for x in args[1:]]
with tempfile.TemporaryDirectory() as d:
    subprocess.run(["node", os.path.join(here, "render.mjs"), "--out", d, "--stills", ",".join(map(str, times))], check=True)
    files = sorted(os.listdir(d)); tw = 1920 // cols if cols > 1 else 1920; th = tw * 9 // 16
    rows = (len(files) + cols - 1) // cols
    sheet = Image.new("RGB", (tw * cols, th * rows), "black")
    for i, f in enumerate(files):
        im = Image.open(os.path.join(d, f)).convert("RGB").resize((tw, th), Image.LANCZOS)
        ImageDraw.Draw(im).text((8, 6), f"{times[i]:.2f}s", fill=(255, 255, 0))
        sheet.paste(im, ((i % cols) * tw, (i // cols) * th))
    sheet.save(out)
print("wrote", out)
