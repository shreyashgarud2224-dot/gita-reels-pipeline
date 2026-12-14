"""Synthesise the narration with Piper (open-source neural TTS) and take the word timings from the synthesiser
itself — exact, no aligner model and no network needed.

    python audio/tts_voice.py --model VOICE.onnx --script shorts/X/script.txt \
        --wav shorts/X/voice/voice.wav --words shorts/X/voice/words.json

Why not voice_prep.py: that one is for a RECORDED take. It trims pauses and can change the tempo, then asks
faster-whisper where the words landed (and faster-whisper downloads its model from huggingface.co). A synthetic
take needs none of it: Piper reports how many audio samples each phoneme took, so every word's start and end are
known to the sample. Pauses are set here (--pause) instead of trimmed afterwards, so the timings never go stale.

Chain:
  1. One sentence at a time (lines of the script; lines starting with # are skipped), per-sentence peak
     normalisation OFF — Piper's default normalises every sentence to full scale, which makes the level jump
     between sentences.
  2. Word timings from the phoneme alignments, split at the spaces in the phoneme stream. If a sentence's word
     count does not match the script (espeak splitting a contraction or a number), that sentence falls back to
     syllable-weighted timing across its real speech span, and the script says so.
  3. Resampled to 48 kHz, ONE fixed gain to -18 LUFS integrated (as voice_prep does), true peak kept under -1 dBTP.

Output words.json has the same shape as audio/draft_words.py's, with "draft": false, the voice named, and the
SHA-1 of the WAV it belongs to.

A TAKE IS A PAIR. Piper's durations are random by default (its duration predictor samples noise), so two runs on
the same script differ by a few percent — the same line measured 75 776, 77 312 and 79 104 samples on three
runs. voice.wav and words.json are therefore always written together, and words.json carries the WAV's hash so
audio/take_check.py can refuse to mix a voice onto a picture that was timed from a different take. With --steady
the duration noise is switched off and the timings repeat exactly, at the cost of a flatter, more even delivery.

LICENCE: a Piper voice is only as free as the recordings it was trained on. Read the MODEL_CARD that ships with
the voice before publishing anything made with it. Several of the stock English voices (ryan, lessac) were
trained on NON-COMMERCIAL or research-only datasets.
"""
import argparse
import json
import os
import re
import sys
import wave

import numpy as np
from scipy import signal

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from loudness import integrated, stereo, true_peak, write_wav  # noqa: E402

SR_OUT = 48000
SKIP = {"^", "$", "_"}
PUNCT = set(".,;:!?¡¿—–-…\"'()")


def syllables(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    if not w:
        return 1
    n = len(re.findall(r"[aeiouy]+", w))
    if w.endswith("e") and n > 1 and not w.endswith("le"):
        n -= 1
    return max(1, n)


def words_from_alignments(aligns, sr):
    """[(start_s, end_s)] per spoken word, from Piper's per-phoneme sample counts."""
    out, cur, t = [], None, 0
    for a in aligns:
        n = int(a.num_samples)
        p = a.phoneme
        if p == " ":
            if cur:
                out.append(cur)
            cur = None
        elif p in SKIP or p in PUNCT:
            pass
        else:
            cur = [t, t + n] if cur is None else [cur[0], t + n]
        t += n
    if cur:
        out.append(cur)
    return [(a / sr, b / sr) for a, b in out]


def fallback(tokens, a, b):
    w = np.array([syllables(x) for x in tokens], float)
    edges = a + (b - a) * np.concatenate([[0], np.cumsum(w) / w.sum()])
    return list(zip(edges[:-1], edges[1:]))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--model", required=True)
    ap.add_argument("--config", help="defaults to MODEL.json")
    ap.add_argument("--script", required=True)
    ap.add_argument("--wav", required=True)
    ap.add_argument("--words", required=True)
    ap.add_argument("--pace", type=float, default=None, help="Piper length scale: >1 slower, <1 faster (default: the voice's own)")
    ap.add_argument("--pause", type=float, default=0.32, help="silence between sentences, s")
    ap.add_argument("--lead", type=float, default=0.10, help="silence before the first word, s")
    ap.add_argument("--tail", type=float, default=0.30, help="silence after the last word, s")
    ap.add_argument("--lufs", type=float, default=-18.0)
    ap.add_argument("--steady", action="store_true", help="no duration noise: identical timings on every run, flatter delivery")
    ap.add_argument("--speaker", help="for a multi-speaker voice: the speaker's name (e.g. ksp) or number")
    o = ap.parse_args()

    from piper import PiperVoice, SynthesisConfig

    voice = PiperVoice.load(o.model, config_path=o.config or o.model + ".json", include_alignments=True)
    sr = voice.config.sample_rate
    # leave anything not asked for as None so the voice's own tuned defaults (from its .onnx.json) apply
    extra = {"noise_w_scale": 0.0} if o.steady else {}
    if o.pace is not None:
        extra["length_scale"] = o.pace
    if o.speaker is not None:
        smap = voice.config.speaker_id_map or {}
        extra["speaker_id"] = smap[o.speaker] if o.speaker in smap else int(o.speaker)
    cfg = SynthesisConfig(normalize_audio=False, **extra)

    lines = [ln.strip() for ln in open(o.script, encoding="utf-8") if ln.strip() and not ln.lstrip().startswith("#")]
    pieces, words, t, fellback = [np.zeros(int(o.lead * sr), np.float32)], [], o.lead, []
    for k, line in enumerate(lines):
        chunks = list(voice.synthesize(line, syn_config=cfg, include_alignments=True))
        audio = np.concatenate([c.audio_float_array for c in chunks]).astype(np.float32)
        spans, off = [], 0.0
        for c in chunks:
            if c.phoneme_alignments is None:
                sys.exit("this voice gave no alignments; install the onnx package (pip install onnx)")
            spans += [(a + off, b + off) for a, b in words_from_alignments(c.phoneme_alignments, sr)]
            off += len(c.audio_float_array) / sr
        tokens = line.split()
        if len(spans) != len(tokens):
            fellback.append((k + 1, len(tokens), len(spans)))
            nz = np.nonzero(np.abs(audio) > 0.02)[0]
            a, b = (nz[0] / sr, nz[-1] / sr) if len(nz) else (0, len(audio) / sr)
            spans = fallback(tokens, a, b)
        for tok, (a, b) in zip(tokens, spans):
            words.append({"word": tok, "start": round(t + a, 3), "end": round(t + b, 3)})
        pieces.append(audio)
        t += len(audio) / sr
        if k < len(lines) - 1:
            pieces.append(np.zeros(int(o.pause * sr), np.float32))
            t += o.pause
    pieces.append(np.zeros(int(o.tail * sr), np.float32))
    x = np.concatenate(pieces)

    # 48 kHz, one fixed gain to the target loudness, peak under -1 dBTP
    x = signal.resample_poly(x, SR_OUT, sr).astype(np.float64)
    g = 10 ** ((o.lufs - integrated(stereo(x), SR_OUT)) / 20)
    x *= g
    tp = true_peak(stereo(x), SR_OUT)
    if tp > -1.0:
        x *= 10 ** ((-1.0 - tp) / 20)
    os.makedirs(os.path.dirname(os.path.abspath(o.wav)), exist_ok=True)
    write_wav(o.wav, stereo(x), SR_OUT)

    dur = len(x) / SR_OUT
    n = len(words)
    speech = sum(w["end"] - w["start"] for w in words)
    import hashlib
    sha = hashlib.sha1(open(o.wav, "rb").read()).hexdigest()
    out = {"draft": False, "source": "piper", "voice": os.path.basename(o.model), "pace": o.pace, "steady": o.steady, "speaker": o.speaker,
           "wav_sha1": sha,
           "wps": round(n / max(1e-6, words[-1]["end"] - words[0]["start"]), 2), "duration": round(dur, 3), "words": words}
    os.makedirs(os.path.dirname(os.path.abspath(o.words)), exist_ok=True)
    with open(o.words, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1)
    print(f"{n} words, {dur:.2f} s, {out['wps']} words/s, {speech / dur * 100:.0f} % speaking, "
          f"loudness {integrated(stereo(x), SR_OUT):.1f} LUFS, peak {true_peak(stereo(x), SR_OUT):.1f} dBTP")
    for k, nt, ns in fellback:
        print(f"  line {k}: script has {nt} words, the voice spoke {ns} — timed by syllables across that line")


if __name__ == "__main__":
    main()
