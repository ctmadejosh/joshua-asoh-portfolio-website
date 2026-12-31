"""Speak each line of a spec with Kokoro (free, Apache 2.0, runs offline).

  python3 videos/narrate.py lines.json out_dir

lines.json is a list of strings; writes 000.wav, 001.wav, ... render.mjs calls
this. Needs `pip install kokoro-onnx soundfile` and the two model files from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
in the folder named by KOKORO_DIR.
"""
import json
import os
import sys

import soundfile as sf
from kokoro_onnx import Kokoro

lines, out = json.load(open(sys.argv[1])), sys.argv[2]
models = os.environ["KOKORO_DIR"]
voice = Kokoro(f"{models}/kokoro-v1.0.int8.onnx", f"{models}/voices-v1.0.bin")
for i, line in enumerate(lines):
    audio, rate = voice.create(line, voice="am_michael", speed=1.1, lang="en-us")
    sf.write(f"{out}/{i:03d}.wav", audio, rate)
