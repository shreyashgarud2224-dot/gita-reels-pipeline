// KIT · PRODUCTION · WORDS. The voice is the clock of the whole short: every beat, cut, caption and sound cue is
// expressed in frames derived from word timings, never typed by hand.
//
// `audio/voice_prep.py` writes a words.json shaped like `{ words: [{ word, start, end }] }` (seconds).
// Import it, convert once, and everything downstream works in frames:
//
//   import raw from "./voice/words.json";
//   export const WORDS = wordsFromSeconds(raw.words, FPS);
//   export const LINES = linesFrom(WORDS, { fps: FPS });
//   export const say = cueOf(WORDS);          // say("the") → first frame of that word
//
// No three.js and no browser here: the checkers import this file directly.

/** one spoken word, in frames */
export interface Word {
  t: string;
  f0: number;
  f1: number;
}

/** a word as `audio/voice_prep.py` (faster-whisper) writes it: seconds */
export interface RawWord {
  word: string;
  start: number;
  end: number;
}

/** a caption line: the words shown together, and the frames it is on screen */
export interface Line {
  words: Word[];
  f0: number;
  f1: number;
  text: string;
}

const clean = (s: string) => s.trim();

/**
 * Seconds → frames. Words are snapped so that each one starts where the previous ended (no 1-frame holes that
 * make a caption flicker), and every word lasts at least `minFrames`.
 */
export const wordsFromSeconds = (raw: RawWord[], fps: number, minFrames = 2): Word[] => {
  const out: Word[] = [];
  for (const r of raw) {
    const t = clean(r.word);
    if (!t) continue;
    let f0 = Math.round(r.start * fps);
    const f1 = Math.max(Math.round(r.end * fps), f0 + minFrames);
    const prev = out[out.length - 1];
    if (prev && f0 < prev.f1) f0 = prev.f1; // never overlap the word before
    out.push({ t, f0, f1: Math.max(f1, f0 + minFrames) });
  }
  return out;
};

/** first frame of the nth occurrence of a word (1-based `nth`); throws when it is not there, so a typo fails loudly */
export const cueOf = (words: Word[]) => (text: string, nth = 1): number => {
  const key = text.trim().toLowerCase().replace(/[^a-z0-9']/g, "");
  let seen = 0;
  for (const w of words) {
    if (w.t.toLowerCase().replace(/[^a-z0-9']/g, "") !== key) continue;
    if (++seen === nth) return w.f0;
  }
  throw new Error(`cue: no word "${text}" #${nth} in the voice (${words.length} words)`);
};

/** last frame of the voice */
export const voiceEnd = (words: Word[]): number => (words.length ? words[words.length - 1].f1 : 0);

export interface LineOpts {
  fps: number;
  /** start a new line when the gap to the next word is at least this long (seconds) */
  gap?: number;
  /** never put more than this many words on one line */
  maxWords?: number;
  /** never put more than this many characters on one line */
  maxChars?: number;
}

/**
 * Split the voice into caption lines: a new line on sentence-ending punctuation, on a long pause, or when the line
 * is full. Lines never overlap, so exactly one line is on screen at a time.
 */
export const linesFrom = (words: Word[], o: LineOpts): Line[] => {
  const gapF = Math.round((o.gap ?? 0.38) * o.fps);
  const maxWords = o.maxWords ?? 5;
  const maxChars = o.maxChars ?? 26;
  const out: Line[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    out.push({ words: cur, f0: cur[0].f0, f1: cur[cur.length - 1].f1, text: cur.map((w) => w.t).join(" ") });
    cur = [];
  };
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const chars = cur.reduce((n, x) => n + x.t.length + 1, 0);
    const ends = /[.!?]$/.test(w.t) || /[,;:]$/.test(w.t);
    const pause = next ? next.f0 - w.f1 >= gapF : true;
    if (!next || pause || (ends && cur.length >= 2) || cur.length >= maxWords || chars >= maxChars) flush();
  });
  flush();
  return out;
};

/** the line on screen at frame F (with a lead-in and a hang-over), or null */
export const lineAt = (lines: Line[], F: number, lead = 2, hang = 6): Line | null => {
  // A line being spoken always wins over the previous line's hang. With one `find` over [f0 - lead, f1 + hang) the
  // earlier line won while both matched, so whenever words ran together (real speech, not an evenly spaced draft)
  // the old line sat over the first ~5 frames of the new one. checkers/sequence_check.ts SYNC measures this.
  const live = lines.find((l) => F >= l.f0 - lead && F < l.f1);
  if (live) return live;
  return lines.find((l) => F >= l.f1 && F < l.f1 + hang) ?? null;
};

/** sentences as frame spans — useful to give each sentence its own shot */
export const sentencesFrom = (words: Word[]): Line[] => {
  const out: Line[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    out.push({ words: cur, f0: cur[0].f0, f1: cur[cur.length - 1].f1, text: cur.map((w) => w.t).join(" ") });
    cur = [];
  };
  for (const w of words) {
    cur.push(w);
    if (/[.!?]$/.test(w.t)) flush();
  }
  flush();
  return out;
};
