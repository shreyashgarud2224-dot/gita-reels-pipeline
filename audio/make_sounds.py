"""Render our own sound library from code (audio/synth.py) into a folder that sfxlib.py and sound.py read.

    python audio/make_sounds.py sounds            -> sounds/library/<category>/<name>.wav + index.json
                                                     sounds/music/<bed>.wav
    python audio/make_sounds.py sounds --only whoosh kitchen     (just those categories)
    python audio/make_sounds.py sounds --sampler                 (also sounds/sampler.wav: every sound in a row)

Every sound is seeded, so the folder is reproducible and never needs committing: delete it and run this again.
Needs numpy + scipy (the TTS venv has both). Takes about a minute.
"""
import argparse
import json
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import synth  # noqa: E402
from loudness import SR, integrated, true_peak, write_wav  # noqa: E402
from sfxlib import build_index  # noqa: E402


def _stats(x):
    st = x if x.ndim == 2 else np.stack([x, x])
    lu = integrated(st) if st.shape[1] > SR * 0.45 else float("nan")
    return {"dur": round(st.shape[1] / SR, 3), "peak_db": round(20 * np.log10(np.abs(st).max() + 1e-12), 2),
            "lufs": None if np.isnan(lu) else round(float(lu), 1)}


def render(root, only=None, sampler=False, seed=0):
    lib = os.path.join(root, "library")
    music = os.path.join(root, "music")
    report = {}
    t0 = time.time()
    jobs = [(f"library/{k}.wav", f, "mono") for k, f in synth.SFX.items()]
    jobs += [(f"library/ambience/{k}.wav", f, "mono") for k, f in synth.AMBIENCE.items()]
    jobs += [(f"music/{k}.wav", f, "stereo") for k, f in synth.BEDS.items()]
    for rel, fn, kind in jobs:
        cat = rel.split("/")[1] if rel.startswith("library/") else "music"
        if only and cat not in only:
            continue
        x = fn(seed) if rel.startswith("library/") and "ambience" not in rel else fn(seed=seed)
        x = np.asarray(x, dtype=np.float64)
        if not np.all(np.isfinite(x)):
            raise SystemExit(f"{rel}: produced NaN/inf")
        if (kind == "stereo") != (x.ndim == 2):
            raise SystemExit(f"{rel}: expected {kind}, got shape {x.shape}")
        path = os.path.join(root, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        write_wav(path, x, SR, bits=24)
        report[rel] = _stats(x)
    if not only:                    # files from an older catalogue (or added by hand) are kept, but said out loud
        made = {os.path.normpath(os.path.join(root, r)) for r in report}
        extra = sorted(os.path.relpath(os.path.join(d, f), root) for top in (lib, music) for d, _, fs in os.walk(top)
                       for f in fs if f.endswith(".wav") and os.path.normpath(os.path.join(d, f)) not in made)
        if extra:
            print(f"note: {len(extra)} file(s) here are not made by synth.py and stay in the index: {', '.join(extra[:8])}"
                  + (" …" if len(extra) > 8 else ""))
    build_index(lib)
    with open(os.path.join(root, "report.json"), "w", encoding="utf-8") as fh:
        json.dump(report, fh, indent=1)
    print(f"rendered {len(report)} files in {time.time() - t0:.0f} s -> {os.path.abspath(root)}")
    if sampler:
        make_sampler(root, report)
    return report


def make_sampler(root, report, gap=0.6, ambience_s=6.0, music_s=14.0):
    """one file with every sound in a row (ambience and beds trimmed), for listening through the library"""
    from loudness import read_audio
    parts, marks, t = [], [], 0.0
    order = lambda rel: (rel.startswith("music/"), "/ambience/" in rel, rel)     # effects, then ambience, then beds
    for rel in sorted(report, key=order):
        x, _ = read_audio(os.path.join(root, rel), SR)
        x = x if x.shape[0] == 2 else np.vstack([x[0], x[0]])
        lim = music_s if rel.startswith("music/") else ambience_s if "/ambience/" in rel else None
        if lim and x.shape[1] > lim * SR:
            x = x[:, : int(lim * SR)].copy()
            x[:, -int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))
        marks.append({"t": round(t, 2), "sound": rel})
        parts += [x, np.zeros((2, int(gap * SR)))]
        t += x.shape[1] / SR + gap
    y = np.concatenate(parts, axis=1)
    y *= 10 ** (-3 / 20) / (np.abs(y).max() + 1e-12)
    write_wav(os.path.join(root, "sampler.wav"), y, SR, bits=24)
    with open(os.path.join(root, "sampler.txt"), "w", encoding="utf-8") as fh:
        for m in marks:
            mm, ss = divmod(m["t"], 60)
            fh.write(f"{int(mm):02d}:{ss:05.2f}  {m['sound']}\n")
    print(f"sampler: {t / 60:.1f} min, {len(marks)} sounds -> {root}/sampler.wav (+ sampler.txt)")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("root", help="output folder (e.g. sounds)")
    ap.add_argument("--only", nargs="*", help="only these categories (folder names, or 'music')")
    ap.add_argument("--sampler", action="store_true", help="also write sampler.wav with every sound in a row")
    ap.add_argument("--seed", type=int, default=0, help="library seed (default 0); another seed = another take")
    a = ap.parse_args()
    render(a.root, set(a.only) if a.only else None, a.sampler, a.seed)


if __name__ == "__main__":
    main()
