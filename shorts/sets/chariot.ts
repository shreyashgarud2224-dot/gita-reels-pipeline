// SETS · CHARIOT: Krishna and Arjuna on the chariot, for reviewing their design. Three shots: the two of them, then
// each close. A second composition swaps in the white-faced Krishna for comparison.
import { keys, type ShotCam, type ShotDef } from "../../kit/production/shots";
import type { ShortSpec } from "../../kit/production/Short";
import { local, type Pose3, type V3 } from "../../kit/character/skeleton";
import { blinkAt } from "../../kit/character/motion";
import { stance } from "../../kit/production/stance";
import { KURU, mountKurukshetra } from "../../kit/sets/kurukshetra";
import { ARJUNA, KRISHNA, KRISHNA_WHITE, type Figure } from "../../cast/gita";
import { FPS, HEIGHT, WIDTH } from "./layout";

const m2D = (m: number) => m / KURU.D_SCALE;
const C = (pos: [number, number, number], target: [number, number, number], fov: number, roll = 0): ShotCam => ({ pos, target, fov, roll });
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
const FLOOR = m2D(KURU.deck[1]);

/** where each horse's bridle is (D), for the reins: neck base, up the ~45° neck, then the head hanging nose-down */
const bridle = (z: number, hd: number): V3 => {
  const a = 0.78 - hd * 0.3, top = [0.72 + 0.7 * Math.sin(a), 1.52 + 0.7 * Math.cos(a)], h = a + 0.12 - hd;
  return [m2D(KURU.horses.x + top[0] + 0.12 * Math.cos(h)), m2D(top[1] - 0.12 * Math.sin(h)), m2D(z)];
};
const HD = [0.05, -0.1, 0.12, -0.04];
const BRIDLES = KURU.horses.z.map((z, i) => bridle(z, HD[i]));

export function krishnaPose(f: number, fig: Figure = KRISHNA): Pose3 {
  const at: [number, number] = [m2D(0.45), m2D(0.1)], turn = 1.15;
  const hips: V3 = [at[0], FLOOR + 1.21, at[1]];
  const handR = local(hips, turn, 0.24, 0.72, 0.5), handL = local(hips, turn, -0.24, 0.72, 0.5);
  // each hand takes the reins of the two horses on its own side
  const [near, far] = handR[2] < handL[2] ? [BRIDLES.slice(0, 2), BRIDLES.slice(2)] : [BRIDLES.slice(2), BRIDLES.slice(0, 2)];
  return {
    ...stance({
      at, turn, floor: FLOOR, weight: 1, open: 0.05,
      head: { turn: 0.62, tilt: -0.04 },
      handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL,
      elbowR: dl(turn, 1, -0.4, -0.3), elbowL: dl(turn, -1, -0.4, -0.3),
      face: { ...fig.face, blink: blinkAt(f, [25, 70, 110]) },
    }),
    reins: { R: near, L: far },
  };
}

export function arjunaPose(f: number): Pose3 {
  const at: [number, number] = [m2D(-0.38), m2D(-0.12)], turn = 0.72;
  return stance({
    at, turn, floor: FLOOR, weight: -1, open: 0.08,
    lean: [0, -0.03], head: { turn: 0.45, tilt: 0.1 },
    handR: [0.42, 0.62, 0.32], handL: [-0.62, 0.42, 0.2],
    elbowR: dl(turn, 1, -0.3, -0.4), elbowL: dl(turn, -1, -0.2, -0.2),
    face: { ...ARJUNA.face, blink: blinkAt(f, [40, 95]) },
  });
}

export const SHOTS_CHARIOT: ShotDef[] = [
  { id: "two", set: "field", from: 0, to: 40, cam: keys([{ f: 0, cam: C([4.0, 3.0, 4.2], [0.0, 2.6, 0.0], 36, -0.5) }]), note: "both on the chariot" },
  { id: "krishna", set: "field", from: 40, to: 80, cam: keys([{ f: 0, cam: C([3.4, 2.9, 1.0], [0.45, 2.85, 0.1], 30, 0) }]), enter: { t: "cut" }, note: "Krishna close" },
  { id: "arjuna", set: "field", from: 80, to: 120, cam: keys([{ f: 0, cam: C([0.6, 2.8, 3.6], [-0.38, 2.55, -0.12], 32, 0.3) }]), enter: { t: "cut" }, note: "Arjuna close" },
];

const spec = (k: Figure): ShortSpec => ({
  width: WIDTH, height: HEIGHT, fps: FPS,
  shots: SHOTS_CHARIOT,
  sets: { field: mountKurukshetra },
  cast: [
    { id: "krishna", style: k.style, pose: (F) => krishnaPose(F, k) },
    { id: "arjuna", style: ARJUNA.style, pose: (F) => arjunaPose(F) },
  ],
  lines: [],
  background: "#e9dcc4",
});
export const SPEC_CHARIOT = spec(KRISHNA);
export const SPEC_CHARIOT_WHITE = spec(KRISHNA_WHITE);
