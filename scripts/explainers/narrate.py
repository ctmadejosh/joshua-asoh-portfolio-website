"""Turns narration lines into WAV files with Kokoro, an open text-to-speech model.

Called by render.mjs, not by hand:  python narrate.py lines.json out_dir

lines.json is [{"file": "<hash>.wav", "text": "..."}]. Runs entirely on this
machine: no account, no API key, nothing sent anywhere. Setup is in
docs/explainer-videos.md.
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

VOICE = os.environ.get("EXPLAINER_VOICE", "am_michael")
SPEED = float(os.environ.get("EXPLAINER_SPEED", "1.05"))
MODELS = os.environ["EXPLAINER_MODELS"]


def trim(audio: np.ndarray, rate: int) -> np.ndarray:
    """Cut the silence at both ends, so render.mjs controls every pause."""
    loud = np.where(np.abs(audio) > 0.01)[0]
    if not len(loud):
        return audio
    pad = int(rate * 0.04)
    return audio[max(0, loud[0] - pad) : loud[-1] + pad]


def main() -> None:
    with open(sys.argv[1], encoding="utf-8") as f:
        lines = json.load(f)
    voice = Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))
    for line in lines:
        audio, rate = voice.create(line["text"], voice=VOICE, speed=SPEED, lang="en-us")
        sf.write(os.path.join(sys.argv[2], line["file"]), trim(audio, rate), rate)


main()
