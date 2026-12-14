// KIT · SETS · OFFICE. The hook set: a modern office, the place "too busy", "stressed" and "stuck" happen. One
// room with a city in the window, a desk buried in paper, a monitor, a clock at five to twelve, a whiteboard.
// Built on kit/sets/room.ts (the shell) and kit/sets/props_modern.ts (the clutter). No downloaded assets.
//
//   import { mountOffice, OFFICE } from "../../kit/sets/office";
//   sets: { office: mountOffice }
//   a character sits at OFFICE.seat (metres; convert to D for a pose) facing +z
//
// Space: metres, x to the right, z towards the camera, y up; the middle of the floor is [0, 0, 0].
import * as THREE from "three";
import { Builder } from "../builder";
import { inkOutline, INK } from "../ink";
import { palette, mountLight, paintedSky, worldMat, contactShadow, environmentFromSky } from "../light";
import { applySiteLight } from "../character/paint";
import { buildRoom, skyPlate, windowLight } from "./room";
import { propKit } from "./props";
import { officeKit, screenPlate, ceilingPanel } from "./props_modern";
import type { SetHandle, SiteEnv } from "../production/Short";

/** every number a short needs to stage a scene in the office */
export const OFFICE = {
  D_SCALE: 0.5,
  room: { w: 5.6, d: 4.6, h: 2.9 },
  /** the key window, on the left wall; a second one on the back wall shows the city */
  window: { at: -0.2, w: 2.0, h: 1.6, sill: 0.85 },
  windowBack: { at: -1.35, w: 1.5, h: 1.5, sill: 0.95 },
  door: { at: 1.0, w: 0.95, h: 2.1 },
  /** the main desk: centre of the floor under it, size, height of its top */
  desk: { at: [0.3, -1.05] as [number, number], w: 1.6, d: 0.75, h: 0.75 },
  /** where the worker's chair is, behind the desk (facing +z, towards the camera) */
  seat: { at: [0.3, -1.72] as [number, number], h: 0.48 },
  /** a clear spot to stand in front of the desk, and a second for someone at the door */
  standFront: [0.9, 0.2] as [number, number],
  standDoor: [2.25, 1.0] as [number, number],
};

// Palette. Measured targets (references/STYLE_SHEET.md): luma mean 0.21, saturation mean 0.38, p90 0.57. The study
// taught: the WALLS carry the mid-range saturation because they fill the frame (~0.4), small props carry the strong
// colour (capped near 0.58), the floor is dark, and something unlit and bright (window, screen) holds the top end.
const WALL = "#88BC98", FLOOR = "#7C766C", CEIL = "#D6D1C4", TRIM = "#E2DED2";
const DESK_TOP = "#B08655", METAL = "#8C939B", DARK = "#2E3138", LIGHT = "#E6E3DA";
const ACCENT = ["#B05F48", "#41709C", "#C9A04E", "#4F8259", "#7A5A92", "#C47A8A"];
const PAPER = ["#EEEAE0", "#E3DDCE", "#F2EFE6"];
/** the painted sky is blue: as the environment light it turns a pale room cold, so it is kept low here */
const ENV_K = 0.56;
const LEAF = "#4C7A42", CLAY = ["#9E6342", "#6E7B86", "#B0764A"];

export interface OfficeEnv extends SiteEnv { night: number }

export const mountOffice = (scene: THREE.Scene, gl: THREE.WebGLRenderer): SetHandle<OfficeEnv> => {
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0;
  gl.localClippingEnabled = true;
  const O = OFFICE;
  const root = new THREE.Group();
  const P = palette("#F2EEE6", "#55618A", "#D79A3C");
  P.skyTop = new THREE.Color("#5b9ad8");
  P.horizon = new THREE.Color("#dbe8f4");

  const room = buildRoom({
    w: O.room.w, d: O.room.d, h: O.room.h,
    wall: WALL, floor: FLOOR, ceiling: CEIL, frame: TRIM, skirting: TRIM,
    windows: [
      { wall: "left", at: O.window.at, w: O.window.w, h: O.window.h, sill: O.window.sill },
      { wall: "back", at: O.windowBack.at, w: O.windowBack.w, h: O.windowBack.h, sill: O.windowBack.sill },
    ],
    doors: [{ wall: "right", at: O.door.at, w: O.door.w, h: O.door.h }],
  });
  root.add(room.g);

  const W = windowLight(root, room.windows[0], { color: "#fff0d4", elevation: 26, skew: -28, pool: 0.5 });
  room.windows.forEach((w, i) =>
    skyPlate(root, w, {
      brightness: i === 0 ? 1.0 : 0.95, top: "#9EC2E6", bottom: "#E4EEF6",
      skyline: { seed: 11 + i, far: "#B4C5D6", near: "#8EA2B6", height: i === 0 ? 0.5 : 0.62 },
    }),
  );
  const light = mountLight(scene, gl, P, { sun: W.sun, strength: 4.0, fill: 0.62, warm: "#ffe9cc", soft: 1.4, map: 2048, skyCol: "#d4d2c8", groundCol: "#c9bba4" });
  const sky = paintedSky(scene, P, light.sunDir, { halo: 0.4 });
  sky.renderOrder = -9;
  const envMap = environmentFromSky(scene, gl, sky, { intensity: ENV_K });
  // the lights and the sky belong to THIS set: parented to its root, they switch off with it when a short cuts to
  // another set (mountLight and paintedSky add them to the scene, where every set's would stay on together)
  root.add(light.sun, light.sun.target, light.sky, sky);

  // ---- furniture and clutter ----
  const B = new Builder();
  const M = {
    light: worldMat(LIGHT, { shine: 0.2 }),
    dark: worldMat(DARK, { shine: 0.35 }),
    metal: worldMat(METAL, { shine: 0.45 }),
    wood: worldMat(DESK_TOP, { shine: 0.25 }),
    paper: PAPER.map((c) => worldMat(c, { shine: 0.05 })),
    accent: ACCENT.map((c) => worldMat(c, { shine: 0.2 })),
  };
  const K = officeKit(B, M);
  const PK = propKit(B, {
    wood: M.wood, woodDark: M.dark, metal: M.metal, leaf: worldMat(LEAF, { shine: 0.1 }),
    cloth: M.accent, clay: CLAY.map((c) => worldMat(c, { shine: 0.2 })), paper: M.accent,
  });
  const BW = O.room.w / 2, BD = O.room.d / 2;
  const [dx, dz] = O.desk.at;

  // the main desk, buried. Staging: the worker sits BEHIND it facing the camera side, so the main monitor stands at
  // his right hand turned in towards him — from a camera at the front-right its screen faces the lens almost square
  // on, which is the cheat every office cartoon uses. The second monitor faces him and shows the camera its back.
  const top = K.desk([dx, 0, dz], O.desk.w, O.desk.d, O.desk.h, { drawers: true });
  const scrA = K.monitor([dx - 0.62, top, dz - 0.2], 0.6, { rot: 1.15 });
  const scrB = K.monitor([dx + 0.66, top, dz - 0.04], 0.46, { rot: -2.3 });
  K.keyboard([dx - 0.02, top, dz - 0.24], { rot: 0.0 });
  K.paperStack([dx - 0.6, top, dz + 0.2], 14, { seed: 3 });
  K.paperStack([dx - 0.56, top + 0.17, dz + 0.18], 8, { seed: 4 });
  K.paperStack([dx + 0.6, top, dz + 0.16], 18, { seed: 5 });
  K.paperStack([dx + 0.1, top, dz + 0.24], 5, { seed: 6 });
  K.mug([dx + 0.3, top, dz + 0.27], { seed: 2 });
  K.mug([dx + 0.2, top, dz + 0.12], { seed: 5 });
  K.phone([dx - 0.25, top, dz + 0.2], { rot: 0.3 });
  K.penCup([dx + 0.32, top, dz - 0.26], { seed: 3 });
  const nA = [Math.sin(scrA.rotY), Math.cos(scrA.rotY)];
  K.notes([scrA.pos[0] + nA[0] * 0.006, scrA.pos[1] + 0.13, scrA.pos[2] + nA[1] * 0.006], 3, 0.46, 0.08, { seed: 8, rot: scrA.rotY });
  K.chair([O.seat.at[0], 0, O.seat.at[1] - 0.05], { rot: 0, seat: O.seat.h });
  K.bin([dx + 1.05, 0, dz + 0.1], { seed: 4, full: 1 });

  // the back wall: cabinets with binders, a printer, a plant, a crate of files on the floor
  K.cabinet([0.95, 0, -BD + 0.3], 0.5, 1.05, { drawers: 3 });
  K.cabinet([1.5, 0, -BD + 0.3], 0.5, 1.05, { drawers: 3 });
  K.binderRow([1.22, 1.05, -BD + 0.3], 1.0, { seed: 9, h: 0.3 });
  K.cabinet([2.3, 0, -BD + 0.3], 0.6, 0.72, { drawers: 2 });
  K.printer([2.3, 0.72, -BD + 0.32]);
  PK.plant([2.35, 0, -1.2], 0.95, { seed: 12 });
  K.paperStack([1.95, 0, -1.55], 8, { seed: 13 });
  PK.crate([-1.9, 0, -1.9], 0.5, { seed: 14, rot: 0.15 });
  K.paperStack([-1.9, 0.38, -1.9], 7, { seed: 15 });
  K.binderRow([-0.62, 0, -BD + 0.3], 0.55, { seed: 16, h: 0.32 });

  // a shelf along the left wall under the window, more binders and a plant
  B.at([-BW + 0.25, 0, -0.2], [0, Math.PI / 2, 0], 1, () => {
    B.box(1.9, 0.04, 0.34, M.wood, 0, 0.6, 0, 0.008);
    for (const sx of [-1, 0, 1]) B.box(0.04, 0.6, 0.32, M.metal, sx * 0.92, 0.3, 0, 0.006);
  });
  B.at([-BW + 0.25, 0.62, -0.2], [0, Math.PI / 2, 0], 1, () => {
    K.binderRow([-0.5, 0, 0], 0.8, { seed: 17, h: 0.22 });
    K.paperStack([0.35, 0, 0], 6, { seed: 18 });
  });
  PK.plant([-BW + 0.3, 0.62, 0.55], 0.5, { seed: 19 });
  PK.plant([-2.15, 0, 1.4], 0.9, { seed: 20 });
  // a visitor's chair in front of the desk (empty: someone is expected, or just left)
  K.chair([2.15, 0, -0.35], { rot: -Math.PI / 2 - 0.4, seat: 0.46, mat: M.accent[1] });

  // a rug under the desk area, bordered (a single flat slab reads as a hole in the floor)
  B.at([dx, 0, dz + 0.1], [0, 0, 0], 1, () => {
    B.box(2.6, 0.016, 2.0, worldMat("#8C5B45", { shine: 0.06 }), 0, 0.008, 0, 0.01);
    B.box(2.4, 0.02, 1.8, worldMat("#A9805F", { shine: 0.06 }), 0, 0.01, 0, 0.01);
  });

  const furniture = B.done();
  root.add(furniture);

  // ---- on the walls ----
  const BW2 = new Builder();
  const KW = officeKit(BW2, M);
  KW.whiteboard([0.15, 1.65, -BD + 0.03], 1.25, 0.8, { seed: 21 });
  KW.clock([1.35, 2.2, -BD + 0.03], 0.19, { at: [11, 55] });
  KW.notes([-0.2, 1.35, -BD + 0.02], 5, 0.5, 0.25, { seed: 22 });
  KW.notes([BW - 0.02, 1.4, -1.1], 6, 0.7, 0.4, { seed: 23, rot: -Math.PI / 2 });
  // a calendar and a framed certificate on the right wall
  BW2.at([BW - 0.02, 1.55, -0.2], [0, -Math.PI / 2, 0], 1, () => {
    BW2.box(0.36, 0.5, 0.012, M.paper[0], 0, 0, 0, 0.002);
    BW2.box(0.36, 0.12, 0.016, M.accent[0], 0, 0.19, 0, 0.002);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++)
      BW2.box(0.05, 0.05, 0.016, (i * 5 + j) % 7 === 3 ? M.accent[0] : M.paper[1], -0.13 + j * 0.065, 0.06 - i * 0.075, 0.002, 0);
  });
  const wallStuff = BW2.done();
  root.add(wallStuff);

  // the lit things: the two screens and the ceiling panels
  screenPlate(root, scrA, { seed: 3, brightness: 1.05 });
  screenPlate(root, scrB, { seed: 7, brightness: 1.0, accent: "#5E9E6A" });
  for (const [x, z] of [[-1.2, -1.0], [1.2, -1.0], [-1.2, 1.0], [1.2, 1.0]] as [number, number][])
    ceilingPanel(root, [x, O.room.h - 0.005, z], 1.1, 0.5, { brightness: 1.1 });

  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; });
  INK.color.set("#1f1e24");
  inkOutline(room.g, { width: 0.018, min: 2.4, max: 6 });
  inkOutline(furniture, { width: 0.014, min: 2.2, max: 5.5 });
  inkOutline(wallStuff, { width: 0.012, min: 2.0, max: 5 });
  contactShadow(root, dx, 0, dz, O.desk.w * 0.42, O.desk.d * 0.5, 0.1, P);

  scene.add(root);
  const chars = new THREE.Group();
  chars.scale.setScalar(O.D_SCALE);
  root.add(chars);

  const env: OfficeEnv = {
    night: 0,
    character: {
      key: { dir: W.sun, color: "#fff4e4", strength: 1.0 },
      shadow: "#3d4048",
      shadowStrength: 0.6,
      shadowLength: 1.8,
      color: "#fff2e2",
      ambient: "#9ea4a6",
      plate: { color: "#fffdf8", ambient: "#ece8e4" },
    },
  };

  return {
    root,
    chars,
    load: async () => {},
    update: (_F, cam) => {
      INK.color.set("#1f1e24");
      scene.environment = envMap;
      scene.environmentIntensity = ENV_K;
      scene.fog = null;
      light.fit(cam, 12, 5);
      scene.userData.camera = cam;
      return env;
    },
    siteLight: (group, e) => {
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, plate: e.character.plate, lamps: [] });
    },
  };
};
