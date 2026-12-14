// KIT · PRODUCTION · STANCE. A character standing (or sitting) still, as a pure function: the pose every short
// needs between its moves. Moved here from shorts/testbed/acting.ts so every short and every set test can use it.
// Everything is in D (head widths), in the characters' group space.
import { local, DIM, type Pose3, type V3, type Face } from "../character/skeleton";

const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

export type Stance = {
  at: [number, number]; turn: number; weight?: 1 | -1; open?: number; lean?: [number, number]; bend?: [number, number];
  head?: Pose3["head"]; handR: V3; handL: V3; handRAt?: V3; handLAt?: V3; elbowR?: V3; elbowL?: V3; face: Face;
  /** height of the floor under the feet (D); 0 = the set's floor. For a character standing on a cart, a stage, a step. */
  floor?: number;
};
const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

/** a resting stance: weight on one leg, the free foot open and a little forward (the free foot rests on its toe) */
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, y0 = o.floor ?? 0;
  const c = local([o.at[0], y0 + 1.21, o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], y0 + 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w };
  const free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.22), heading: g + 0.55 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.9 * w, 0, 0.45), kneeB = dl(g, -0.25 * w, 0, 1);
  return {
    hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head,
    footR: w > 0 ? support : free, footL: w > 0 ? free : support,
    kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL),
    elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face, ground: o.floor,
  };
}

export type Seat = {
  at: [number, number]; turn: number; lean?: [number, number]; bend?: [number, number];
  head?: Pose3["head"]; handR: V3; handL: V3; handRAt?: V3; handLAt?: V3; elbowR?: V3; elbowL?: V3; face: Face;
  /** seat height (D): a desk chair is ~0.95 D (0.48 m) */
  seat: number;
  /** how far forward of the hips the feet rest (D) */
  reach?: number;
};

/** sitting on a chair or a stool: hips at seat height, knees forward and up, both feet flat on the floor */
export function seated(o: Seat): Pose3 {
  const g = o.turn, reach = o.reach ?? 0.62;
  const c = local([o.at[0], o.seat + 0.12, o.at[1]], g, 0, 0, 0);
  const fR = { p: local([o.at[0], 0.034, o.at[1]], g, 0.2, 0, reach), heading: g + 0.12 };
  const fL = { p: local([o.at[0], 0.034, o.at[1]], g, -0.2, 0, reach - 0.05), heading: g - 0.12 };
  return {
    hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head,
    footR: fR, footL: fL,
    kneePoleR: dl(g, 0.1, 1, 1.5), kneePoleL: dl(g, -0.1, 1, 1.5),
    handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL),
    elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face,
  };
}
