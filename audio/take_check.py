"""Refuse to mix a voice onto a picture timed from a different take.

    python3 audio/take_check.py shorts/X/voice/voice.wav shorts/X/voice/words.json

words.json (from audio/tts_voice.py) records the SHA-1 of the WAV it was measured from. A synthetic voice is not
bit-reproducible — run it twice and the words land a few percent apart — so a WAV from one run laid over a render
timed from another has captions and cuts drifting off the words. Exit 0 when they match, 1 when they do not, and 0
with a note when words.json carries no hash (a draft, or a recorded take timed some other way).
"""
import hashlib
import json
import sys

wav, words = sys.argv[1], sys.argv[2]
want = json.load(open(words, encoding="utf-8")).get("wav_sha1")
if not want:
    print(f"take_check: {words} records no WAV hash (draft or recorded take) — not checked")
    sys.exit(0)
got = hashlib.sha1(open(wav, "rb").read()).hexdigest()
if got != want:
    print(f"TAKE MISMATCH: {wav} is not the take {words} was timed from.\n"
          f"  Re-run the voice step (it writes both files together) and re-render, or restore the matching WAV.")
    sys.exit(1)
print(f"take_check: {wav} matches {words} → PASS")
