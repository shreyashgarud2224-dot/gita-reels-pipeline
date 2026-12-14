// SETS · LAYOUT: a silent gallery of the kit's sets, for looking at them and measuring them before a short uses them.
// No voice and no captions: every shot is a fixed length. Each set's own marks come from the set file.
import { keys, type ShotCam, type ShotDef } from "../../kit/production/shots";

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
const C = (pos: [number, number, number], target: [number, number, number], fov: number, roll = 0): ShotCam => ({ pos, target, fov, roll });

/** OFFICE 1 · wide: the room, the city in the window, him behind a desk of paper */
export const officeWide = keys([
  { f: 0, cam: C([2.3, 1.9, 1.95], [0.05, 1.0, -1.25], 52, -1.0) },
  { f: 40, cam: C([2.15, 1.85, 1.6], [0.08, 1.02, -1.25], 50, -0.6), over: 26 },
]);
/** OFFICE 2 · close: over the paper, his face and the screen */
export const officeClose = keys([
  { f: 0, cam: C([1.85, 1.5, 0.45], [0.15, 1.2, -1.55], 42, 0.4) },
  { f: 34, cam: C([1.72, 1.47, 0.25], [0.15, 1.21, -1.55], 40, 0.0), over: 22 },
]);

/** FIELD 1 · wide: the chariot alone between the armies, the far army across the horizon */
export const fieldWide = keys([
  { f: 0, cam: C([8.2, 1.75, 10.5], [1.3, 1.7, -2.0], 48, -0.8) },
  { f: 44, cam: C([7.6, 1.7, 9.2], [1.35, 1.72, -2.0], 46, -0.4), over: 28 },
]);
/** FIELD 2 · low: under the standard, the wheel and the horses against the sky */
export const fieldLow = keys([
  { f: 0, cam: C([-2.9, 0.55, 3.6], [1.6, 2.1, -1.2], 52, 1.0) },
  { f: 36, cam: C([-2.6, 0.6, 3.2], [1.6, 2.15, -1.2], 50, 0.6), over: 24 },
]);
/** FIELD 3 · reverse: from behind the chariot towards the other army, into the sun */
export const fieldReverse = keys([
  { f: 0, cam: C([-1.5, 2.0, -7.5], [-2.2, 1.7, 6.0], 50, 0.6) },
  { f: 36, cam: C([-1.3, 1.95, -6.8], [-2.2, 1.7, 6.0], 48, 0.2), over: 24 },
]);

export const SHOTS: ShotDef[] = [
  { id: "office-wide", set: "office", from: 0, to: 75, cam: officeWide, note: "the office, establishing" },
  { id: "office-close", set: "office", from: 75, to: 140, cam: officeClose, enter: { t: "cut" }, note: "the worker and the screen" },
  { id: "field-wide", set: "field", from: 140, to: 230, cam: fieldWide, enter: { t: "dip", frames: 14, color: "#fff6e8" }, note: "the field, establishing" },
  { id: "field-low", set: "field", from: 230, to: 290, cam: fieldLow, enter: { t: "cut" }, note: "the chariot from below" },
  { id: "field-reverse", set: "field", from: 290, to: 350, cam: fieldReverse, enter: { t: "cut" }, note: "the other army" },
];
export const FRAMES = 350;
