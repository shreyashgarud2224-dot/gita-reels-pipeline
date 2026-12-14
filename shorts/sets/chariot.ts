// SETS · CHARIOT: Krishna and Arjuna on the chariot, for reviewing their design. Three shots: the two of them, then
// each close.
import { keys, type ShotCam, type ShotDef } from "../../kit/production/shots";
import type { ShortSpec } from "../../kit/production/Short";
import { mountKurukshetra } from "../../kit/sets/kurukshetra";
import { ARJUNA, KRISHNA, type Figure } from "../../cast/gita";
import { arjunaOnDeck, krishnaReins } from "../../cast/chariot_poses";
import { FPS, HEIGHT, WIDTH } from "./layout";

const C = (pos: [number, number, number], target: [number, number, number], fov: number, roll = 0): ShotCam => ({ pos, target, fov, roll });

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
    { id: "krishna", style: k.style, pose: (F) => krishnaReins(F, { fig: k }) },
    { id: "arjuna", style: ARJUNA.style, pose: (F) => arjunaOnDeck(F) },
  ],
  lines: [],
  background: "#e9dcc4",
});
export const SPEC_CHARIOT = spec(KRISHNA);
