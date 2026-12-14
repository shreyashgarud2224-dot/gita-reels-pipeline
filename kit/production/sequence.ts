// KIT · PRODUCTION · SEQUENCE. Turns a shot list into a timeline the renderer and the checkers both read.
// Pure numbers: no three.js, no browser.
//
//   const SEQ = sequence(SHOTS);
//   SEQ.total                      // length of the short in frames
//   SEQ.at(F)                      // which shot is on screen, and the camera for it
//   SEQ.cuts                       // frames where the picture jumps (for checkers/camera_check.ts)
//
// A `glide` does NOT create a cut: the camera travels out of the previous shot into this one, which is what the
// measured reference grammar does most of the time. A `dip` is a cut hidden by a fade through a colour.

import { isCoverLike, isCutLike, mixCam, smoother, type FxState, type OverlayTransition, type ShotCam, type ShotDef, type Transition } from "./shots";

export interface PlacedShot extends ShotDef {
  index: number;
  frames: number;
  enter: Transition;
}

export interface FrameState {
  shot: PlacedShot;
  /** frame counted from the first frame of this shot */
  local: number;
  /** 0..1 through the shot */
  u: number;
  cam: ShotCam;
  /** 0 = fully visible, 1 = fully covered by the dip colour */
  dip: number;
  dipColor: string;
  /** a whip, zoom, wipe or iris in progress around this frame (drawn by <Short>), or null */
  fx: FxState | null;
}

export interface Sequence {
  shots: PlacedShot[];
  total: number;
  /** frames where the PICTURE JUMPS. Only hard cuts: hand these to `checkers/camera_check.ts`, which measures a cut
   *  as a real jump and fails a declared cut it cannot see. */
  cuts: number[];
  /** frames where a shot change is hidden by a fade, a wipe or an iris. No camera jump is needed, so these are NOT
   *  in `cuts`. (A whip or a zoom IS a cut, dressed up, so those are in `cuts`.) */
  dips: number[];
  /** every shot change the viewer notices: cuts + dips. This is what to count against a "max cuts" limit. */
  breaks: number[];
  sets: string[];
  at: (F: number) => FrameState;
}

export class SequenceError extends Error {}

export const sequence = (defs: ShotDef[]): Sequence => {
  if (!defs.length) throw new SequenceError("a short needs at least one shot");
  const shots: PlacedShot[] = defs.map((d, i) => {
    if (!Number.isInteger(d.from) || !Number.isInteger(d.to)) throw new SequenceError(`shot "${d.id}": from/to must be whole frames`);
    if (d.to <= d.from) throw new SequenceError(`shot "${d.id}": to (${d.to}) must be after from (${d.from})`);
    return { ...d, index: i, frames: d.to - d.from, enter: i === 0 ? { t: "cut" } : d.enter ?? { t: "cut" } };
  });
  for (let i = 1; i < shots.length; i++) {
    const a = shots[i - 1], b = shots[i];
    if (b.from !== a.to) throw new SequenceError(`shot "${b.id}" starts at ${b.from} but "${a.id}" ends at ${a.to}: shots must be back to back`);
    if (b.enter.t === "glide" && b.set !== a.set) throw new SequenceError(`shot "${b.id}" glides out of "${a.id}" but they are on different sets (${a.set} → ${b.set}): use a cut or a dip`);
    if (b.enter.t === "glide" && b.enter.frames > Math.min(a.frames, b.frames)) throw new SequenceError(`shot "${b.id}": a ${b.enter.frames} f glide is longer than the shots it joins`);
    if (b.enter.t !== "cut" && b.enter.t !== "glide" && b.enter.frames > Math.min(a.frames, b.frames)) throw new SequenceError(`shot "${b.id}": a ${b.enter.frames} f ${b.enter.t} is longer than the shots it joins`);
  }
  const total = shots[shots.length - 1].to;
  const cuts: number[] = [], dips: number[] = [];
  for (const s of shots.slice(1)) {
    if (isCutLike(s.enter.t)) cuts.push(s.from);
    if (isCoverLike(s.enter.t)) dips.push(s.from);
  }
  const breaks = [...cuts, ...dips].sort((a, b) => a - b);

  const camOf = (s: PlacedShot, local: number): ShotCam => s.cam(local, s.frames > 1 ? local / (s.frames - 1) : 0);

  const at = (F: number): FrameState => {
    const f = Math.max(0, Math.min(total - 1, Math.round(F)));
    let i = 0;
    while (i < shots.length - 1 && f >= shots[i].to) i++;
    const s = shots[i];
    const local = f - s.from;
    let cam = camOf(s, local);

    // a glide starts BEFORE the cut point: the tail of the previous shot already travels towards this one
    const next = shots[i + 1];
    if (next && next.enter.t === "glide") {
      const n = next.enter.frames, start = next.from - n;
      if (f >= start) cam = mixCam(cam, camOf(next, f - next.from), smoother((f - start) / n) * 0.5);
    }
    if (s.enter.t === "glide") {
      const n = s.enter.frames, prev = shots[i - 1];
      if (prev && local < n) {
        // second half of the same travel, continuing out of the previous shot's camera
        cam = mixCam(camOf(prev, f - prev.from), cam, 0.5 + smoother(local / n) * 0.5);
      }
    }

    // a dip is centred on the cut: out over the first half, in over the second
    let dip = 0, dipColor = "#000000";
    const dipOf = (sh: PlacedShot) => (sh.enter.t === "dip" ? sh.enter : null);
    const here = dipOf(s), after = next ? dipOf(next) : null;
    if (here) {
      const n = here.frames, half = n / 2;
      if (local < half) { dip = 1 - local / half; dipColor = here.color ?? "#000000"; }
    }
    if (after) {
      const n = after.frames, half = n / 2, start = next!.from - half;
      if (f >= start) { dip = Math.max(dip, (f - start) / half); dipColor = after.color ?? "#000000"; }
    }
    // a whip / zoom / wipe / iris is centred on the cut, exactly like a dip: p = -1 → 0 before it, 0 → 1 after it
    let fx: FxState | null = null;
    const fxOf = (sh: PlacedShot): OverlayTransition | null =>
      sh.enter.t === "whip" || sh.enter.t === "zoom" || sh.enter.t === "wipe" || sh.enter.t === "iris" ? sh.enter : null;
    const fxHere = fxOf(s), fxNext = next ? fxOf(next) : null;
    if (fxHere && local < fxHere.frames / 2) fx = { tr: fxHere, p: local / (fxHere.frames / 2) };
    if (fxNext) {
      const half = fxNext.frames / 2, start = next!.from - half;
      if (f >= start) fx = { tr: fxNext, p: -1 + (f - start) / half };
    }
    return { shot: s, local, u: s.frames > 1 ? local / (s.frames - 1) : 0, cam, dip: Math.min(1, dip), dipColor, fx };
  };

  return { shots, total, cuts, dips, breaks, sets: [...new Set(shots.map((s) => s.set))], at };
};

/** helper for a shot list written as durations instead of absolute frames */
export const fromDurations = (
  defs: (Omit<ShotDef, "from" | "to"> & { frames: number })[],
): ShotDef[] => {
  let f = 0;
  return defs.map((d) => {
    const { frames, ...rest } = d;
    const s = { ...rest, from: f, to: f + frames };
    f += frames;
    return s;
  });
};
