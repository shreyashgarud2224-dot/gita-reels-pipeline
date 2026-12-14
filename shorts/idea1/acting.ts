// IDEA 1 · ACTING: what each figure is doing on each frame. Every beat comes from `layout.ts`, which takes it from
// the voice, so re-narrating the script re-times the performance with it.
//
// One man in three places: standing in his room shouting at the ceiling, sitting at his own table, at his office
// desk, and out under the open sky in the grove. Each place has its own pose function, and spec.ts shows each one
// only in that place's shots, so the functions never have to agree with each other.
import { local, type Face, type Pose3, type V3 } from "../../kit/character/skeleton";
import { blinkAt, faceChange, mix3, ramp } from "../../kit/character/motion";
import { seated, stance } from "../../kit/production/stance";
import { OFFICE } from "../../kit/sets/office";
import { HOME } from "../../kit/sets/home";
import { ARJUNA_FACES, KRISHNA_FACES } from "../../cast/gita";
import { arjunaOnDeck, krishnaReins } from "../../cast/chariot_poses";
import { BEATS, EDIT, L, SEEK_GROVE, SEEK_STAND, m2D, shotById } from "./layout";
import { FRIEND, SEEKER_FACES as SF } from "./cast";

/** a hand's radius in metres (checks/contacts reads it in metres) */
export const HAND_R = 0.08;
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
const inShot = (f: number, id: string) => { const s = shotById(id); return f >= s.from && f < s.to; };
const from = (id: string) => shotById(id).from;
const BLINKS = [20, 95, 170, 260, 345, 430, 520, 610, 700, 790, 880, 980, 1070, 1160, 1250, 1340, 1430, 1530, 1620, 1720, 1810];

// ---------------- the home, standing ----------------
/** standing in his room: the hook (arms up), "manifesting" (arms flung wide), "where's my car?" (hands out),
 *  "how badly you want it" (fists, straining) and "that guy from college" (arms folded, side look) */
export function seekerStandPose(f: number): Pose3 {
  const at: [number, number] = [m2D(SEEK_STAND[0]), m2D(SEEK_STAND[1])], turn = 0.12;
  let handR: V3, handL: V3, head = { turn: 0, tilt: -0.12 }, face: Face = SF.shout, lean: [number, number] = [0, -0.04];
  let elbowR = dl(turn, 1, -0.3, -0.2), elbowL = dl(turn, -1, -0.3, -0.2);
  if (f < EDIT.punch) {
    // both fists pumping at the ceiling, one pump per wish (house, car, job)
    const pump = (w: number) => Math.exp(-Math.pow((f - w) / 5, 2));
    const p = pump(EDIT.house) + pump(EDIT.car) + pump(EDIT.job);
    handR = [0.5, 1.78 + 0.1 * p, 0.18]; handL = [-0.5, 1.78 + 0.1 * p, 0.18];
    head = { turn: 0, tilt: -0.3 - 0.05 * p };
    face = SF.shout;
  } else if (f < from("six-months")) {
    // "I am manifesting!": arms flung wide and high, chest out, a huge grin
    const k = ramp(f, EDIT.punch, EDIT.punch + 8);
    handR = mix3([0.5, 1.78, 0.18], [0.92, 1.45, 0.3], k); handL = mix3([-0.5, 1.78, 0.18], [-0.92, 1.45, 0.3], k);
    head = { turn: 0, tilt: -0.18 }; lean = [0, -0.08];
    face = SF.hopeful;
  } else if (f < from("want-now")) {
    // "So where's my car?": both hands out, palms up, a little bounce on "car"
    const b = 0.05 * Math.exp(-Math.pow((f - (L[6] + 20)) / 6, 2));
    handR = [0.62, 0.78 + b, 0.42]; handL = [-0.62, 0.78 + b, 0.42];
    head = { turn: 0.1, tilt: -0.06 }; face = SF.demand;
    elbowR = dl(turn, 1, -0.6, 0); elbowL = dl(turn, -1, -0.6, 0);
  } else if (f < from("side-eye")) {
    // wanting it with everything he has: fists clenched in front of him, trembling
    const t = 0.012 * Math.sin(f * 2.3);
    handR = [0.3 + t, 0.82, 0.42]; handL = [-0.3 - t, 0.82, 0.42];
    head = { turn: 0, tilt: 0.06 }; lean = [0, 0.08]; face = SF.strain;
    elbowR = dl(turn, 1, -0.5, -0.1); elbowL = dl(turn, -1, -0.5, -0.1);
  } else {
    // arms folded, the long side look
    handR = [-0.26, 0.88, 0.34]; handL = [0.24, 0.82, 0.36];
    head = { turn: 0.32, tilt: 0.04 }; face = SF.sideEye;
    elbowR = dl(turn, 1, -0.4, 0.3); elbowL = dl(turn, -1, -0.4, 0.3);
  }
  return stance({
    at, turn, weight: 1, open: 0.12, lean, head, handR, handL, elbowR, elbowL,
    face: { ...face, blink: face.eyes === "arc" || face.eyes === "line" ? 0 : blinkAt(f, BLINKS) },
  });
}

// ---------------- the home, at the table ----------------
const h2D = (m: number) => m / HOME.D_SCALE;
const onTable = (x: number, z: number): V3 => {
  const [tx, tz] = HOME.table.at;
  return [h2D(tx + x), h2D(HOME.table.h + HAND_R) + 0.008, h2D(tz + z)];
};
/** at his own table: slumped (six months later), holding up the phone (left on read), head down onto the table
 *  (so unfair), and at the end sitting up, hands folded (stop shouting at the universe) */
export function seekerTablePose(f: number): Pose3 {
  const [sx, sz] = HOME.seat.at, turn = 0;
  const base = { at: [h2D(sx), h2D(sz)] as [number, number], turn, seat: h2D(HOME.seat.h), reach: 0.7, handR: [0, 0, 0] as V3, handL: [0, 0, 0] as V3 };
  const elbows = { elbowR: dl(turn, -1, -0.4, -0.2), elbowL: dl(turn, 1, -0.4, -0.2) };
  if (f < from("on-read")) {
    // six months later: slumped over the table, chin sinking
    const s = ramp(f, from("six-months"), from("six-months") + 30);
    return seated({ ...base, ...elbows, lean: [0, 0.2 + 0.06 * s], bend: [0, 0.1], head: { turn: 0.15, tilt: 0.3 + 0.1 * s },
      handRAt: onTable(-0.2, -0.1), handLAt: onTable(0.2, -0.12), face: { ...SF.slump, blink: blinkAt(f, BLINKS) } });
  }
  if (f < from("unfair")) {
    // left on read: the phone up in his right hand in front of his face (graphics.tsx draws the screen), left hand flat
    const tap = 0.02 * Math.sin(f / 3);
    const c = local([h2D(sx), h2D(HOME.seat.h) + 0.12, h2D(sz)], turn, 0, 0, 0);
    const k = ramp(f, L[2] + 30, L[2] + 40);
    return seated({ ...base, ...elbows, lean: [0, 0.08], bend: [0, 0.04], head: { turn: 0, tilt: 0.12 },
      handRAt: local(c, turn, 0.12, 1.12 + tap, 0.62), handLAt: onTable(0.2, -0.12),
      face: { ...faceChange(SF.wonder, SF.offended, k), blink: blinkAt(f, BLINKS) } });
  }
  if (f < from("stop")) {
    // "That is so unfair.": the head goes down onto his arms on the table, with a thud
    const d = ramp(f, L[11] + 4, L[11] + 14);
    return seated({ ...base, ...elbows, lean: [0, 0.18 + 0.28 * d], bend: [0, 0.08 + 0.1 * d], head: { turn: -0.1, tilt: 0.25 + 0.35 * d },
      handRAt: onTable(-0.2, -0.16), handLAt: onTable(0.2, -0.16), face: { ...SF.unfair, blink: blinkAt(f, BLINKS) } });
  }
  // the end: sitting up, hands folded at the chest, calm
  const c = local([h2D(sx), h2D(HOME.seat.h) + 0.12, h2D(sz)], turn, 0, 0, 0);
  return seated({ ...base, lean: [0, 0.02], bend: [0, 0], head: { turn: 0, tilt: 0.08 },
    handRAt: local(c, turn, 0.035, 0.98, 0.42), handLAt: local(c, turn, -0.035, 0.98, 0.42),
    elbowR: dl(turn, 1, -0.6, -0.1), elbowL: dl(turn, -1, -0.6, -0.1),
    face: { ...SF.peace } });
}

// ---------------- the office ----------------
const onDesk = (x: number, z = 0): V3 => {
  const [dx, dz] = OFFICE.desk.at;
  return [m2D(dx + x), m2D(OFFICE.desk.h + HAND_R) + 0.008, m2D(dz - 0.2 + z)];
};
/** at his office desk: head down (you visualized it), head down and straining (it never comes), and in the last
 *  minute head up, working steadily (act as He instructs) */
export function seekerDeskPose(f: number): Pose3 {
  const [sx, sz] = OFFICE.seat.at, turn = 0.1;
  const up = ramp(f, from("act") - 2, from("act") + 12);
  const strain = inShot(f, "never-comes") ? 1 : 0;
  const face: Face = up > 0 ? faceChange(SF.slump, SF.steady, up) : strain ? SF.strain : SF.slump;
  return seated({
    at: [m2D(sx), m2D(sz)], turn, seat: m2D(OFFICE.seat.h), reach: 0.7,
    lean: [0, 0.18 - 0.16 * up], bend: [0, 0.07 - 0.06 * up],
    head: { turn: -0.2 + 0.2 * up, tilt: 0.3 - 0.3 * up },
    handR: [0, 0, 0], handL: [0, 0, 0],
    handRAt: onDesk(-0.16, 0.06 * up), handLAt: onDesk(0.16, 0.06 * up),
    elbowR: dl(turn, -1, -0.4, -0.2), elbowL: dl(turn, 1, -0.4, -0.2),
    face: { ...face, blink: face.eyes === "line" ? 0 : blinkAt(f, BLINKS) },
  });
}

/** DRAFT design · the college friend, in the same chair: leaning right back, hands behind his head, feet planted */
export function friendPose(f: number): Pose3 {
  const [sx, sz] = OFFICE.seat.at, turn = -0.25;
  const sway = 0.03 * Math.sin(f / 14);
  return seated({
    at: [m2D(sx), m2D(sz)], turn, seat: m2D(OFFICE.seat.h), reach: 0.9,
    lean: [0, -0.2], bend: [0, -0.06],
    head: { turn: 0.25 + sway, tilt: -0.12 },
    handR: [0.22, 1.72, -0.18], handL: [-0.22, 1.72, -0.18],
    elbowR: dl(turn, 1.2, 0.4, 0.1), elbowL: dl(turn, -1.2, 0.4, 0.1),
    face: { ...FRIEND.face },
  });
}

// ---------------- the grove ----------------
/** out under the open sky: arms open to the universe (you trusted the universe), arms hanging (it didn't come),
 *  reaching up while his wishes float off him (level one), and at the end hands folded in the morning light */
export function seekerGrovePose(f: number): Pose3 {
  const at: [number, number] = [m2D(SEEK_GROVE[0]), m2D(SEEK_GROVE[1])], turn = 0.08;
  let handR: V3, handL: V3, head = { turn: 0, tilt: -0.2 }, face: Face, lean: [number, number] = [0, -0.04];
  let elbowR = dl(turn, 1, -0.4, -0.2), elbowL = dl(turn, -1, -0.4, -0.2);
  if (f < from("didnt-come")) {
    handR = [0.85, 1.3, 0.35]; handL = [-0.85, 1.3, 0.35]; head = { turn: 0, tilt: -0.32 }; face = SF.hopeful; lean = [0, -0.08];
  } else if (f < from("level-one")) {
    handR = [0.36, 0.2, 0.06]; handL = [-0.36, 0.2, 0.06]; head = { turn: 0.05, tilt: 0.22 }; face = SF.slump; lean = [0, 0.04];
  } else if (f < from("let-love")) {
    // reaching up, opening and closing the hands, as the bubbles rise off him
    const w = 0.06 * Math.sin(f / 6);
    handR = [0.55, 1.7 + w, 0.3]; handL = [-0.55, 1.7 - w, 0.3]; head = { turn: 0, tilt: -0.34 }; face = SF.wonder;
  } else {
    const c = 0.03;
    handR = [c, 1.0, 0.42]; handL = [-c, 1.0, 0.42]; head = { turn: 0, tilt: 0.1 }; face = SF.peace;
    elbowR = dl(turn, 1, -0.6, -0.1); elbowL = dl(turn, -1, -0.6, -0.1);
  }
  return stance({
    at, turn, weight: -1, open: 0.08, lean, head, handR, handL, elbowR, elbowL,
    face: { ...face, blink: face.eyes === "arc" ? 0 : blinkAt(f, BLINKS) },
  });
}

// ---------------- the field: the Law of Love ----------------
/** Krishna is calm, then softens into compassion through "He can give …"; on that line his right hand comes up off
 *  the reins, open, towards Arjuna (the same gesture as idea 5), and goes back as the line ends. */
export function krishnaPose(f: number): Pose3 {
  const q = ramp(f, BEATS.love, BEATS.love + 20);
  const p = krishnaReins(f, { face: faceChange(KRISHNA_FACES.calm, KRISHNA_FACES.compassion, q), blinks: [BEATS.love + 30, L[14] + 40] });
  const give = shotById("give");
  const g = ramp(f, BEATS.giveHand, BEATS.giveHand + 14) * (1 - ramp(f, give.to - 4, give.to + 20));
  if (g <= 0) return p;
  const to = local(p.hips, 1.15, 0.16, 0.98, 0.66);
  return { ...p, handR: mix3(p.handR, to, g), head: { turn: 0.62 + 0.12 * g, tilt: -0.04 } };
}

/** Arjuna listens, then on "remove what would pull you away from Him" his face lifts into devotion */
export function arjunaPose(f: number): Pose3 {
  const r = ramp(f, EDIT.remove + 10, EDIT.remove + 30);
  const face = f < from("give") ? ARJUNA_FACES.listening : faceChange(ARJUNA_FACES.awe, ARJUNA_FACES.devotion, r);
  return arjunaOnDeck(f, { face, bow: 0, blinks: [BEATS.love + 50, L[14] + 20] });
}
