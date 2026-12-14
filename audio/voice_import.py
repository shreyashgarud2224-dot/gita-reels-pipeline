"""Bring an outside narration take (Chatterbox, a recording, any TTS) into the pipeline as voice.wav + words.json.

`tts_voice.py` gets word timings free, because Piper reports how many samples each phoneme took. A model that
gives no alignments — Chatterbox, most diffusion TTS, a human in a room — needs them found afterwards. This does
that, and it keeps the SCRIPT as the truth: the transcriber only says WHEN, never WHAT. Every word in words.json
is a word you wrote, spelled the way you wrote it, so `say("Arjuna")` keeps working.

    python audio/voice_import.py ~/chatterbox-voice/idea5_voice.wav \
        --script ~/chatterbox-voice/idea5.txt \
        --wav shorts/idea5/voice/voice.wav --words shorts/idea5/voice/words.json

What it does:
  1. Resamples to 48 kHz mono, lays ONE gain on the whole take to -18 LUFS, keeps the true peak under -1 dBTP.
     Never a per-phrase normaliser: that pumps the level between sentences.
  2. Splits the take into lines. A take built by concatenation (narrate.py pads with exact zeros) splits exactly;
     otherwise the split falls back to the quietest stretches. When the line count matches the script, every line
     is matched on its own, which is far steadier than matching 130 words in one go.
  3. Word times from faster-whisper (`--timing whisper`, the default), then aligned to the script's own words with
     difflib: a word the transcriber missed or misheard is timed by syllables across the gap it sits in.
     `--timing even` skips the model entirely and spreads each line's words by syllable count — rough, but it
     needs nothing installed and is enough to block out an edit.
  4. Writes words.json in the pipeline's format, with the WAV's SHA-1 in it, so `take_check.py` can refuse to lay
     this voice over a picture timed from another take.

A script line may name its speaker (`NARRATOR: text`, `ARJUNA: text`); the name is not spoken and never reaches
words.json, but each line's role, text and times are kept under "lines" for staging.

faster-whisper downloads its model from huggingface.co, so this runs where that is reachable — Shreyash's Mac,
not the cloud container. `pip install faster-whisper` into the same venv as numpy/scipy.
"""
import argparse
import difflib
import hashlib
import json
import os
import re
import sys

import numpy as np
from scipy import signal

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from loudness import integrated, read_audio, stereo, true_peak, write_wav  # noqa: E402
from tts_voice import fallback, syllables  # noqa: E402

SR = 48000
WHISPER_SR = 16000      # faster-whisper listens at 16 kHz and assumes a raw array already is: see whisper_words


def read_script(path):
    """[(role, text)] — a leading `NAME:` is the speaker, not spoken; `#` starts a comment line"""
    out = []
    for ln in open(path, encoding="utf-8"):
        ln = ln.strip()
        if not ln or ln.startswith("#"):
            continue
        m = re.match(r"^([A-Za-z][A-Za-z0-9 _-]{0,20}):\s*(.+)$", ln)
        out.append((m.group(1).strip().upper(), m.group(2).strip()) if m else (None, ln))
    return out


def split_lines(x, n_want, pause=0.25):
    """[(start_s, end_s)] per spoken line. Exact digital silence first (a concatenated take), else the quietest
    stretches. Returns None when it cannot find n_want lines."""
    edge = int(0.05 * SR)
    for finder in (_zero_runs, _quiet_runs):
        # silence at either end of the take is lead-in or tail, never a join between two lines — and a take built
        # by concatenation pads AFTER the last line too, so the tail gap is exactly as long as the real joins
        gaps = [(a, b) for a, b in finder(x, pause) if a > edge and b < len(x) - edge]
        # keep the n_want-1 longest gaps, in time order: those are the joins between lines
        if len(gaps) >= n_want - 1:
            gaps = sorted(sorted(gaps, key=lambda g: g[1] - g[0], reverse=True)[: n_want - 1])
            edges = [0.0] + [(a + b) / 2 / SR for a, b in gaps] + [len(x) / SR]
            spans = list(zip(edges[:-1], edges[1:]))
            if all(b - a > 0.15 for a, b in spans):
                return spans
    return None


def _zero_runs(x, pause):
    z = np.concatenate([[0], (x == 0.0).view(np.int8), [0]])
    d = np.diff(z)
    return [(s, e) for s, e in zip(np.where(d == 1)[0], np.where(d == -1)[0]) if e - s >= pause * SR]


def _quiet_runs(x, pause):
    hop = int(0.01 * SR)
    env = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, "same"))[::hop]
    quiet = env < max(env.max() * 0.02, np.percentile(env, 20))
    d = np.diff(np.concatenate([[0], quiet.view(np.int8), [0]]))
    return [(s * hop, e * hop) for s, e in zip(np.where(d == 1)[0], np.where(d == -1)[0]) if (e - s) * hop >= pause * SR]


def speech_span(x, a, b, floor=0.02):
    """tighten a line's span onto the sound inside it"""
    seg = x[int(a * SR): int(b * SR)]
    nz = np.nonzero(np.abs(seg) > floor * (np.abs(seg).max() + 1e-12))[0]
    return (a + nz[0] / SR, a + nz[-1] / SR) if len(nz) else (a, b)


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def whisper_words(x, model_name, lang, prompt=None):
    """Two traps here, both silent — they give you a plausible words.json that is simply wrong:
    1. faster-whisper reads a raw array as 16 kHz WHATEVER it actually is. Hand it our 48 kHz take and it hears
       a voice three times slower and an octave and a half down, transcribes gibberish, and reports every time
       x3. Resample to 16 kHz first; it only ever listens at that rate anyway.
    2. `initial_prompt` is not a hint about the words, it is text pretended to precede the audio. Priming it with
       the script made it skip the first 14 seconds as already said. Left off by default for that reason."""
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("faster-whisper is not installed: pip install faster-whisper   (or use --timing even)")
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    x16 = signal.resample_poly(np.asarray(x, np.float64), WHISPER_SR, SR).astype(np.float32)
    segs, _ = model.transcribe(x16, language=lang, word_timestamps=True,
                               initial_prompt=prompt or None, vad_filter=False)
    out = []
    for s in segs:
        for w in (s.words or []):
            if norm(w.word):
                out.append({"word": w.word.strip(), "start": float(w.start), "end": float(w.end)})
    return out


def align(tokens, heard, a, b):
    """Script tokens get the times of the words the transcriber heard, matched by spelling. A token with no match
    is timed by syllables across the stretch between its matched neighbours, so it never lands outside the line."""
    if not heard:
        return fallback(tokens, a, b), 0      # nothing was heard here: none of these words is timed, all guessed
    sm = difflib.SequenceMatcher(None, [norm(t) for t in tokens], [norm(h["word"]) for h in heard], autojunk=False)
    spans = [None] * len(tokens)
    for i, j, n in sm.get_matching_blocks():
        for k in range(n):
            spans[i + k] = (heard[j + k]["start"], heard[j + k]["end"])
    matched = sum(s is not None for s in spans)
    # fill each run of unmatched tokens across the gap its neighbours leave
    i = 0
    while i < len(spans):
        if spans[i] is not None:
            i += 1
            continue
        j = i
        while j < len(spans) and spans[j] is None:
            j += 1
        lo = spans[i - 1][1] if i else a
        hi = spans[j][0] if j < len(spans) else b
        if hi <= lo:
            hi = lo + 0.08 * (j - i)
        spans[i:j] = fallback(tokens[i:j], lo, hi)
        i = j
    # never let a word start before the one before it ended
    for i in range(1, len(spans)):
        if spans[i][0] < spans[i - 1][1]:
            spans[i] = (spans[i - 1][1], max(spans[i][1], spans[i - 1][1] + 0.02))
    return spans, matched


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input", help="the narration take (any format ffmpeg reads)")
    ap.add_argument("--script", required=True, help="the script it was read from (one line per line, `ROLE:` optional)")
    ap.add_argument("--wav", required=True, help="output WAV: 48 kHz, -18 LUFS, peak under -1 dBTP")
    ap.add_argument("--words", required=True, help="output words.json")
    ap.add_argument("--timing", choices=["whisper", "even"], default="whisper",
                    help="whisper: word times from faster-whisper (default). even: spread by syllables, no model")
    ap.add_argument("--model", default="small.en", help="faster-whisper model (default small.en)")
    ap.add_argument("--lang", default="en")
    ap.add_argument("--prompt", help="text to prime the transcriber with. Off by default: priming it with the "
                                     "script made it skip the opening as already spoken")
    ap.add_argument("--lufs", type=float, default=-18.0)
    ap.add_argument("--pause", type=float, default=0.25, help="shortest silence that separates two lines (default 0.25 s)")
    ap.add_argument("--voice-name", default="chatterbox", help="what to record as the voice in words.json")
    o = ap.parse_args()

    script = read_script(o.script)
    if not script:
        sys.exit(f"no lines in {o.script}")

    x, _ = read_audio(o.input, SR)
    x = x.mean(axis=0)
    g = 10 ** ((o.lufs - integrated(stereo(x), SR)) / 20)
    x *= g
    tp = true_peak(stereo(x), SR)
    if tp > -1.0:
        x *= 10 ** ((-1.0 - tp) / 20)
    dur = len(x) / SR

    spans = split_lines(x, len(script), o.pause)
    if spans is None:
        print(f"note: could not find {len(script)} lines in the take — timing it as one stretch")
        spans = [(0.0, dur)]
        script = [(None, " ".join(t for _, t in script))]
    spans = [speech_span(x, a, b) for a, b in spans]

    heard = []
    if o.timing == "whisper":
        heard = whisper_words(x, o.model, o.lang, o.prompt)
        print(f"faster-whisper heard {len(heard)} words")

    words, lines, matched_all, tokens_all = [], [], 0, 0
    for (role, text), (a, b) in zip(script, spans):
        tokens = text.split()
        mine = [h for h in heard if a - 0.05 <= h["start"] <= b + 0.05]
        got, matched = align(tokens, mine, a, b)
        matched_all += matched
        tokens_all += len(tokens)
        for tok, (s, e) in zip(tokens, got):
            words.append({"word": tok, "start": round(max(0.0, s), 3), "end": round(min(dur, e), 3)})
        lines.append({"role": role, "text": text, "start": round(a, 3), "end": round(b, 3),
                      "matched": matched, "words": len(tokens)})

    os.makedirs(os.path.dirname(os.path.abspath(o.wav)), exist_ok=True)
    write_wav(o.wav, stereo(x), SR)
    sha = hashlib.sha1(open(o.wav, "rb").read()).hexdigest()
    out = {"draft": o.timing == "even", "source": f"{o.voice_name}+{o.timing}", "voice": o.voice_name,
           "pace": None, "steady": False, "speaker": None, "wav_sha1": sha,
           "wps": round(len(words) / max(1e-6, words[-1]["end"] - words[0]["start"]), 2),
           "duration": round(dur, 3), "lines": lines, "words": words}
    os.makedirs(os.path.dirname(os.path.abspath(o.words)), exist_ok=True)
    with open(o.words, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1)

    speech = sum(w["end"] - w["start"] for w in words)
    print(f"{len(words)} words, {len(lines)} lines, {dur:.2f} s, {out['wps']} words/s, "
          f"{speech / dur * 100:.0f} % speaking, loudness {integrated(stereo(x), SR):.1f} LUFS, "
          f"peak {true_peak(stereo(x), SR):.1f} dBTP")
    if o.timing == "whisper":
        print(f"{matched_all}/{tokens_all} words timed by the transcriber, the rest by syllables")
        for ln in lines:
            if ln["matched"] < ln["words"] * 0.6:
                print(f"  weak line {ln['start']:6.2f}s  {ln['matched']}/{ln['words']} matched: {ln['text'][:60]}")
    print(f"wrote {o.wav} and {o.words}")


if __name__ == "__main__":
    main()
