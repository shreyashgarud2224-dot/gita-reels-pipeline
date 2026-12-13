// KIT · PRODUCTION · SHOTS. A short is a list of shots cut to the voice. One shot = one camera on one set for a
// span of frames. Nothing here imports three.js or touches the browser, so `checkers/sequence_check.ts` can measure
// the whole edit without rendering a single frame.
//
//   export const SHOTS: ShotDef[] = [
//     { id: "wide",  set: "study", from: 0,          to: say("cannot"), cam: wideCam },
//     { id: "close", set: "study", from: say("cannot"), to: say("open"), cam: closeCam, enter: { t: "cut" } },
//   ];
//
// The camera is a PURE function of the shot-local frame, exactly like a pose: same frame in, same camera out.

export type V3 = [number, number, number];

/** where the camera is and what it looks at, in the set's own space (metres) */
export interface ShotCam {
  pos: V3;
  target: V3;
  fov: number;
  /** roll in degrees (the reference grammar uses 4-5°, never more than 18) */
  roll: number;
}

/** how we come INTO a shot */
export type Transition =
  /** hard cut (free, and what the measured reference grammar uses for a big jump) */
  | { t: "cut" }
  /** the camera travels from the end of the shot before into this one: no cut at all. Same set only. */
  | { t: "glide"; frames: number }
  /** fade through a colour: the only transition that works between two different sets on one canvas */
  | { t: "dip"; frames: number; color?: string };

export interface ShotDef {
  id: string;
  /** which set this shot is on; a change of set forces a cut or a dip, never a glide */
  set: string;
  /** first frame of the shot in the finished short (inclusive) */
  from: number;
  /** one past the last frame (exclusive) */
  to: number;
  /** the camera, as a pure function of the frame local to this shot and of u = 0..1 through it */
  cam: (f: number, u: number) => ShotCam;
  /** how we arrive; the first shot is always a cut */
  enter?: Transition;
  /** free-text note that ends up in the production sheet and the checker report */
  note?: string;
}

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
/** smootherstep: the glide the reference camera grammar measures (no visible start or stop) */
export const smoother = (x: number) => {
  const t = clamp01(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const mixCam = (a: ShotCam, b: ShotCam, t: number): ShotCam => ({
  pos: mix3(a.pos, b.pos, t),
  target: mix3(a.target, b.target, t),
  fov: mix(a.fov, b.fov, t),
  roll: mix(a.roll, b.roll, t),
});

/**
 * The move every shot gets for free: a slow creeping push from `a` to `b`, so no hold ever reads as a freeze.
 * (`flaw_scan.py` counts a span of ≥ 12 identical frames as a frozen shot, and the camera checker fails a still camera.)
 */
export const push = (a: ShotCam, b: ShotCam): ((f: number, u: number) => ShotCam) =>
  (_f, u) => mixCam(a, b, smoother(u) * 0.82 + u * 0.18);

/** a hold that still creeps: `at` with a small push towards the target (default 2.5 % over the shot) */
export const creep = (at: ShotCam, k = 0.025): ((f: number, u: number) => ShotCam) =>
  (_f, u) => {
    const t = smoother(u) * k;
    return { ...at, pos: mix3(at.pos, at.target, t), fov: at.fov * (1 - t * 0.5) };
  };
