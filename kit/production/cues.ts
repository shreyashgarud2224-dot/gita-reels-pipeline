// KIT · PRODUCTION · CUES. Sound cue times come from the animation code, never typed by hand: a footstep cue is
// derived from the same StepPlan the legs are posed from, so re-timing the walk re-times its footsteps.
//
//   const CUES = cueList([
//     ...stepCues(FRIEND_WALK, { sfx: "footsteps", db: -17 }),
//     ...breakCues(SEQ),
//     { f: BEATS.decide, sfx: "page turn", db: -13 },
//   ]);
//
// Write it to `cues.json` and hand that to `audio/sound.py`, which mixes it under the voice.
// No three.js and no browser here, so a plain node script can print the JSON.

import { STEP_F, type StepPlan } from "../character/motion";
import type { Sequence } from "./sequence";

/** one entry of cues.json, exactly as `audio/sound.py` reads it */
export interface Cue {
  /** frame number (sound.py is given the same --fps) */
  f: number;
  /** a library id, or search words that must all match */
  sfx?: string;
  /** a sound file instead of the library, relative to cues.json */
  file?: string;
  /** level relative to the voice in LU (default -9; about -16 for footsteps and background detail) */
  db?: number;
  /** -1 left … 1 right */
  pan?: number;
  seed?: number;
  rate?: number;
  max?: number;
  /** instead of sfx/file: the music bed changes here (a name in sound.py's --music-lib, e.g. "calm", or a file) */
  music?: string;
  /** instead of sfx/file: the ambience bed changes here — a short that cuts between an office and a battlefield
   *  wants the room tone to change with the picture */
  ambience?: string;
  /** free-text, ignored by sound.py, kept so a cue list reads like a spot sheet */
  note?: string;
}

export interface StepCueOpts {
  sfx?: string;
  db?: number;
  /** left/right spread, so alternating feet are not in the same spot */
  pan?: number;
  /** a tiny speed change per step so repeats never sound identical */
  vary?: number;
}

/**
 * One cue per footfall of a walk. `stepWalk` plants a foot every STEP_F frames starting at the plan's f0, with the
 * feet alternating, so the landings are f0, f0 + STEP_F, f0 + 2·STEP_F … for `steps` steps.
 */
export const stepCues = (plan: StepPlan, o: StepCueOpts = {}): Cue[] => {
  const out: Cue[] = [];
  for (let i = 0; i < plan.steps; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    out.push({
      f: Math.round(plan.f0 + i * STEP_F),
      sfx: o.sfx ?? "footsteps",
      db: o.db ?? -17,
      pan: (o.pan ?? 0.22) * side,
      seed: i,
      rate: 1 + (o.vary ?? 0.05) * (i % 3 === 0 ? -1 : i % 3 === 1 ? 0 : 1),
      note: `step ${i + 1}/${plan.steps}`,
    });
  }
  return out;
};

export interface BreakCueOpts {
  /** sound on a hard cut; leave it out for no sound on cuts (the reference grammar often has none) */
  cut?: string;
  /** sound on a dip transition */
  dip?: string;
  db?: number;
}

/** a cue on every shot change the viewer notices, taken straight from the sequence */
export const breakCues = (seq: Sequence, o: BreakCueOpts = {}): Cue[] => {
  const out: Cue[] = [];
  if (o.cut) for (const f of seq.cuts) out.push({ f, sfx: o.cut, db: o.db ?? -12, note: "hard cut" });
  if (o.dip) for (const f of seq.dips) out.push({ f: f - 4, sfx: o.dip, db: o.db ?? -11, note: "dip" });
  return out;
};

/** merge, sort by frame and drop anything before frame 0 */
export const cueList = (cues: Cue[]): Cue[] => cues.filter((c) => c.f >= 0).sort((a, b) => a.f - b.f);

/**
 * `sound.py` warns when the whole short has a stretch longer than 4 s with no effect in it, because a silent
 * picture reads as a dropout. This reports those gaps before you mix, so they can be filled from the shot list.
 */
export const cueGaps = (cues: Cue[], total: number, fps: number, maxGap = 4): { from: number; to: number; seconds: number }[] => {
  // a change of music is not an effect; a cue with `max` covers its stretch (a ticking clock fills it)
  const fx = cues.filter((c) => !c.music && !c.ambience).sort((a, b) => a.f - b.f);
  const out: { from: number; to: number; seconds: number }[] = [];
  let end = 0;
  for (const f of [...fx.map((c) => c.f), total]) {
    const g = (f - end) / fps;
    if (g > maxGap) out.push({ from: end, to: f, seconds: Math.round(g * 10) / 10 });
    const c = fx.find((x) => x.f === f);
    end = Math.max(end, f, c?.max ? f + Math.round(c.max * fps) : f);
  }
  return out;
};
