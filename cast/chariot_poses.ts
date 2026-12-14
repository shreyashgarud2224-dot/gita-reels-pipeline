// CAST · ON THE CHARIOT: where Krishna and Arjuna stand on the deck at Kurukshetra, and how Krishna holds the
// reins. Every short that uses the field wants the same two marks, so they live here rather than in one short.
//
// Krishna drives: he stands forward and turned towards Arjuna, a rein in each hand running to the two horses on
// that side. Arjuna stands behind and to his left, open to the camera on the +z side.
import { local, type Pose3, type V3 } from "../kit/character/skeleton";
import type { Face } from "../kit/character/skeleton";
import { blinkAt } from "../kit/character/motion";
import { stance } from "../kit/production/stance";
import { KURU } from "../kit/sets/kurukshetra";
import { ARJUNA, KRISHNA, type Figure } from "./gita";

const m2D = (m: number) => m / KURU.D_SCALE;
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
/** the deck boards, in D: what both of them stand on */
export const DECK = m2D(KURU.deck[1]);

/** where each horse's bridle is (D), for the reins: neck base, up the ~45° neck, then the head hanging nose-down */
const bridle = (z: number, hd: number): V3 => {
  const a = 0.78 - hd * 0.3, top = [0.72 + 0.7 * Math.sin(a), 1.52 + 0.7 * Math.cos(a)], h = a + 0.12 - hd;
  return [m2D(KURU.horses.x + top[0] + 0.12 * Math.cos(h)), m2D(top[1] - 0.12 * Math.sin(h)), m2D(z)];
};
const HD = [0.05, -0.1, 0.12, -0.04];
const BRIDLES = KURU.horses.z.map((z, i) => bridle(z, HD[i]));

export const KRISHNA_AT: [number, number] = [m2D(0.45), m2D(0.1)];
export const ARJUNA_AT: [number, number] = [m2D(-0.38), m2D(-0.12)];

/** Krishna at the reins. `face` overrides his default, so a shot can hold a particular expression. */
export function krishnaReins(f: number, o: { fig?: Figure; face?: Face; blinks?: number[] } = {}): Pose3 {
  const fig = o.fig ?? KRISHNA;
  const at = KRISHNA_AT, turn = 1.15;
  const hips: V3 = [at[0], DECK + 1.21, at[1]];
  const handR = local(hips, turn, 0.24, 0.72, 0.5), handL = local(hips, turn, -0.24, 0.72, 0.5);
  // each hand takes the reins of the two horses on its own side
  const [near, far] = handR[2] < handL[2] ? [BRIDLES.slice(0, 2), BRIDLES.slice(2)] : [BRIDLES.slice(2), BRIDLES.slice(0, 2)];
  return {
    ...stance({
      at, turn, floor: DECK, weight: 1, open: 0.05,
      head: { turn: 0.62, tilt: -0.04 },
      handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL,
      elbowR: dl(turn, 1, -0.4, -0.3), elbowL: dl(turn, -1, -0.4, -0.3),
      face: { ...(o.face ?? fig.face), blink: blinkAt(f, o.blinks ?? [25, 70, 110]) },
    }),
    reins: { R: near, L: far },
  };
}

/** Arjuna on the deck beside him. `bow` drops his bow hand, for the moment he lets it fall. */
export function arjunaOnDeck(f: number, o: { face?: Face; blinks?: number[]; bow?: number } = {}): Pose3 {
  const at = ARJUNA_AT, turn = 0.72, d = o.bow ?? 0;
  return stance({
    at, turn, floor: DECK, weight: -1, open: 0.08,
    lean: [0, -0.03 - 0.05 * d], head: { turn: 0.45, tilt: 0.1 + 0.22 * d },
    handR: [0.42, 0.62 - 0.34 * d, 0.32], handL: [-0.62, 0.42 - 0.3 * d, 0.2],
    elbowR: dl(turn, 1, -0.3, -0.4), elbowL: dl(turn, -1, -0.2, -0.2),
    face: { ...(o.face ?? ARJUNA.face), blink: blinkAt(f, o.blinks ?? [40, 95]) },
  });
}
