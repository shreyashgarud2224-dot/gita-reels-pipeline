// SETS · HOME: the home/kitchen set on its own, with a parent and a young one in it, for looking at it and measuring
// it before a short uses it. Three shots: the room wide, the two of them at the table, and the kitchen from the table.
import { keys, type ShotCam, type ShotDef } from "../../kit/production/shots";
import type { ShortSpec } from "../../kit/production/Short";
import { mountHome } from "../../kit/sets/home";
import { PARENT, YOUNG } from "./cast";
import { parentPose, youngPose } from "./acting";
import { FPS, HEIGHT, WIDTH } from "./layout";

const C = (pos: [number, number, number], target: [number, number, number], fov: number, roll = 0): ShotCam => ({ pos, target, fov, roll });

/** HOME 1 · wide: the kitchen along the back wall, the table, the fan */
export const homeWide = keys([
  { f: 0, cam: C([2.45, 1.6, 3.0], [0.2, 1.0, -0.95], 56, -0.8) },
  { f: 40, cam: C([2.3, 1.58, 2.75], [0.25, 1.0, -0.95], 54, -0.4), over: 26 },
]);
/** HOME 2 · the two of them: low across the table, her behind his shoulder, the kitchen window behind them */
export const homeTable = keys([
  { f: 0, cam: C([2.35, 1.3, 3.2], [0.6, 1.2, -0.5], 32, -0.5) },
  { f: 34, cam: C([2.25, 1.28, 2.95], [0.6, 1.21, -0.5], 31, -0.1), over: 22 },
]);
/** HOME 3 · the kitchen: the stove, the cooker, the plate rack, the window onto the next building */
export const homeKitchen = keys([
  { f: 0, cam: C([-1.75, 1.5, -0.15], [-0.55, 1.15, -2.3], 48, 0.4) },
  { f: 34, cam: C([-1.7, 1.48, -0.35], [-0.55, 1.15, -2.3], 46, 0.0), over: 22 },
]);

export const SHOTS_HOME: ShotDef[] = [
  { id: "home-wide", set: "home", from: 0, to: 75, cam: homeWide, note: "the home, establishing" },
  { id: "home-table", set: "home", from: 75, to: 140, cam: homeTable, enter: { t: "cut" }, note: "the parent and the young one" },
  { id: "home-kitchen", set: "home", from: 140, to: 200, cam: homeKitchen, enter: { t: "cut" }, note: "the kitchen" },
];
export const HOME_FRAMES = 200;

export const SPEC_HOME: ShortSpec = {
  width: WIDTH, height: HEIGHT, fps: FPS,
  shots: SHOTS_HOME,
  sets: { home: mountHome },
  cast: [
    { id: "young", style: YOUNG.style, pose: (F) => youngPose(F) },
    { id: "parent", style: PARENT.style, pose: (F) => parentPose(F) },
  ],
  lines: [],
  background: "#efe4d6",
};
