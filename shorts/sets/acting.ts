// SETS · ACTING: the stand-ins hold still poses; the gallery is about the sets.
import { local, type Pose3, type V3 } from "../../kit/character/skeleton";
import { blinkAt } from "../../kit/character/motion";
import { seated, stance } from "../../kit/production/stance";
import { KURU } from "../../kit/sets/kurukshetra";
import { OFFICE } from "../../kit/sets/office";
import { HOME } from "../../kit/sets/home";
import { WORKER, STANDIN, PARENT, YOUNG } from "./cast";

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

// ---- the home set ----
const h2D = (m: number) => m / HOME.D_SCALE;

/** the young one at the table, hands by the notebook, head turned up and to his left towards the parent */
export function youngPose(f: number): Pose3 {
  const [sx, sz] = HOME.seat.at, [tx, tz] = HOME.table.at, top = HOME.table.h, turn = 0;
  const on = (x: number, z: number): V3 => [h2D(tx + x), h2D(top) + HAND_R + 0.01, h2D(tz + z)];
  return seated({
    at: [h2D(sx), h2D(sz)], turn, seat: h2D(HOME.seat.h), reach: 0.7,
    lean: [0, 0.16], bend: [0, 0.06],
    head: { turn: 0.55, tilt: 0.1 },
    handR: [0, 0, 0], handL: [0, 0, 0],
    handRAt: on(-0.16, -0.12), handLAt: on(0.2, -0.1),
    elbowR: dl(turn, -1, -0.4, -0.2), elbowL: dl(turn, 1, -0.4, -0.2),
    face: { ...YOUNG.face, blink: blinkAt(f, [40, 120]) },
  });
}

/** the parent behind his shoulder: one hand on her hip, the other raised, making the point */
export function parentPose(f: number): Pose3 {
  const at: [number, number] = [h2D(HOME.standParent[0]), h2D(HOME.standParent[1])];
  const turn = -0.75;
  return stance({
    at, turn, weight: 1, open: 0.06,
    lean: [0, 0.06],
    head: { turn: -1.0, tilt: 0.12 },
    handR: [0.42, 1.15, 0.45], handL: [-0.5, 0.22, 0.05],
    elbowR: dl(turn, 1, -0.6, 0.0), elbowL: dl(turn, -1.2, 0.1, -0.3),
    face: { ...PARENT.face, blink: blinkAt(f, [70, 150]) },
  });
}
