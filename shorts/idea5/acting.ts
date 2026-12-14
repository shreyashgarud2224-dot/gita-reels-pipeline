// IDEA 5 · ACTING: what each figure is doing on each frame. Every beat comes from `layout.ts`, which takes it
// from the voice, so re-narrating the script re-times the performance with it.
import { local, type Face, type Pose3, type V3 } from "../../kit/character/skeleton";
import { blinkAt, faceChange } from "../../kit/character/motion";
import { seated } from "../../kit/production/stance";
import { OFFICE } from "../../kit/sets/office";
import { ARJUNA_FACES, KRISHNA_FACES } from "../../cast/gita";
import { arjunaOnDeck, krishnaReins } from "../../cast/chariot_poses";
import { BEATS, FPS, m2D } from "./layout";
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

export function krishnaPose(f: number): Pose3 {
  return krishnaReins(f, { face: krishnaFace(f), blinks: [60, 200, 330, 470, 610, 780, 980, 1160] });
}

/** frames per second is only needed here for the comment above; exported so checks.ts can reuse it */
export const ACTING_FPS = FPS;
