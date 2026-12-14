// KIT · SETS · HOME. The family hook set: an Indian home's kitchen and the dining table beside it, where "what will
// people say", "when will you settle down" and "why can't you be like your cousin" get said. The kitchen runs along
// the back wall under a window onto the next building; the table stands in the middle of the floor; a ceiling fan
// turns overhead. Built on kit/sets/room.ts (the shell) and kit/sets/props_home.ts (the clutter). No downloaded
// assets.
//
//   import { mountHome, HOME } from "../../kit/sets/home";
//   sets: { home: mountHome }
//   someone sits at HOME.seat (behind the table, facing +z); a parent stands at HOME.standParent or HOME.standStove
//
// Space: metres, x to the right, z towards the camera, y up; the middle of the floor is [0, 0, 0].
import * as THREE from "three";
import { Builder } from "../builder";
import { inkOutline, INK } from "../ink";
import { palette, mountLight, paintedSky, worldMat, contactShadow, environmentFromSky } from "../light";
import { applySiteLight } from "../character/paint";
import { buildRoom, skyPlate, windowLight } from "./room";
import { propKit, lampPlate } from "./props";
import { officeKit, ceilingPanel } from "./props_modern";
import { homeKit, ceilingFan } from "./props_home";
import type { SetHandle, SiteEnv } from "../production/Short";

/** every number a short needs to stage a scene at home */
export const HOME = {
  D_SCALE: 0.5,
  room: { w: 5.6, d: 4.8, h: 2.9 },
  /** the key window on the left wall; the kitchen window on the back wall looks at the next building */
  window: { at: 0.3, w: 1.4, h: 1.3, sill: 0.9 },
  windowBack: { at: -1.35, w: 1.25, h: 1.0, sill: 1.2 },
  door: { at: 1.0, w: 0.95, h: 2.1 },
  /** the kitchen counter along the back wall: its centre on the floor, length, depth, height */
  counter: { at: [-1.1, -2.09] as [number, number], len: 3.4, d: 0.62, h: 0.86 },
  stove: [-0.35, -2.1] as [number, number],
  fridge: [1.1, -2.05] as [number, number],
  /** the dining table in the middle of the floor */
  table: { at: [0.35, 0.3] as [number, number], w: 1.3, d: 0.8, h: 0.76 },
  /** the chair behind the table (its sitter faces +z, towards the camera) */
  seat: { at: [0.35, -0.32] as [number, number], h: 0.46 },
  /** clear spots to stand: behind the sitter's left shoulder (looming over him, still facing the camera side), and
   *  at the stove (facing the counter) */
  standParent: [0.98, -0.74] as [number, number],
  standStove: [-0.35, -1.4] as [number, number],
  fan: [0.35, 0.3] as [number, number],
};

// Palette: a warm peach wall carries the mid-range saturation (it fills the frame), the counter is black granite with
// white tiles behind, the cabinets a muted teal, the fridge maroon. Steel everywhere, which is what makes it read as
// an Indian kitchen at a glance. Bright things: the sky in both windows, the tube light, the lamp at the shrine.
const WALL = "#E6BC9C", FLOOR = "#B8AA96", CEIL = "#EFE7DA", TRIM = "#F1EADC";
const GRANITE = "#2E2B2E", CABINET = "#5E8F88", STEEL = "#B5BAC0", DARK = "#2B2A2E", WHITE = "#EDEAE2", GROUT = "#B9B2A6";
const WOOD = "#A6825F", WOOD_DARK = "#735644", FRIDGE = "#94403F";
const ACCENT = ["#C4503C", "#3F78B0", "#D5A43F", "#D88A2E", "#5F8F4E", "#8A5A9A"];
const PAPER = ["#F2EEE4", "#E6DFCF"];
const LEAF = "#4E7D45", CLAY = ["#A8643E", "#7B6A5A", "#B98552"];
/** the painted sky is blue: as the environment light it cools a warm room, so it is kept low */
const ENV_K = 0.5;

export interface HomeEnv extends SiteEnv { fan: number }

export const mountHome = (scene: THREE.Scene, gl: THREE.WebGLRenderer): SetHandle<HomeEnv> => {
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.12;   // a home is lit softer and brighter than the office
  gl.localClippingEnabled = true;
  const H = HOME;
  const root = new THREE.Group();
  const P = palette("#F6EEE2", "#55618A", "#D79A3C");
  P.skyTop = new THREE.Color("#5b9ad8");
  P.horizon = new THREE.Color("#e4ecf2");

  const room = buildRoom({
    w: H.room.w, d: H.room.d, h: H.room.h,
    wall: WALL, floor: FLOOR, ceiling: CEIL, frame: TRIM, skirting: "#B88E6E",
    windows: [
      { wall: "left", at: H.window.at, w: H.window.w, h: H.window.h, sill: H.window.sill },
      { wall: "back", at: H.windowBack.at, w: H.windowBack.w, h: H.windowBack.h, sill: H.windowBack.sill },
    ],
    doors: [{ wall: "right", at: H.door.at, w: H.door.w, h: H.door.h }],
  });
  root.add(room.g);

  const W = windowLight(root, room.windows[0], { color: "#ffe6c0", elevation: 28, skew: -22, pool: 0.55 });
  skyPlate(root, room.windows[0], { brightness: 1.0, top: "#9EC2E6", bottom: "#E8EEF2" });
  // the back window looks straight at the next building: a wall of flats, warm, a few windows lit
  skyPlate(root, room.windows[1], { brightness: 0.95, top: "#A9C6E4", bottom: "#E6E9EA", skyline: { seed: 31, far: "#D6B79A", near: "#C29874", lit: "#F6E3B0", height: 0.78 } });
  const light = mountLight(scene, gl, P, { sun: W.sun, strength: 4.2, fill: 0.78, warm: "#ffe6c8", soft: 1.4, map: 2048, skyCol: "#d8d0c4", groundCol: "#cdb99f" });
  const sky = paintedSky(scene, P, light.sunDir, { halo: 0.4 });
  sky.renderOrder = -9;
  const envMap = environmentFromSky(scene, gl, sky, { intensity: ENV_K });
  // lights and sky belong to THIS set (see office.ts): parented to its root, they switch off with it
  root.add(light.sun, light.sun.target, light.sky, sky);

  const M = {
    granite: worldMat(GRANITE, { shine: 0.5 }),
    cabinet: worldMat(CABINET, { shine: 0.2 }),
    steel: worldMat(STEEL, { shine: 0.75 }),
    dark: worldMat(DARK, { shine: 0.35 }),
    white: worldMat(WHITE, { shine: 0.35 }),
    grout: worldMat(GROUT, { shine: 0.05 }),
    wood: worldMat(WOOD, { shine: 0.25 }),
    woodDark: worldMat(WOOD_DARK, { shine: 0.2 }),
    fridge: worldMat(FRIDGE, { shine: 0.4 }),
    accent: ACCENT.map((c) => worldMat(c, { shine: 0.25 })),
    paper: PAPER.map((c) => worldMat(c, { shine: 0.05 })),
  };
  const B = new Builder();
  const K = homeKit(B, M);
  const PK = propKit(B, {
    wood: M.wood, woodDark: M.woodDark, metal: M.steel, leaf: worldMat(LEAF, { shine: 0.1 }),
    cloth: M.accent, clay: CLAY.map((c) => worldMat(c, { shine: 0.2 })), paper: M.accent,
  });
  const OK = officeKit(B, { light: M.white, dark: M.dark, metal: M.steel, wood: M.wood, paper: M.paper, accent: M.accent });
  const BW = H.room.w / 2, BD = H.room.d / 2;

  // ---- the kitchen, along the back wall ----
  const [cx, cz] = H.counter.at;
  const top = K.counter([cx, 0, cz], H.counter.len, H.counter.d, H.counter.h);
  const xL = cx - H.counter.len / 2, xR = cx + H.counter.len / 2, wx0 = H.windowBack.at - H.windowBack.w / 2 - 0.04, wx1 = H.windowBack.at + H.windowBack.w / 2 + 0.04;
  // tiles behind the counter: a band up to the window sill, then full height either side of the window
  K.tiles([cx, top, -BD + 0.002], H.counter.len, H.windowBack.sill - top, { seed: 3, accent: 0.04 });
  K.tiles([(xL + wx0) / 2, H.windowBack.sill, -BD + 0.002], wx0 - xL, 0.6, { seed: 4, accent: 0.04 });
  K.tiles([(wx1 + xR) / 2, H.windowBack.sill, -BD + 0.002], xR - wx1, 0.6, { seed: 5, accent: 0.04 });
  const [sx, sz] = H.stove;
  K.stove([sx, top, sz]);
  K.cooker([sx - 0.17, top + 0.118, sz - 0.02]);
  K.kadhai([sx + 0.17, top + 0.118, sz - 0.02]);
  K.vessel([sx - 0.62, top, cz - 0.08], 0.1, 0.13, { lid: true });
  K.vessel([sx - 0.82, top, cz - 0.12], 0.075, 0.1);
  K.spiceBox([sx + 0.6, top, cz + 0.05]);
  K.fruit([-2.2, top, cz + 0.05], { seed: 9 });
  PK.pot([-2.55, top, cz - 0.1], 0.3, { seed: 4, lid: true });
  B.box(0.34, 0.02, 0.24, M.wood, -1.6, top + 0.01, cz + 0.08, 0.006, [0, 0.2, 0]);          // chopping board
  K.jars([-1.75, top, cz - 0.2], 0.5, { seed: 6 });
  // the sink, in front of the window: a steel basin set into the granite, a tap
  B.box(0.6, 0.012, 0.42, M.steel, H.windowBack.at, top + 0.004, cz + 0.02, 0.004);
  B.box(0.52, 0.014, 0.34, M.grout, H.windowBack.at, top + 0.006, cz + 0.02, 0.004);
  B.cyl(0.018, 0.28, M.steel, H.windowBack.at, top + 0.14, cz - 0.2, [0, 0, 0], 10);
  B.box(0.022, 0.022, 0.16, M.steel, H.windowBack.at, top + 0.27, cz - 0.13, 0.006);

  // over the counter: the plate rack right of the window, a shelf of jars left of it, the filter on the left wall
  K.plateRack([0.05, 1.55, -BD + 0.002], 0.9, { seed: 4 });
  const sh = K.wallShelf([-2.3, 1.62, -BD + 0.002], 0.7);
  K.jars([-2.3, sh, -BD + 0.14], 0.6, { seed: 7 });
  K.filter([-BW + 0.002, 1.5, -1.55], { rot: Math.PI / 2 });
  const [fx, fz] = H.fridge;
  K.fridge([fx, 0, fz], 0.66, 1.62, { seed: 8 });
  PK.basket([fx, 1.68, fz + 0.05], 0.14, { seed: 5 });
  PK.plant([1.85, 0, -2.0], 0.85, { seed: 12 });
  PK.sack([2.3, 0, -1.6], 0.2, { seed: 3 });

  // ---- the dining table ----
  const [tx, tz] = H.table.at;
  const tt = K.table([tx, 0, tz], H.table.w, H.table.d, H.table.h);
  K.chair([H.seat.at[0], 0, H.seat.at[1] - 0.04], { seat: H.seat.h });
  K.chair([tx - H.table.w / 2 - 0.28, 0, tz], { rot: Math.PI / 2, seat: H.seat.h });
  K.chair([tx + 0.25, 0, tz + 0.62], { rot: Math.PI - 0.15, seat: H.seat.h });
  // the young one's things: books, an open notebook, a phone, a glass; dinner laid at the end
  PK.bookStack([tx - 0.38, tt, tz - 0.08], 4, { seed: 7, w: 0.24 });
  B.box(0.3, 0.008, 0.22, M.paper[0], tx + 0.02, tt + 0.004, tz - 0.06, 0.002, [0, -0.1, 0]);     // the open notebook
  B.box(0.006, 0.01, 0.22, M.grout, tx + 0.02, tt + 0.009, tz - 0.06, 0, [0, -0.1, 0]);
  OK.phone([tx + 0.3, tt, tz - 0.1], { rot: 0.4 });
  K.place([tx + 0.42, tt, tz + 0.22], { rot: 0.3 });
  K.place([tx - 0.4, tt, tz + 0.24], { rot: -0.2 });
  OK.mug([tx + 0.16, tt, tz + 0.1], { seed: 3 });

  // the rug under the table: bordered (a single flat slab reads as a hole in the floor)
  B.at([tx, 0, tz + 0.05], [0, 0, 0], 1, () => {
    B.box(2.4, 0.016, 1.9, worldMat("#A85A48", { shine: 0.06 }), 0, 0.008, 0, 0.01);
    B.box(2.2, 0.02, 1.7, worldMat("#D3A27E", { shine: 0.06 }), 0, 0.01, 0, 0.01);
  });
  // a doormat at the door and a pair of slippers by it
  B.box(0.7, 0.014, 0.45, M.accent[4], BW - 0.45, 0.007, H.door.at, 0.008);
  for (const s of [-1, 1]) B.box(0.1, 0.02, 0.26, M.accent[1], BW - 0.6 + s * 0.07, 0.01, H.door.at - 0.4, 0.02, [0, s * 0.12, 0]);
  PK.plant([-2.3, 0, 1.5], 0.9, { seed: 20 });

  const furniture = B.done();
  root.add(furniture);

  // ---- on the walls ----
  const BW2 = new Builder();
  const KW = homeKit(BW2, M), OW = officeKit(BW2, { light: M.white, dark: M.dark, metal: M.steel, wood: M.wood, paper: M.paper, accent: M.accent });
  KW.calendar([BW - 0.004, 1.55, -0.45], { rot: -Math.PI / 2, seed: 10 });
  KW.shrine([BW - 0.004, 1.42, -1.45], { rot: -Math.PI / 2 });
  OW.clock([fx, 2.3, -BD + 0.03], 0.17, { at: [8, 40] });
  // the tube light above the kitchen window: housing here, the lit tube is an unlit plate below
  BW2.box(1.25, 0.06, 0.07, M.white, H.windowBack.at, 2.4, -BD + 0.035, 0.01);
  // a curtain in the doorway, half drawn
  const PW = propKit(BW2, { wood: M.wood, woodDark: M.woodDark, metal: M.steel, leaf: M.accent[4], cloth: [M.accent[2], M.accent[0]], clay: [M.white], paper: M.paper });
  PW.hanging([BW - 0.06, 2.12, H.door.at + 0.2], 0.55, 1.75, { seed: 3, rot: -Math.PI / 2 });
  // a family photo frame and a mirror on the left wall
  PW.wallArt([-BW + 0.004, 1.75, 1.45], 0.42, 0.32, { seed: 8, rot: Math.PI / 2 });
  const wallStuff = BW2.done();
  root.add(wallStuff);

  // the lit things: the tube, the shrine lamp's flame
  ceilingPanel(root, [H.windowBack.at, 2.4, -BD + 0.075], 1.12, 0.035, { brightness: 1.15 }).rotation.set(0, 0, 0);
  lampPlate(root, [BW - 0.15, 1.42 + 0.08, -1.45 + 0.15], 0.045, { color: "#ffcf6e", brightness: 1.4 });

  // the ceiling fan, over the table; it turns in update()
  const fan = ceilingFan(root, [H.fan[0], H.room.h, H.fan[1]], M);

  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; });
  INK.color.set("#1f1e24");
  inkOutline(room.g, { width: 0.018, min: 2.4, max: 6 });
  inkOutline(furniture, { width: 0.014, min: 2.2, max: 5.5 });
  inkOutline(wallStuff, { width: 0.012, min: 2.0, max: 5 });
  inkOutline(fan.group, { width: 0.012, min: 2.0, max: 5 });
  contactShadow(root, tx, 0, tz, H.table.w * 0.5, H.table.d * 0.6, 0.1, P);
  contactShadow(root, cx, 0, cz + 0.05, H.counter.len * 0.5, 0.35, 0.12, P);

  scene.add(root);
  const chars = new THREE.Group();
  chars.scale.setScalar(H.D_SCALE);
  root.add(chars);

  const env: HomeEnv = {
    fan: 0,
    character: {
      key: { dir: W.sun, color: "#fff2e0", strength: 1.0 },
      shadow: "#4a3e3a",
      shadowStrength: 0.6,
      shadowLength: 1.8,
      color: "#fff0de",
      ambient: "#a8a09a",
      plate: { color: "#fffcf6", ambient: "#eee6e0" },
    },
  };

  return {
    root,
    chars,
    load: async () => {},
    update: (F, cam) => {
      INK.color.set("#1f1e24");
      scene.environment = envMap;
      scene.environmentIntensity = ENV_K;
      scene.fog = null;
      // the fan: a slow, steady turn from the frame number, so every render of a frame is the same
      env.fan = (F * 0.21) % (Math.PI * 2);
      fan.blades.rotation.y = env.fan;
      light.fit(cam, 12, 5);
      scene.userData.camera = cam;
      return env;
    },
    siteLight: (group, e) => {
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, plate: e.character.plate, lamps: [] });
    },
  };
};
