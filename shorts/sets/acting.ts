// SETS · ACTING: the stand-ins hold still poses; the gallery is about the sets.
import { local, type Pose3, type V3 } from "../../kit/character/skeleton";
import { blinkAt } from "../../kit/character/motion";
import { seated, stance } from "../../kit/production/stance";
import { KURU } from "../../kit/sets/kurukshetra";
import { OFFICE } from "../../kit/sets/office";
import { WORKER, STANDIN } from "./cast";

const m2D = (m: number) => m / OFFICE.D_SCALE;
const HAND_R = 0.08;
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

/** the worker, at his desk, hands on the keyboard, head turned to the screen at his right */
export function workerPose(f: number): Pose3 {
  const [sx, sz] = OFFICE.seat.at, top = OFFICE.desk.h, [dx, dz] = OFFICE.desk.at;
  const turn = 0.12;
  const kb = (x: number): V3 => [m2D(dx + x), m2D(top) + HAND_R + 0.01, m2D(dz - 0.22)];
  return seated({
    at: [m2D(sx), m2D(sz)], turn, seat: m2D(OFFICE.seat.h), reach: 0.7,
    lean: [0, 0.1], bend: [0, 0.04],
    head: { turn: -0.55, tilt: 0.08 },
    handR: [0, 0, 0], handL: [0, 0, 0],
    handRAt: kb(-0.14), handLAt: kb(0.14),
    elbowR: dl(turn, -1, -0.4, -0.2), elbowL: dl(turn, 1, -0.4, -0.2),
    face: { ...WORKER.face, blink: blinkAt(f, [30, 100]) },
  });
}

/** the stand-in, in front of the horses, for scale */
export function standinPose(f: number): Pose3 {
  const at: [number, number] = [m2D(KURU.standFront[0]), m2D(KURU.standFront[1])];
  const turn = 0.35;
  return stance({
    at, turn, weight: 1, open: 0.06,
    head: { turn: -0.25, tilt: -0.04 },
    handR: [0.5, 0.3, 0.12], handL: [-0.5, 0.3, 0.12],
    elbowR: dl(turn, 1, -0.25, -0.3), elbowL: dl(turn, -1, -0.25, -0.3),
    face: { ...STANDIN.face, blink: blinkAt(f, [180, 260, 320]) },
  });
}
