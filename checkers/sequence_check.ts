// CHECKER · SEQUENCE. Measures the EDIT without rendering anything: shot lengths, cut count, whether every shot's
// camera actually moves, and whether the captions line up with the voice and stay inside the short.
// It warns, it never fixes. Import it from a short's `checks.ts`, next to the camera and contact checks.
//
//   import { checkSequence } from "../../checkers/sequence_check";
//   const ok = checkSequence({ seq: SEQ, lines: LINES, words: WORDS, fps: FPS });

import { sequence, type Sequence } from "../kit/production/sequence";
import type { ShotDef } from "../kit/production/shots";
import { lineAt, type Line, type Word } from "../kit/production/words";

export interface SequenceLimits {
  /** the reference grammar: at most 10-12 cuts in a 60 s short */
  maxCuts?: number;
  /** nothing reads as a shot below ~0.8 s */
  minShotFrames?: number;
  maxShotFrames?: number;
  /** a camera that moves less than this over a whole shot reads as a freeze */
  minTravelPerShot?: number;
  /** metres per frame. The reference bursts peak at 10-13 px/f of a 1280-high frame, which is a fast move, not a
   *  smear: this is calibrated to allow a burst and still catch a camera that teleports. */
  maxStepPerFrame?: number;
  maxRoll?: number;
  maxFov?: number;
}

const DEF: Required<SequenceLimits> = {
  maxCuts: 12,
  minShotFrames: 24,
  maxShotFrames: 420,
  minTravelPerShot: 0.06,
  maxStepPerFrame: 0.30,
  maxRoll: 18,
  maxFov: 112,
};

export interface SequenceInput {
  seq?: Sequence;
  shots?: ShotDef[];
  lines?: Line[];
  words?: Word[];
  fps: number;
  limits?: SequenceLimits;
  /** the voice's last frame; captions and the short should end together */
  voiceEnd?: number;
}

const d3 = (a: [number, number, number], b: [number, number, number]) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** prints one block per area and returns true when every line passed */
export const checkSequence = (inp: SequenceInput): boolean => {
  const L = { ...DEF, ...(inp.limits ?? {}) };
  const seq = inp.seq ?? sequence(inp.shots ?? []);
  const lines: string[] = [];
  let ok = true;
  const say = (pass: boolean, s: string) => {
    ok = ok && pass;
    lines.push(`${s} → ${pass ? "PASS" : "FAIL"}`);
  };

  lines.push("SEQUENCE");
  const secs = (f: number) => (f / inp.fps).toFixed(1);
  say(true, `LENGTH: ${seq.total} f = ${secs(seq.total)} s in ${seq.shots.length} shots`);
  say(seq.breaks.length <= L.maxCuts, `BREAKS: ${seq.breaks.length} (limit ${L.maxCuts}) — ${seq.cuts.length} hard cut(s) at [${seq.cuts.join(", ")}], ${seq.dips.length} dip(s) at [${seq.dips.join(", ")}]`);

  for (const s of seq.shots) {
    const tag = `${s.id} (${s.set}, f${s.from}-${s.to - 1}, ${secs(s.frames)} s, ${s.enter.t})`;
    if (s.frames < L.minShotFrames) say(false, `SHOT ${tag}: ${s.frames} f is under the ${L.minShotFrames} f minimum`);
    else if (s.frames > L.maxShotFrames) say(false, `SHOT ${tag}: ${s.frames} f is over the ${L.maxShotFrames} f maximum`);
    else say(true, `SHOT ${tag}`);

    // how far the camera travels, and the fastest single step
    let travel = 0, worst = 0, worstAt = s.from, maxRoll = 0, maxFov = 0;
    let prev = seq.at(s.from).cam;
    for (let f = s.from + 1; f < s.to; f++) {
      const c = seq.at(f).cam;
      const step = d3(c.pos, prev.pos) + d3(c.target, prev.target) * 0.5;
      travel += step;
      if (step > worst) { worst = step; worstAt = f; }
      maxRoll = Math.max(maxRoll, Math.abs(c.roll));
      maxFov = Math.max(maxFov, c.fov);
      prev = c;
    }
    say(travel >= L.minTravelPerShot, `  TRAVEL ${s.id}: ${travel.toFixed(3)} m over the shot (≥ ${L.minTravelPerShot})`);
    say(worst <= L.maxStepPerFrame, `  SPEED ${s.id}: fastest ${worst.toFixed(3)} m/f at f${worstAt} (≤ ${L.maxStepPerFrame})`);
    say(maxRoll <= L.maxRoll, `  ROLL ${s.id}: max ${maxRoll.toFixed(1)}° (≤ ${L.maxRoll})`);
    say(maxFov <= L.maxFov, `  FIELD ${s.id}: max ${maxFov.toFixed(1)}° (≤ ${L.maxFov})`);
  }

  if (inp.words?.length) {
    lines.push("");
    lines.push("VOICE");
    const w = inp.words;
    let mono = true, badAt = -1;
    for (let i = 1; i < w.length; i++) if (w[i].f0 < w[i - 1].f1) { mono = false; badAt = i; break; }
    say(mono, `WORDS: ${w.length} words, ${secs(w[w.length - 1].f1)} s${mono ? "" : ` — "${w[badAt]?.t}" starts before the word before it ends`}`);
    const last = w[w.length - 1].f1;
    say(last <= seq.total, `VOICE FITS: voice ends at f${last}, short ends at f${seq.total}`);
    const tail = seq.total - last;
    say(tail >= 0 && tail <= 3 * inp.fps, `TAIL: ${secs(Math.max(0, tail))} s of picture after the last word (≤ 3.0 s)`);
    const rate = w.length / (last / inp.fps);
    say(rate >= 2.6 && rate <= 4.6, `PACE: ${rate.toFixed(2)} words/s (2.6-4.6)`);
  }

  if (inp.lines?.length) {
    lines.push("");
    lines.push("CAPTIONS");
    const ls = inp.lines;
    let overlap = 0, outside = 0, longest = 0, longestText = "";
    for (let i = 0; i < ls.length; i++) {
      if (i && ls[i].f0 < ls[i - 1].f1) overlap++;
      if (ls[i].f1 > seq.total) outside++;
      if (ls[i].text.length > longest) { longest = ls[i].text.length; longestText = ls[i].text; }
    }
    say(overlap === 0, `NO OVERLAP: ${overlap} line(s) start before the line before them ends`);
    say(outside === 0, `INSIDE: ${outside} line(s) run past the end of the short`);
    say(longest <= 34, `WIDTH: longest line ${longest} chars ("${longestText}") (≤ 34)`);
    // SYNC: every word must be on screen while it is said. Measured by asking the SAME lineAt the Captions
    // component draws with, so this is what the viewer sees: for each word, how many frames after it starts does
    // its own line appear? A draft voice spaced evenly hid a real bug here — a line's hang covered the first
    // frames of the next line whenever the words ran together, which real speech does all the time.
    let late = 0, worst = 0, worstWord = "";
    for (const l of ls) for (const wd of l.words) {
      let lag = 0;
      while (lag <= wd.f1 - wd.f0 && lineAt(ls, wd.f0 + lag) !== l) lag++;
      if (lag > 1) { late++; if (lag > worst) { worst = lag; worstWord = wd.t; } }
    }
    say(late === 0, `SYNC: ${late} word(s) appear more than 1 frame after they are said` + (late ? ` (worst ${worst} f, "${worstWord}")` : ""));
    say(true, `LINES: ${ls.length} caption lines`);
  }

  console.log(lines.join("\n"));
  console.log(`\nSEQUENCE RESULT: ${ok ? "PASS" : "FAIL"}`);
  return ok;
};
