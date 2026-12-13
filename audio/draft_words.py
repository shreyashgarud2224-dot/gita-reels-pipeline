#!/usr/bin/env python3
"""Draft word timings from a script, BEFORE the voice exists.

The whole pipeline is timed to `words.json`. That normally comes from `voice_prep.py` once the voice is recorded,
which means you cannot block out shots, beats or captions until then. This writes a words.json of the same shape
from the script alone, at a chosen pace, so the edit can be built and checked first and the real voice dropped in
afterwards (the shot list is written in terms of `say("word")`, so it re-times itself).

    python3 audio/draft_words.py shorts/testbed/script.txt --out shorts/testbed/voice/words.json --wps 3.7

Word length is weighted by syllables, and a pause is added after , ; : . ! ? so the draft lands close to a real read.
The output is marked `"draft": true`. `voice_prep.py` overwrites it with the real timings; nothing else changes.
"""
import argparse
import json
import os
import re
import sys

VOWELS = "aeiouy"


def syllables(word: str) -> int:
    w = re.sub(r"[^a-z]", "", word.lower())
    if not w:
        return 1
    n, prev = 0, False
    for ch in w:
        v = ch in VOWELS
        if v and not prev:
            n += 1
        prev = v
    if w.endswith("e") and n > 1:
        n -= 1
    return max(1, n)


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("script", help="the script as plain text (lines starting with # are ignored)")
    p.add_argument("--out", required=True, help="where to write words.json")
    p.add_argument("--wps", type=float, default=3.7, help="words per second (the measured reference pace is 3.5-4.1)")
    p.add_argument("--comma", type=float, default=0.12, help="extra pause after , ; : (seconds)")
    p.add_argument("--stop", type=float, default=0.30, help="extra pause after . ! ? (seconds)")
    p.add_argument("--lead", type=float, default=0.10, help="silence before the first word (seconds)")
    a = p.parse_args()

    with open(a.script, encoding="utf-8") as f:
        text = "\n".join(l for l in f.read().splitlines() if not l.lstrip().startswith("#"))
    tokens = [w for w in re.split(r"\s+", text.strip()) if w]
    if not tokens:
        print("draft_words: the script is empty", file=sys.stderr)
        return 1

    syl = [syllables(w) for w in tokens]
    mean = sum(syl) / len(syl)
    # a word's share of the time is its syllable count relative to the mean, so the total lands on --wps
    base = 1.0 / a.wps
    t = a.lead
    words = []
    for w, s in zip(tokens, syl):
        dur = base * (s / mean)
        words.append({"word": w, "start": round(t, 3), "end": round(t + dur, 3)})
        t += dur
        if w.endswith((".", "!", "?")):
            t += a.stop
        elif w.endswith((",", ";", ":")):
            t += a.comma

    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump({"draft": True, "wps": a.wps, "duration": round(t, 3), "words": words}, f, indent=1)
    print(f"{a.out}: {len(words)} words, {t:.2f} s at {a.wps} words/s  (DRAFT timings, replace with voice_prep.py)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
