// TESTBED · WORLD: the "study" set — one room, a window that throws a pool of light on the floor, a desk, a chair
// and a few books. No HDRI: the sky is painted in a shader (kit/light paintedSky), so an interior set needs no
// downloaded assets at all.
//   const S = mountStudy(scene, gl);  await S.load();   every frame: S.update(F, cam, st); S.siteLight(S.chars, e)
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { inkOutline, INK } from "../../kit/ink";
import { palette, mountLight, paintedSky, worldMat, contactShadow, environmentFromSky } from "../../kit/light";
import { applySiteLight } from "../../kit/character/paint";
import { buildRoom, skyPlate, windowLight } from "../../kit/sets/room";
import { lampPlate, propKit } from "../../kit/sets/props";
import type { SetHandle, SiteEnv } from "../../kit/production/Short";
import { D_SCALE, DESK, DOOR, ROOM, WINDOW, WINDOW_BACK } from "./layout";

// Measured on the references: luma mean 0.21 with the bright things SMALL (moon, lamp, a face). The kit's
// daylight palette gave 0.29 (a big pale mass); halving it gave 0.105 and the floor's shadow went to RGB
// 33,22,6 — near black but still full of hue, which is what pushed the saturation 90th percentile to 0.79.
// These sit halfway between, with the floor and the wood held under 0.55 saturation. The window plates are
// unlit and do the top end (p98) on their own.
const WALL = "#BFA76F", FLOOR = "#9E7449", CEIL = "#CDBA90", TRIM = "#E4D6B9", DADO = "#A18550";
const WOOD = "#A9794C", WOOD_DARK = "#765132", PAPER = "#E8E0CA";
// The clutter's palette. The references' mid-range colour (saturation mean 0.38 against our bare room's 0.27)
// comes from many small SATURATED objects against calm walls, not from tinting the walls themselves. These sit
// at 0.45-0.62 saturation at middling value: colourful without pushing the top decile back over target.
// Capped at 0.58 saturation: a run at 0.72 put the top decile at 0.662 against a 0.571 target. The walls carry
// the mid-range instead (0.42), because they are what fills the frame.
const CLOTH = ["#A85847", "#3C6B78", "#6B4A86", "#C28D51", "#4C7A4A"];
const CLAY = ["#9E6342", "#8A6E4E", "#B0764A", "#6E4B3A"];
const BOOKCOL = ["#D9C9A3", "#C7B289", "#A85E47", "#4A6E96", "#B8964D"];
const BRASS = "#9A8450", LEAF = "#4C6B38";

export interface StudyEnv extends SiteEnv {
  night: number;
}

export const mountStudy = (scene: THREE.Scene, gl: THREE.WebGLRenderer): SetHandle<StudyEnv> => {
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0;
  gl.localClippingEnabled = true;

  const root = new THREE.Group();
  const P = palette("#F6EEDF", "#55618A", "#D79A3C");
  P.skyTop = new THREE.Color("#4f93de");
  P.horizon = new THREE.Color("#dcecfb");

  const room = buildRoom({
    w: ROOM.w, d: ROOM.d, h: ROOM.h,
    wall: WALL, floor: FLOOR, ceiling: CEIL, frame: TRIM, skirting: TRIM,
    dado: { color: DADO, height: 0.95 },
    windows: [
      { wall: "left", at: WINDOW.at, w: WINDOW.w, h: WINDOW.h, sill: WINDOW.sill },
      { wall: "back", at: WINDOW_BACK.at, w: WINDOW_BACK.w, h: WINDOW_BACK.h, sill: WINDOW_BACK.sill },
    ],
    doors: [{ wall: "right", at: DOOR.at, w: DOOR.w, h: DOOR.h }],
  });
  root.add(room.g);

  // the key comes in through the LEFT window and lands as a bright quad on the floor; the back window is background only
  const W = windowLight(root, room.windows[0], { color: "#ffdca2", elevation: 24, skew: -30, pool: 0.62 });
  // bright sky in both window openings: the reference always has something at luminance ~0.8 in frame
  room.windows.forEach((w, i) => skyPlate(root, w, { brightness: i === 0 ? 1.02 : 0.92, top: "#AFC9E4", bottom: "#E6EEF4" }));
  const light = mountLight(scene, gl, P, { sun: W.sun, strength: 4.0, fill: 0.36, warm: "#ffecd0", soft: 1.4, map: 2048, skyCol: "#b4c8de", groundCol: "#d6bf9b" });
  const sky = paintedSky(scene, P, light.sunDir, { halo: 0.5 });
  sky.renderOrder = -9;
  // the painted sky IS the environment light: without it a MeshStandardMaterial only gets the hemisphere fill and
  // the whole room comes out dim and muddy. No download: the sky is a shader.
  environmentFromSky(scene, gl, sky, { intensity: 0.70 });
  scene.fog = null;

  // ---- furniture ----
  const B = new Builder();
  const mWood = worldMat(WOOD, { shine: 0.22 }), mDark = worldMat(WOOD_DARK, { shine: 0.18 }), mPaper = worldMat(PAPER, { shine: 0.05 });
  // the desk
  B.at([DESK.at[0], 0, DESK.at[1]], [0, 0.06, 0], 1, () => {
    B.box(DESK.w, 0.07, DESK.d, mWood, 0, DESK.h - 0.035, 0, 0.012);
    B.box(DESK.w - 0.14, 0.1, 0.06, mDark, 0, DESK.h - 0.17, -DESK.d / 2 + 0.07, 0.01);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      B.box(0.075, DESK.h - 0.07, 0.075, mDark, sx * (DESK.w / 2 - 0.075), (DESK.h - 0.07) / 2, sz * (DESK.d / 2 - 0.075), 0.012);
    // an open book on the top, and a short stack beside it
    B.box(0.38, 0.025, 0.28, mPaper, -0.1, DESK.h + 0.012, 0.02, 0.004, [0, 0.12, 0]);
    B.box(0.02, 0.03, 0.28, mDark, -0.1, DESK.h + 0.02, 0.02, 0.004, [0, 0.12, 0]);
    for (let i = 0; i < 3; i++)
      B.box(0.26, 0.045, 0.2, worldMat(["#BC5038", "#3A6296", "#CC9A3C"][i], { shine: 0.3 }), 0.45, DESK.h + 0.025 + i * 0.045, -0.06, 0.006, [0, -0.1 + i * 0.07, 0]);
  });
  // a stool behind him and a low shelf against the left wall
  B.at([DESK.at[0] - 0.05, 0, DESK.at[1] - 0.72], [0, 0.2, 0], 1, () => {
    B.box(0.42, 0.06, 0.38, mWood, 0, 0.45, 0, 0.012);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.cyl(0.028, 0.45, mDark, sx * 0.16, 0.225, sz * 0.14, [0, 0, 0], 10);
  });
  B.at([-ROOM.w / 2 + 0.3, 0, 0.4], [0, Math.PI / 2, 0], 1, () => {
    B.box(1.5, 0.06, 0.34, mWood, 0, 0.78, 0, 0.01);
    B.box(1.5, 0.06, 0.34, mWood, 0, 1.28, 0, 0.01);
    for (const sx of [-1, 1]) B.box(0.06, 1.34, 0.34, mDark, sx * 0.72, 0.67, 0, 0.01);
    for (let i = 0; i < 9; i++)
      B.box(0.05 + (i % 3) * 0.012, 0.26 + (i % 4) * 0.03, 0.26, worldMat(["#94452E", "#365C8E", "#C08E36", "#4F7A44"][i % 4], { shine: 0.25 }),
        -0.6 + i * 0.09, 0.84 + (0.26 + (i % 4) * 0.03) / 2, 0, 0.004);
  });

  // ---- clutter (kit/sets/props) ----
  // Measured gap: the references fill a frame with small varied objects and that is where their colour lives.
  // Everything below is seeded, so the room builds identically on every render. The keep-out zones matter:
  // the close shot puts the camera INSIDE the room at [-1.3, 1.6, -0.3], the friend walks the right-hand side
  // from [2.25, 0.95], and the doorway on the right wall spans z 0.08-1.03.
  const PR = propKit(B, {
    wood: mWood, woodDark: mDark, metal: worldMat(BRASS, { shine: 0.5 }), leaf: worldMat(LEAF, { shine: 0.1 }),
    cloth: CLOTH.map((c) => worldMat(c, { shine: 0.12 })),
    clay: CLAY.map((c) => worldMat(c, { shine: 0.2 })),
    paper: BOOKCOL.map((c) => worldMat(c, { shine: 0.18 })),
  });
  const BW = ROOM.w / 2, BD = ROOM.d / 2;

  // the two levels of the shelf on the left wall, filled end to end
  B.at([-BW + 0.3, 0, 0.4], [0, Math.PI / 2, 0], 1, () => {
    PR.shelf([0, 0.84, 0], 1.42, { seed: 21 });
    PR.shelf([0, 1.34, 0], 1.42, { seed: 22 });
  });
  // a second shelf under the back window (sill 1.0, so it has to stay low)
  B.at([WINDOW_BACK.at, 0, -BD + 0.22], [0, 0, 0], 1, () => {
    B.box(1.25, 0.06, 0.3, mWood, 0, 0.62, 0, 0.01);
    for (const sx of [-1, 1]) B.box(0.07, 0.62, 0.3, mDark, sx * 0.56, 0.31, 0, 0.01);
    PR.shelf([0, 0.68, 0], 1.1, { seed: 23 });
  });
  // the back wall: pots, baskets and a sack along the skirting, both sides of the student's mark
  PR.pot([-2.18, 0, -1.92], 0.52, { seed: 31 });
  PR.pot([-1.88, 0, -2.0], 0.36, { seed: 32 });
  PR.basket([-1.6, 0, -1.9], 0.21, { seed: 33 });
  PR.sack([1.18, 0, -1.98], 0.2, { seed: 34 });
  PR.crate([1.62, 0, -1.9], 0.46, { seed: 35, rot: 0.22 });
  PR.crate([1.68, 0.3, -1.88], 0.34, { seed: 36, rot: -0.1 });
  PR.pot([2.12, 0, -1.84], 0.44, { seed: 37 });
  PR.bowl([2.3, 0, -1.4], 0.17, { seed: 38 });
  // the left wall below the shelf, and a plant each side of the key window
  PR.plant([-1.98, 0, -1.3], 0.78, { seed: 41 });     // in from the wall: the leaf cards reach ~0.6 m
  PR.plant([-2.08, 0, 1.3], 0.62, { seed: 42 });
  PR.stand([-2.22, 0, -0.1], 0.72, { seed: 43 });
  // the right wall, clear of the doorway (z 0.08-1.03) and of the friend's path
  PR.crate([2.28, 0, -0.55], 0.5, { seed: 51, rot: -0.3 });
  PR.cushion([2.22, 0.3, -0.55], 0.36, { seed: 52, rot: 0.4 });
  PR.basket([2.34, 0, 1.45], 0.23, { seed: 53 });
  // the desk: a lamp at the far corner, a bowl, a scroll
  PR.bowl([-0.3, DESK.h, -1.02], 0.11, { seed: 61 });
  PR.scroll([0.62, DESK.h, -1.34], 0.3, { seed: 62, rot: 0.3 });
  B.at([-0.33, DESK.h, -1.28], [0, 0, 0], 1, () => {         // the lamp body
    B.cyl(0.09, 0.03, worldMat(BRASS, { shine: 0.55 }), 0, 0.015, 0, [0, 0, 0], 12);
    B.cyl(0.035, 0.14, worldMat(BRASS, { shine: 0.55 }), 0, 0.09, 0, [0, 0, 0], 10, 0.022);
    B.cyl(0.055, 0.05, worldMat(BRASS, { shine: 0.55 }), 0, 0.185, 0, [0, 0, 0], 12, 0.03);
  });
  // a few loose books and a cushion on the floor by the desk, and a mat under it
  PR.bookStack([-0.72, 0, -1.72], 3, { seed: 71, w: 0.26 });
  PR.cushion([-0.78, 0, -1.2], 0.42, { seed: 72, rot: 0.6 });
  B.at([DESK.at[0] - 0.05, 0, DESK.at[1] + 0.35], [0, 0.07, 0], 1, () => {   // a rug, bordered: one big flat slab of colour reads as a hole in the floor
    B.box(1.5, 0.018, 1.0, worldMat("#7E4536", { shine: 0.08 }), 0, 0.009, 0, 0.01);
    B.box(1.3, 0.022, 0.8, worldMat("#95553E", { shine: 0.08 }), 0, 0.011, 0, 0.01);
  });

  const furniture = B.done();
  root.add(furniture);

  // ---- on the walls (flat pieces, built in their own pass so they lie against the plaster) ----
  const BW2 = new Builder();
  const PRW = propKit(BW2, {
    wood: mWood, woodDark: mDark, metal: worldMat(BRASS, { shine: 0.5 }), leaf: worldMat(LEAF, { shine: 0.1 }),
    cloth: CLOTH.map((c) => worldMat(c, { shine: 0.12 })),
    clay: CLAY.map((c) => worldMat(c, { shine: 0.2 })),
    paper: BOOKCOL.map((c) => worldMat(c, { shine: 0.18 })),
  });
  PRW.wallArt([1.35, 1.78, -BD + 0.04], 0.56, 0.72, { seed: 81 });
  PRW.wallArt([2.05, 1.62, -BD + 0.04], 0.4, 0.5, { seed: 84 });
  PRW.wallArt([BW - 0.04, 1.72, -1.2], 0.6, 0.46, { seed: 86, rot: -Math.PI / 2 });
  PRW.hanging([-BW + 0.1, ROOM.h - 0.18, 1.75], 0.9, 0.95, { seed: 84, rot: Math.PI / 2 });
  const wallStuff = BW2.done();
  root.add(wallStuff);
  inkOutline(wallStuff, { width: 0.014, min: 2.2, max: 5.5 });

  // the SECOND bright thing. The references nearly always have one besides the sky (a lamp, a fire, the moon) and
  // it is what holds their luma p98 at 0.80; a room lit only by its window tops out around 0.71.
  lampPlate(root, [-0.33, DESK.h + 0.21, -1.28], 0.26, { color: "#ffe9bd", brightness: 1.5 });

  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; });
  INK.color.set("#2a1d12");
  inkOutline(room.g, { width: 0.018, min: 2.4, max: 6 });
  inkOutline(furniture, { width: 0.014, min: 2.2, max: 5.5 });

  // a soft pool under the desk so the furniture is not floating when the sun is grazing
  contactShadow(root, DESK.at[0], 0, DESK.at[1], DESK.w * 0.4, DESK.d * 0.45, 0.1, P);

  scene.add(root);

  // the characters' group: on the floor, 1 unit = 1 D
  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  root.add(chars);

  const env: StudyEnv = {
    night: 0,
    character: {
      key: { dir: W.sun, color: "#fff0dc", strength: 1.0 },
      shadow: "#4b3c35",
      shadowStrength: 0.62,
      shadowLength: 1.8,
      // the costume and the limbs take the room's real light: warm key, warm-grey shade. Not the lavender the
      // kit's default ambient gives, which turned a cream tunic violet.
      color: "#ffeed6",
      ambient: "#a89c92",
      // Measured on the references: the face plate stays near-white whatever the scene light does — RGB
      // 249,246,245 in a NIGHT shot, 214,210,214 in daylight, 241,229,217 at dusk. It reads as a graphic
      // element, not as a lit surface. Ours was 139,139,167: dark and blue. Lighting the whole character
      // brightly to fix it washed the costume out, so the plate gets its own light instead.
      plate: { color: "#fffdf8", ambient: "#efe7e2" },
    },
  };

  return {
    root,
    chars,
    load: async () => { /* no downloaded assets: the sky is painted and every texture is a flat colour */ },
    update: (_F, cam) => {
      light.fit(cam, 12, 5);
      scene.userData.camera = cam;
      return env;
    },
    siteLight: (group, e) => {
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, plate: e.character.plate, lamps: [] });
    },
  };
};
