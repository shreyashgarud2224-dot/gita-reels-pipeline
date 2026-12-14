// SETS · EXPRESSIONS: Krishna's and Arjuna's faces, for review. Each stands on the field, lit from the front, with a
// close camera; one expression is held for 30 f. FaceTurn shows Krishna's calm face turning to rage and back, so the
// change itself can be judged (it uses faceChange: eyes inside a blink, then the mouth).
import { keys, type ShotCam, type ShotDef } from "../../kit/production/shots";
import type { ShortSpec } from "../../kit/production/Short";
import { local, type Face, type Pose3, type V3 } from "../../kit/character/skeleton";
import { blinkAt, faceChange } from "../../kit/character/motion";
import { stance } from "../../kit/production/stance";
import { KURU, mountKurukshetra } from "../../kit/sets/kurukshetra";
import { ARJUNA, ARJUNA_FACES, KRISHNA, KRISHNA_FACES } from "../../cast/gita";
import { FPS, HEIGHT, WIDTH } from "./layout";

const m2D = (m: number) => m / KURU.D_SCALE;
const C = (pos: [number, number, number], target: [number, number, number], fov: number): ShotCam => ({ pos, target, fov, roll: 0 });
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

export const HOLD = 30;
export const K_NAMES = Object.keys(KRISHNA_FACES) as (keyof typeof KRISHNA_FACES)[];
export const A_NAMES = Object.keys(ARJUNA_FACES) as (keyof typeof ARJUNA_FACES)[];
export const EXPR_FRAMES = HOLD * (K_NAMES.length + A_NAMES.length);

// open ground left of the chariot, facing the sun (+z), so the far army and the hills are the background
const K_AT: [number, number] = [-8, 12], A_AT: [number, number] = [-12, 12];
const HEAD_Y = 1.33;   // m, about the middle of the face

/** a portrait camera 2.9 m in front of the face, a touch to the side so the face is not dead flat; aimed at the
 *  hips' x/z (the head sits over them) */
const portrait = (pose: Pose3, side: number): ShotCam => {
  const hx = pose.hips[0] * KURU.D_SCALE, hz = pose.hips[2] * KURU.D_SCALE;
  return C([hx + side * 0.6, HEAD_Y + 0.08, hz + 2.85], [hx, HEAD_Y + 0.1, hz], 22);
};

function krishna(face: Face, f: number): Pose3 {
  const turn = 0.18;
  return stance({
    at: [m2D(K_AT[0]), m2D(K_AT[1])], turn, weight: 1, open: 0.05,
    head: { turn: 0.12, tilt: -0.03 },
    handR: [0.42, 0.5, 0.12], handL: [-0.42, 0.5, 0.12],
    elbowR: dl(turn, 1, -0.4, -0.3), elbowL: dl(turn, -1, -0.4, -0.3),
    face: { ...face, blink: Math.max(face.blink ?? 0, blinkAt(f % HOLD, [22])) },
  });
}

function arjuna(face: Face, f: number): Pose3 {
  const turn = -0.18;
  return stance({
    at: [m2D(A_AT[0]), m2D(A_AT[1])], turn, weight: -1, open: 0.08,
    head: { turn: -0.12, tilt: 0.03 },
    handR: [0.42, 0.5, 0.12], handL: [-0.55, 0.42, 0.2],
    elbowR: dl(turn, 1, -0.3, -0.4), elbowL: dl(turn, -1, -0.2, -0.2),
    face: { ...face, blink: Math.max(face.blink ?? 0, face.eyes === "O" ? blinkAt(f % HOLD, [22]) : 0) },
  });
}

const nK = K_NAMES.length * HOLD;
const shots: ShotDef[] = [
  ...K_NAMES.map((n, i): ShotDef => ({ id: `krishna-${n}`, set: "field", from: i * HOLD, to: (i + 1) * HOLD, cam: keys([{ f: 0, cam: portrait(krishna(KRISHNA.face, 0), 1) }]), enter: { t: "cut" }, note: `Krishna: ${n}` })),
  ...A_NAMES.map((n, i): ShotDef => ({ id: `arjuna-${n}`, set: "field", from: nK + i * HOLD, to: nK + (i + 1) * HOLD, cam: keys([{ f: 0, cam: portrait(arjuna(ARJUNA.face, 0), -1) }]), enter: { t: "cut" }, note: `Arjuna: ${n}` })),
];

export const SPEC_EXPRESSIONS: ShortSpec = {
  width: WIDTH, height: HEIGHT, fps: FPS,
  shots,
  sets: { field: mountKurukshetra },
  cast: [
    { id: "krishna", style: KRISHNA.style, pose: (F) => krishna(KRISHNA_FACES[K_NAMES[Math.min(K_NAMES.length - 1, Math.floor(F / HOLD))]], F) },
    { id: "arjuna", style: ARJUNA.style, pose: (F) => arjuna(ARJUNA_FACES[A_NAMES[Math.max(0, Math.min(A_NAMES.length - 1, Math.floor((F - nK) / HOLD)))]], F) },
  ],
  lines: [],
  background: "#e9dcc4",
};

// ---- FaceTurn: calm → rage → calm, 3 s ----
export const TURN_FRAMES = 96;
const turnFace = (F: number): Face => {
  const { calm, rage } = KRISHNA_FACES;
  if (F < 48) return faceChange(calm, rage, (F - 24) / 10);
  return faceChange(rage, calm, (F - 72) / 10);
};
export const SPEC_FACE_TURN: ShortSpec = {
  ...SPEC_EXPRESSIONS,
  shots: [{ id: "turn", set: "field", from: 0, to: TURN_FRAMES, cam: keys([{ f: 0, cam: portrait(krishna(KRISHNA.face, 0), 1) }]), note: "Krishna: calm, rage, calm" }],
  cast: [{ id: "krishna", style: KRISHNA.style, pose: (F) => krishna(turnFace(F), F < 24 ? F + 8 : 0) }],
};
