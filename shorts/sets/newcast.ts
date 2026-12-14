// SETS · NEWCAST: Narada and Hanuman, for review. Full figures first (the tail, the mace and the veena only read in a
// wide shot), then the portraits, then their expressions one per 30 f, then a line-up beside Krishna and Arjuna so the
// four can be judged as one cast. Nothing here goes into a real short until Shreyash has signed the designs off.
import { keys, type ShotCam, type ShotDef } from "../../kit/production/shots";
import type { ShortSpec } from "../../kit/production/Short";
import { local, type Face, type Pose3, type V3 } from "../../kit/character/skeleton";
import { blinkAt } from "../../kit/character/motion";
import { stance } from "../../kit/production/stance";
import { KURU, mountKurukshetra } from "../../kit/sets/kurukshetra";
import { mountGrove } from "../../kit/sets/grove";
import { ARJUNA, HANUMAN, HANUMAN_FACES, KRISHNA, NARADA, NARADA_FACES } from "../../cast/gita";
import { FPS, HEIGHT, WIDTH } from "./layout";

const m2D = (m: number) => m / KURU.D_SCALE;
const C = (pos: [number, number, number], target: [number, number, number], fov: number): ShotCam => ({ pos, target, fov, roll: 0 });
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

export const HOLD = 30;
export const N_NAMES = Object.keys(NARADA_FACES) as (keyof typeof NARADA_FACES)[];
export const H_NAMES = Object.keys(HANUMAN_FACES) as (keyof typeof HANUMAN_FACES)[];

// each stands on his own patch of open ground, far enough apart that a close camera on one never catches the other
const N_AT: [number, number] = [-7, 12], H_AT: [number, number] = [-15, 12];
const HEAD_Y = 1.33, MID_Y = 0.95;   // m: the middle of the face, and the middle of the whole figure

/** a portrait camera 2.85 m in front of the face, a touch to the side so the face is not dead flat */
const portrait = (at: [number, number], side: number): ShotCam =>
  C([at[0] + side * 0.6, HEAD_Y + 0.08, at[1] + 2.85], [at[0], HEAD_Y + 0.1, at[1]], 22);
/** the whole figure, from the feet to a little over the head */
const full = (at: [number, number], side: number, fov = 30): ShotCam =>
  C([at[0] + side * 1.1, MID_Y + 0.25, at[1] + 4.6], [at[0] + side * 0.12, MID_Y, at[1]], fov);

/** Narada holds the veena in his left hand, his right hand raised as if he has just made his point */
function narada(face: Face, f: number): Pose3 {
  const turn = 0.2;
  return stance({
    at: [m2D(N_AT[0]), m2D(N_AT[1])], turn, weight: 1, open: 0.06,
    head: { turn: 0.1, tilt: -0.05 },
    handR: [0.5, 0.78, 0.3], handL: [-0.46, 0.3, 0.26],
    elbowR: dl(turn, 1, -0.2, -0.3), elbowL: dl(turn, -1, -0.5, -0.2),
    face: { ...face, blink: Math.max(face.blink ?? 0, face.eyes === "O" ? blinkAt(f % HOLD, [22]) : 0) },
  });
}

/** Hanuman stands with the mace in his right hand and his left hand open at his chest: the devotee, not the fighter */
function hanuman(face: Face, f: number): Pose3 {
  const turn = -0.16;
  return stance({
    at: [m2D(H_AT[0]), m2D(H_AT[1])], turn, weight: -1, open: 0.1,
    head: { turn: -0.08, tilt: 0.04 },
    handR: [0.58, 0.34, 0.22], handL: [-0.3, 0.62, 0.34],
    elbowR: dl(turn, 1, -0.45, -0.2), elbowL: dl(turn, -1, -0.3, 0.1),
    face: { ...face, blink: Math.max(face.blink ?? 0, face.eyes === "O" ? blinkAt(f % HOLD, [22]) : 0) },
  });
}

const S = (id: string, from: number, to: number, cam: ShotCam, note: string): ShotDef =>
  ({ id, set: "field", from, to, cam: keys([{ f: 0, cam }]), enter: { t: "cut" }, note });

// ---- the designs: four shots, 40 f each ----
export const CAST_FRAMES = 160;
export const SPEC_NEWCAST: ShortSpec = {
  width: WIDTH, height: HEIGHT, fps: FPS,
  shots: [
    S("narada-full", 0, 40, full(N_AT, 1), "Narada: the whole figure, with the veena"),
    S("narada-face", 40, 80, portrait(N_AT, 1), "Narada: the face"),
    S("hanuman-full", 80, 120, full(H_AT, -1), "Hanuman: the whole figure, with the tail and the mace"),
    S("hanuman-face", 120, 160, portrait(H_AT, -1), "Hanuman: the face, with the muzzle and the ears"),
  ],
  sets: { field: mountKurukshetra },
  cast: [
    { id: "narada", style: NARADA.style, pose: (F) => narada(NARADA.face, F) },
    { id: "hanuman", style: HANUMAN.style, pose: (F) => hanuman(HANUMAN.face, F) },
  ],
  lines: [],
  background: "#e9dcc4",
};

// ---- their expressions, one held per 30 f ----
const nN = N_NAMES.length * HOLD;
export const NEWFACES_FRAMES = HOLD * (N_NAMES.length + H_NAMES.length);
export const SPEC_NEWFACES: ShortSpec = {
  ...SPEC_NEWCAST,
  shots: [
    ...N_NAMES.map((n, i) => S(`narada-${n}`, i * HOLD, (i + 1) * HOLD, portrait(N_AT, 1), `Narada: ${n}`)),
    ...H_NAMES.map((n, i) => S(`hanuman-${n}`, nN + i * HOLD, nN + (i + 1) * HOLD, portrait(H_AT, -1), `Hanuman: ${n}`)),
  ],
  cast: [
    { id: "narada", style: NARADA.style, pose: (F) => narada(NARADA_FACES[N_NAMES[Math.min(N_NAMES.length - 1, Math.floor(F / HOLD))]], F) },
    { id: "hanuman", style: HANUMAN.style, pose: (F) => hanuman(HANUMAN_FACES[H_NAMES[Math.max(0, Math.min(H_NAMES.length - 1, Math.floor((F - nN) / HOLD)))]], F) },
  ],
};

// ---- the line-up: all four at 1.5 m apart, so the new two can be judged against the approved two ----
const ROW: [number, number][] = [[-1.05, 12.5], [-0.35, 12.1], [0.35, 12.1], [1.05, 12.5]];
const rowPose = (i: number, face: Face, f: number): Pose3 => {
  const turn = (i < 2 ? 1 : -1) * 0.12;
  return stance({
    at: [m2D(ROW[i][0]), m2D(ROW[i][1])], turn, weight: i % 2 ? -1 : 1, open: 0.05,
    head: { turn: -turn * 0.6, tilt: 0 },
    handR: [0.44, 0.44, 0.16], handL: [-0.44, 0.44, 0.16],
    elbowR: dl(turn, 1, -0.4, -0.3), elbowL: dl(turn, -1, -0.4, -0.3),
    face: { ...face, blink: Math.max(face.blink ?? 0, face.eyes === "O" ? blinkAt((f + i * 7) % 90, [60]) : 0) },
  });
};
export const LINEUP_FRAMES = 60;
export const SPEC_LINEUP: ShortSpec = {
  width: WIDTH, height: HEIGHT, fps: FPS,
  shots: [S("lineup", 0, LINEUP_FRAMES, C([0, 0.95, 20.6], [0, 0.86, 12.3], 40), "Krishna, Arjuna, Narada, Hanuman")],
  sets: { field: mountKurukshetra },
  cast: [
    { id: "krishna", style: KRISHNA.style, pose: (F) => rowPose(0, KRISHNA.face, F) },
    { id: "arjuna", style: ARJUNA.style, pose: (F) => rowPose(1, ARJUNA.face, F) },
    { id: "narada", style: NARADA.style, pose: (F) => rowPose(2, NARADA.face, F) },
    { id: "hanuman", style: HANUMAN.style, pose: (F) => rowPose(3, HANUMAN.face, F) },
  ],
  lines: [],
  background: "#e9dcc4",
};


// ---- Narada and Hanuman in the grove (their own calm set), for review of staging + lighting ----
export const GROVE_FRAMES = 80;
export const SPEC_GROVE: ShortSpec = {
  width: WIDTH, height: HEIGHT, fps: FPS,
  shots: [
    { ...S("narada-grove", 0, 40, full([-5, 11], 1, 32), "Narada in the grove"), set: "grove" },
    { ...S("hanuman-grove", 40, 80, full([-5, 11], -1, 32), "Hanuman in the grove"), set: "grove" },
  ],
  sets: { grove: mountGrove },
  cast: [
    { id: "narada", style: NARADA.style, pose: (F) => narada(NARADA.face, F), shots: ["narada-grove"] },
    { id: "hanuman", style: HANUMAN.style, pose: (F) => hanuman(HANUMAN.face, F), shots: ["hanuman-grove"] },
  ],
  lines: [],
  background: "#dfe6cf",
};
