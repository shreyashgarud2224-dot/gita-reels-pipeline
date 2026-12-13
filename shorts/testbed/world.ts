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
import type { SetHandle, SiteEnv } from "../../kit/production/Short";
import { D_SCALE, DESK, DOOR, ROOM, WINDOW, WINDOW_BACK } from "./layout";

// Measured on the references: luma mean 0.21 with the bright things SMALL (moon, lamp, a face). The kit's
// daylight palette gave 0.29 (a big pale mass); halving it gave 0.105 and the floor's shadow went to RGB
// 33,22,6 — near black but still full of hue, which is what pushed the saturation 90th percentile to 0.79.
// These sit halfway between, with the floor and the wood held under 0.55 saturation. The window plates are
// unlit and do the top end (p98) on their own.
const WALL = "#BFAD84", FLOOR = "#9E774F", CEIL = "#CDC2A9", TRIM = "#E4D6B9", DADO = "#A18B61";
const WOOD = "#A9794C", WOOD_DARK = "#765132", PAPER = "#E8E0CA";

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
  room.windows.forEach((w, i) => skyPlate(root, w, { brightness: i === 0 ? 0.92 : 0.82, top: "#AFC9E4", bottom: "#E6EEF4" }));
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
  const furniture = B.done();
  root.add(furniture);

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
