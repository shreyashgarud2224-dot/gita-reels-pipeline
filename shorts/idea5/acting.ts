// IDEA 5 · ACTING: what each figure is doing on each frame. Every beat comes from `layout.ts`, which takes it
// from the voice, so re-narrating the script re-times the performance with it.
import { local, type Face, type Pose3, type V3 } from "../../kit/character/skeleton";
import { blinkAt, faceChange } from "../../kit/character/motion";
import { seated, stance } from "../../kit/production/stance";
import { OFFICE } from "../../kit/sets/office";
import { HOME } from "../../kit/sets/home";
import { ARJUNA_FACES, HANUMAN_FACES, KRISHNA_FACES, NARADA_FACES } from "../../cast/gita";
import { arjunaOnDeck, krishnaReins } from "../../cast/chariot_poses";
import { PARENT } from "../sets/cast";
import { BEATS, FPS, HANUMAN_AT, L, NARADA_AT, m2D } from "./layout";
import { BUSY, BUSY_LOOKS_UP } from "./cast";

const HAND_R = 0.08;
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
export { HAND_R };

/** 0 at f <= a, 1 at f >= b, eased between */
const ramp = (f: number, a: number, b: number) => {
  const u = Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a)));
  return u * u * (3 - 2 * u);
};

// ---------------- the office ----------------
/** The busy one, at his desk. Head down over the paper the whole short, until the last line turns the question
 *  back on him: then he lifts his head and looks out. */
export function busyPose(f: number): Pose3 {
  const [sx, sz] = OFFICE.seat.at, top = OFFICE.desk.h, [dx, dz] = OFFICE.desk.at;
  const up = ramp(f, BEATS.lookUp - 6, BEATS.lookUp + 16);
  const turn = 0.12 - 0.1 * up;
  // HAND_R is in metres (that is how checkers/contacts reads it), so convert it before adding it in D:
  // the hand's CENTRE sits one radius above the desk, which puts its underside on the wood.
  const hand = (x: number): V3 => [m2D(dx + x), m2D(top + HAND_R) + 0.008, m2D(dz - 0.2 + 0.08 * up)];
  return seated({
    at: [m2D(sx), m2D(sz)], turn, seat: m2D(OFFICE.seat.h), reach: 0.7,
    lean: [0, 0.16 - 0.2 * up], bend: [0, 0.06 - 0.07 * up],
    head: { turn: -0.42 + 0.42 * up, tilt: 0.26 - 0.4 * up },
    handR: [0, 0, 0], handL: [0, 0, 0],
    handRAt: hand(-0.16), handLAt: hand(0.16),
    elbowR: dl(turn, -1, -0.4, -0.2), elbowL: dl(turn, 1, -0.4, -0.2),
    // the face changes inside a blink, never on a cut
    face: { ...faceChange(BUSY.face, BUSY_LOOKS_UP, up), blink: blinkAt(f, [30, 120, 210, 300]) },
  });
}

// ---------------- the chariot ----------------
/** Arjuna's inner weather, line by line: he speaks his excuses, hears who else it was not, and ends in grief.
 *  (`/channel_private` note: Arjuna's face carries his state; Krishna's stays calm except in rage.) */
function arjunaFace(f: number): Face {
  if (f < BEATS.reveal) return ARJUNA_FACES.confusion;       // listing what he has to carry
  if (f < BEATS.crisis) return ARJUNA_FACES.listening;       // being told it was him
  if (f < BEATS.chose) return ARJUNA_FACES.grief;            // the crisis named
  return ARJUNA_FACES.resolve;
}

export function arjunaPose(f: number): Pose3 {
  // the bow hand falls as the grief lands, and comes back up when he is chosen
  const drop = ramp(f, BEATS.crisis, BEATS.crisis + 24) * (1 - ramp(f, BEATS.chose, BEATS.chose + 30));
  return arjunaOnDeck(f, { face: arjunaFace(f), bow: drop, blinks: [40, 150, 260, 380, 520, 700, 900, 1100] });
}

/** Krishna is calm by default and only softens into compassion as he answers. */
function krishnaFace(f: number): Face {
  const q = ramp(f, BEATS.chose, BEATS.chose + 20);
  return faceChange(KRISHNA_FACES.calm, KRISHNA_FACES.compassion, q);
}

/** The gesture of choosing: on "chose" his right hand comes up off the reins, open, towards Arjuna, holds through
 *  "a family, a kingdom and a war", and goes back to the reins as he answers. The rein simply follows the hand. */
export function krishnaPose(f: number): Pose3 {
  const p = krishnaReins(f, { face: krishnaFace(f), blinks: [60, 200, 330, 470, 610, 780, 980, 1160] });
  const g = ramp(f, BEATS.chose + 6, BEATS.chose + 20) * (1 - ramp(f, L[11] + 10, L[11] + 30));
  if (g <= 0) return p;
  // hips → the open hand, raised to the chest and forward, a little across towards Arjuna (turn 1.15 is Krishna's)
  const to = local(p.hips, 1.15, 0.16, 0.98, 0.66);
  return { ...p, handR: mixV(p.handR, to, g), head: { turn: 0.62 + 0.12 * g, tilt: -0.04 } };
}
const mixV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ---------------- the home ----------------
// The same office worker, now at his own table, and his wife standing over his shoulder. DRAFT: the wife is the
// gallery's placeholder parent (shorts/sets/cast.ts), not a signed-off design.
const h2D = (m: number) => m / HOME.D_SCALE;

/** The family man: hunched over the table, head down, on "a stressed family man". On "a family" in the montage he
 *  looks up and round at her. */
export function busyHomePose(f: number): Pose3 {
  const [sx, sz] = HOME.seat.at, [tx, tz] = HOME.table.at, top = HOME.table.h, turn = 0;
  const look = ramp(f, BEATS.family - 2, BEATS.family + 12);
  const on = (x: number, z: number): V3 => [h2D(tx + x), h2D(top + HAND_R) + 0.008, h2D(tz + z)];
  return seated({
    at: [h2D(sx), h2D(sz)], turn, seat: h2D(HOME.seat.h), reach: 0.7,
    lean: [0, 0.22 - 0.1 * look], bend: [0, 0.08 - 0.04 * look],
    head: { turn: 0.55 * look, tilt: 0.34 - 0.3 * look },
    handR: [0, 0, 0], handL: [0, 0, 0],
    handRAt: on(-0.18, -0.14), handLAt: on(0.18, -0.12),
    elbowR: dl(turn, -1, -0.4, -0.2), elbowL: dl(turn, 1, -0.4, -0.2),
    face: { ...faceChange(BUSY.face, BUSY_LOOKS_UP, look), blink: blinkAt(f, [610, 640, 1000]) },
  });
}

/** His wife, behind his left shoulder, one hand on her hip and the other making the point at him. */
export function wifePose(f: number): Pose3 {
  const at: [number, number] = [h2D(HOME.standParent[0]), h2D(HOME.standParent[1])];
  const turn = -0.75, beat = 0.06 * Math.sin(f / 5);   // the raised hand keeps time with what she is saying
  return stance({
    at, turn, weight: 1, open: 0.06,
    lean: [0, 0.06],
    head: { turn: -1.0, tilt: 0.12 },
    handR: [0.42, 1.15 + beat, 0.45], handL: [-0.5, 0.22, 0.05],
    elbowR: dl(turn, 1, -0.6, 0.0), elbowL: dl(turn, -1.2, 0.1, -0.3),
    face: { ...PARENT.face, blink: blinkAt(f, [620, 1005]) },
  });
}

// ---------------- the grove ----------------
// DRAFT: Narada and Hanuman are still waiting on Shreyash's sign-off (pipeline-tests/characters-newcast/
// narada-hanuman-v1.png). The poses are the ones drafted in shorts/sets/newcast.ts, given a little life.

/** Narada: the veena in his left hand, his right raised as if he has just made his point; cheerful, then knowing
 *  on "a lifelong celibate". */
export function naradaPose(f: number): Pose3 {
  const turn = 0.2, t = f - L[5], k = ramp(f, L[5] + 26, L[5] + 40);
  return stance({
    at: [m2D(NARADA_AT[0]), m2D(NARADA_AT[1])], turn, weight: 1, open: 0.06,
    head: { turn: 0.1 + 0.08 * Math.sin(t / 18), tilt: -0.05 + 0.05 * k },
    handR: [0.5, 0.78 + 0.05 * Math.sin(t / 9), 0.3], handL: [-0.46, 0.3, 0.26],
    elbowR: dl(turn, 1, -0.2, -0.3), elbowL: dl(turn, -1, -0.5, -0.2),
    face: { ...faceChange(NARADA_FACES.cheerful, NARADA_FACES.knowing, k), blink: blinkAt(f, [L[5] + 22, L[5] + 70]) },
  });
}

/** Hanuman: the mace in his right hand, his left open at his chest; devoted, eyes lowering on "renounced the world". */
export function hanumanPose(f: number): Pose3 {
  const turn = -0.16, t = f - L[6], k = ramp(f, L[6] + 30, L[6] + 46);
  return stance({
    at: [m2D(HANUMAN_AT[0]), m2D(HANUMAN_AT[1])], turn, weight: -1, open: 0.1,
    head: { turn: -0.08 - 0.06 * Math.sin(t / 20), tilt: 0.04 + 0.1 * k },
    handR: [0.58, 0.34, 0.22], handL: [-0.3, 0.62 + 0.04 * k, 0.34],
    elbowR: dl(turn, 1, -0.45, -0.2), elbowL: dl(turn, -1, -0.3, 0.1),
    face: { ...faceChange(HANUMAN_FACES.devoted, HANUMAN_FACES.listen, k), blink: blinkAt(f, [L[6] + 18, L[6] + 64]) },
  });
}

/** frames per second is only needed here for the comment above; exported so checks.ts can reuse it */
export const ACTING_FPS = FPS;
