// TESTBED · ACTING: each character's pose as a PURE function of the frame. No three.js, no browser, so every frame
// renders on its own and the checkers can measure any frame without rendering it.
// Everything is in D (head widths), in the characters' group space, which sits on the room floor.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { stepWalk, talk, blinkAt, faceChange, ramp, mix, mix3, type StepPlan } from "../../kit/character/motion";
import { STUDENT, STUDENT_LIFT, FRIEND, FRIEND_ASK } from "./cast";
import { BEATS, DESK, FRIEND_FROM, FRIEND_TO, STUDENT_AT, WORDS, m2D, D_SCALE, say } from "./layout";

export const HAND_R = 0.08 * D_SCALE;
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
/** the characters play to a fixed point near the camera, so bodies do not spin when the camera moves */
const PLAY_TO: [number, number] = [1.35, 1.6];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

type Stance = {
  at: [number, number]; turn: number; weight?: 1 | -1; open?: number; lean?: [number, number]; bend?: [number, number];
  head?: Pose3["head"]; handR: V3; handL: V3; handRAt?: V3; handLAt?: V3; elbowR?: V3; elbowL?: V3; face: Face;
};
const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);
/** a resting stance: weight on one leg, the free foot open and a little forward (the free foot rests on its toe) */
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1;
  const c = local([o.at[0], 1.21, o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w };
  const free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.22), heading: g + 0.55 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.9 * w, 0, 0.45), kneeB = dl(g, -0.25 * w, 0, 1);
  return {
    hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head,
    footR: w > 0 ? support : free, footL: w > 0 ? free : support,
    kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL),
    elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face,
  };
}

const speaking = (base: Face, f: number): Face => {
  const s = talk(f, WORDS);
  return s.talking ? { ...base, mouth: "talk", talk: s.mouth } : base;
};

// ---------------- the student: stands at the desk, slumps, is asked, answers, looks up, reads ----------------
const ST = D2(STUDENT_AT), ST_TURN = towards(ST, PLAY_TO) - 0.1;
/** where his right hand rests on the desk top (the ball just touching it) */
export const STUDENT_HAND_ON_DESK: V3 = [m2D(DESK.at[0] - 0.10), m2D(DESK.h + HAND_R + 0.001), m2D(DESK.at[1] - 0.22)];

export function studentPose(f: number): Pose3 {
  const slump = ramp(f, BEATS.slump, BEATS.slump + 16);
  const lift = ramp(f, BEATS.lift, BEATS.lift + 14);
  const decide = ramp(f, BEATS.decide, BEATS.decide + 12);
  const answering = f >= BEATS.studentAnswers[0] && f < BEATS.studentAnswers[1];
  const toFriend = ramp(f, BEATS.friendTalks[0] - 10, BEATS.friendTalks[0] + 6) * (1 - lift);

  let face: Face = faceChange({ ...STUDENT.face }, STUDENT_LIFT, Math.max(lift, decide));
  face = { ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, [52, 140, 268, 392, 470, 548])) };
  if (answering) face = speaking(face, f);

  // the free hand hangs; the other rests on the desk. He sinks on the slump and straightens on the lift.
  const handL: V3 = [-0.5, 0.3 + 0.08 * lift, 0.14];
  return stance({
    at: ST, turn: ST_TURN, weight: 1, open: 0.08,
    lean: [mix(0, -0.05, toFriend), -0.03 - 0.1 * slump * (1 - lift) + 0.04 * decide],
    bend: [0.02, -0.02 - 0.06 * slump * (1 - lift)],
    head: {
      turn: mix(0.18, -0.3, toFriend) + 0.1 * lift,
      tilt: mix(0.22 * slump * (1 - lift), -0.12, lift),
      dy: answering ? 0.012 * Math.sin(f * 0.9) : 0,
    },
    handR: [0.52, 0.34, 0.16], handRAt: STUDENT_HAND_ON_DESK,
    handL,
    elbowR: dl(ST_TURN, 1, -0.25, -0.3), elbowL: dl(ST_TURN, -1, -0.25, -0.3),
    face,
  });
}

// ---------------- the friend: walks in, asks, waits ----------------
const FROM = D2(FRIEND_FROM), TO = D2(FRIEND_TO), HEADING = towards(FROM, TO), STEPS = 5;
const STRIDE = (Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]) - 0.07) / (STEPS - 1);
export const FRIEND_WALK: StepPlan = { f0: BEATS.friendWalks, origin: FROM, heading: HEADING, L: STRIDE, width: 0.17, steps: STEPS, height: 1.21, drop: 0.12 };
export const FRIEND_WALK_END = BEATS.friendWalks + Math.ceil(STEPS * 10.6);
const FR_FACE_TURN = mix(towards(TO, ST), towards(TO, PLAY_TO), 0.55);

/** the friend is only on screen once he has walked in */
export function friendPose(f: number): Pose3 | null {
  if (f < BEATS.friendWalks - 2) return null;
  const w = stepWalk(FRIEND_WALK, f);
  const turn = mix(HEADING, FR_FACE_TURN, ramp(f, FRIEND_WALK_END - 4, FRIEND_WALK_END + 10));
  const sw = 0.28 * w.forwardR;
  let handR: V3 = local(w.hips, turn, 0.5, 0.3, 0.12 - sw);
  const handL: V3 = local(w.hips, turn, -0.5, 0.3, 0.12 + sw);
  // a small open-palm gesture on the question
  const g = ramp(f, BEATS.friendTalks[0] - 6, BEATS.friendTalks[0] + 6) * (1 - ramp(f, BEATS.friendTalks[1], BEATS.friendTalks[1] + 14));
  handR = mix3(handR, local(w.hips, turn, 0.72, 0.84, 0.46), g);

  const asking = f >= BEATS.friendTalks[0] && f < BEATS.friendTalks[1];
  let face = faceChange(FRIEND.face, FRIEND_ASK, ramp(f, BEATS.friendTalks[0] - 8, BEATS.friendTalks[0]));
  face = { ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, [say("friend") + 20, 330, 430, 520])) };
  if (asking) face = speaking(face, f);

  return {
    hips: w.hips, turn, lean: [0, 0.04 * w.env], footR: w.footR, footL: w.footL, handR, handL,
    elbowPoleR: dl(turn, 1, -0.3, -0.4), elbowPoleL: dl(turn, -1, -0.3, -0.4),
    kneePoleR: dl(turn, 0.2, 0, 1), kneePoleL: dl(turn, -0.2, 0, 1),
    head: { turn: mix(0.1, 0.26, ramp(f, FRIEND_WALK_END, FRIEND_WALK_END + 12)), tilt: 0.04 },
    face,
  };
}
