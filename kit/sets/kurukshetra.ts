// KIT · SETS · KURUKSHETRA. The payoff set: an open plain in low golden light, a chariot with its four white horses
// standing alone in the middle, and an army drawn up across the horizon behind it — rows of spears, elephants,
// chariots, a forest of standards — fading into the dust. A second army stands behind the camera for reverse shots.
// No downloaded assets: the sky is painted, the ground texture is drawn on a canvas, everything else is built.
//
//   import { mountKurukshetra, KURU } from "../../kit/sets/kurukshetra";
//   sets: { field: mountKurukshetra }
//   people stand on the chariot at KURU.deck (stance({ floor: m2D(KURU.deck[1]), ... }))
//
// Space: metres, x to the right, z towards the camera, y up. The chariot stands at the origin pointing along +x;
// the far army's front rank is at z = KURU.armyFar, the near army's at z = KURU.armyNear.
import * as THREE from "three";
import { Builder } from "../builder";
import { inkOutline, INK } from "../ink";
import { palette, mountLight, paintedSky, worldMat, contactShadow, environmentFromSky } from "../light";
import { applySiteLight } from "../character/paint";
import { epicKit } from "./props_epic";
import { rng } from "./props";
import type { SetHandle, SiteEnv } from "../production/Short";

export const KURU = {
  D_SCALE: 0.5,
  /** the chariot's deck: where two people stand (centre, top of the boards) */
  deck: [0, 1.07, 0] as [number, number, number],
  /** the horses' line, abreast, ahead of the chariot */
  horses: { x: 3.05, z: [-1.15, -0.38, 0.38, 1.15] },
  /** clear ground to stand on: beside the wheel, and in front of the horses */
  standWheel: [-0.4, 1.9] as [number, number],
  standFront: [4.9, 2.7] as [number, number],
  armyFar: -38,
  armyNear: 46,
};

// Palette: late-afternoon gold. The ground fills most of the frame, so it sets the frame's luma; it is kept a middling
// dusty ochre, under 0.5 saturation. The colour lives in the cloth: tunics, caparisons and the standards.
const GROUND = "#A69273", GROUND_DARK = "#8C785A", GROUND_LIGHT = "#BCA98A";
const WOOD = "#8F6E58", WOOD_DARK = "#5A4A40", GOLD = "#BFA46A", METAL = "#9A958C";
const HORSE = "#F1EBE1", HAIR = "#B9B0A4", HIDE = "#8C8580", SKIN = "#B98C6C";
const CLOTH = ["#A85A4C", "#C07A34", "#3F5E92", "#7B4A86", "#4F7D52", "#B89A4A", "#8C3A44", "#BDA97A"];
const FLAGS = ["#D0742C", "#B8392F", "#D2A23A", "#3E5FA0", "#6E3F86", "#E2D7BE"];
const FAR_TUNICS = ["#8C3A34", "#9A6430", "#6E4A3A", "#7D3446", "#8C7A52"];
const NEAR_TUNICS = ["#C07A34", "#E2D7BE", "#3F5E92", "#B89A4A"];

const groundTexture = (seed: number) => {
  const S = 512, c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!, r = rng(seed);
  g.fillStyle = GROUND; g.fillRect(0, 0, S, S);
  // soft blotches, light and dark, wrapping at the edges so the tile repeats without a seam
  for (let i = 0; i < 90; i++) {
    const x = r() * S, y = r() * S, rad = 20 + 70 * r(), col = r() < 0.5 ? GROUND_DARK : GROUND_LIGHT;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, col + "55"); gr.addColorStop(1, col + "00");
      g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
    }
  }
  // small marks: pebbles and hoof prints
  for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? "#7d6440" : "#c4aa7c"; g.fillRect(r() * S, r() * S, 2 + 2 * r(), 1 + 2 * r()); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
};

export interface FieldEnv extends SiteEnv { night: number }

export const mountKurukshetra = (scene: THREE.Scene, gl: THREE.WebGLRenderer): SetHandle<FieldEnv> => {
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0;
  const root = new THREE.Group();
  const P = palette("#F6EAD2", "#5D6A92", "#D79A3C");
  P.skyTop = new THREE.Color("#86a6d6");
  P.horizon = new THREE.Color("#f6d9a6");

  const SUN: [number, number, number] = [-0.38, 0.24, 0.89];      // low, behind the main camera's left shoulder: in frame for the reverse
  const light = mountLight(scene, gl, P, { sun: SUN, strength: 3.3, fill: 0.5, warm: "#ffe2bd", soft: 1.6, map: 2048, skyCol: "#b4bfd8", groundCol: "#c4ae8e" });
  const sky = paintedSky(scene, P, light.sunDir, { halo: 0.65 });
  sky.renderOrder = -9;
  const ENV_K = 0.55;
  const envMap = environmentFromSky(scene, gl, sky, { intensity: ENV_K });
  root.add(light.sun, light.sun.target, light.sky, sky);
  // dust and distance: far ranks melt into the warm horizon
  const haze = new THREE.Fog(P.horizon.clone().lerp(new THREE.Color("#c9b49a"), 0.25), 18, 190);

  // ---- the ground ----
  const tex = groundTexture(5);
  tex.repeat.set(60, 60);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), worldMat("#ffffff", { shine: 0.02, map: tex }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.userData.noInk = true;
  root.add(ground);

  const mats = {
    wood: worldMat(WOOD, { shine: 0.25 }), woodDark: worldMat(WOOD_DARK, { shine: 0.15 }),
    gold: worldMat(GOLD, { shine: 0.6 }), metal: worldMat(METAL, { shine: 0.55 }),
    horse: worldMat(HORSE, { shine: 0.15 }), hair: worldMat(HAIR, { shine: 0.1 }), hide: worldMat(HIDE, { shine: 0.1 }),
    skin: worldMat(SKIN, { shine: 0.1 }),
    cloth: CLOTH.map((c) => worldMat(c, { shine: 0.12 })),
    flag: FLAGS.map((c) => { const m = worldMat(c, { shine: 0.1 }); m.side = THREE.DoubleSide; return m; }),
  };

  // ---- the hero chariot and its horses ----
  const BH = new Builder();
  const EH = epicKit(BH, mats);
  // a cream canopy with a blue dome: a saturated red roof filled the low shot and pushed its top-decile saturation to 0.9
  EH.chariot([0, 0, 0], { rot: 0, flag: mats.flag[0], roof: worldMat("#E2D7BE", { shine: 0.1 }), dome: worldMat("#4A6496", { shine: 0.15 }) });
  KURU.horses.z.forEach((z, i) => EH.horse([KURU.horses.x, 0, z], { seed: 11 + i, plume: mats.flag[1], head: [0.05, -0.1, 0.12, -0.04][i] }));
  EH.litter(70, 21, [-14, -14], [16, 12], { keepOut: [[1.5, 0, 3.6], [KURU.standWheel[0], KURU.standWheel[1], 0.8], [KURU.standFront[0], KURU.standFront[1], 0.8]] });
  const hero = BH.done();
  root.add(hero);

  // ---- the far army: front ranks inked, the ranks behind left to the haze ----
  const BF = new Builder();
  const EF = epicKit(BF, { ...mats, cloth: FAR_TUNICS.map((c) => worldMat(c, { shine: 0.1 })) });
  EF.army({ x0: -95, x1: 95, z: KURU.armyFar, rows: 4, facing: 1, seed: 31 });
  const farFront = BF.done();
  root.add(farFront);
  const BB = new Builder();
  const EB = epicKit(BB, { ...mats, cloth: FAR_TUNICS.map((c) => worldMat(c, { shine: 0.1 })) });
  EB.army({ x0: -120, x1: 120, z: KURU.armyFar - 16, rows: 3, facing: 1, seed: 32 });
  EB.army({ x0: -150, x1: 150, z: KURU.armyFar - 36, rows: 2, facing: 1, seed: 33 });
  // low hills on the horizon
  const hill = worldMat("#9C8872", { shine: 0 });
  for (let i = 0; i < 9; i++) { const r = rng(40 + i); BB.put(new THREE.SphereGeometry(1, 16, 8), hill, [-400 + i * 100 + 40 * r(), -6, -330 - 60 * r()], [0, 0, 0], [90 + 60 * r(), 14 + 10 * r(), 50]); }
  const farBack = BB.done(false);
  root.add(farBack);

  // ---- the near army, behind the camera, for the reverse shot ----
  const BN = new Builder();
  const EN = epicKit(BN, { ...mats, cloth: NEAR_TUNICS.map((c) => worldMat(c, { shine: 0.1 })) });
  EN.army({ x0: -95, x1: 95, z: KURU.armyNear, rows: 4, facing: -1, seed: 51 });
  EN.army({ x0: -130, x1: 130, z: KURU.armyNear + 18, rows: 2, facing: -1, seed: 52 });
  const near = BN.done();
  root.add(near);

  root.traverse((o) => { if ((o as THREE.Mesh).isMesh && o !== ground) { (o as THREE.Mesh).receiveShadow = true; } });
  INK.color.set("#2a1b10");
  inkOutline(hero, { width: 0.02, min: 2.2, max: 6 });
  inkOutline(farFront, { width: 0.05, min: 1.2, max: 2.6 });
  inkOutline(near, { width: 0.05, min: 1.2, max: 2.6 });
  contactShadow(root, 0.2, 0, 0, 1.6, 1.3, 0.35, P);
  contactShadow(root, KURU.horses.x, 0, 0, 1.4, 1.9, 0.3, P);

  scene.add(root);
  const chars = new THREE.Group();
  chars.scale.setScalar(KURU.D_SCALE);
  root.add(chars);

  const env: FieldEnv = {
    night: 0,
    character: {
      key: { dir: SUN, color: "#ffe2b8", strength: 1.0 },
      shadow: "#4a3a30",
      shadowStrength: 0.6,
      shadowLength: 2.4,
      color: "#ffe9cc",
      ambient: "#a8988a",
      plate: { color: "#fffaf0", ambient: "#efe4d8" },
    },
  };

  return {
    root,
    chars,
    load: async () => {},
    update: (_F, cam) => {
      INK.color.set("#2a1b10");
      scene.environment = envMap;
      scene.environmentIntensity = ENV_K;
      scene.fog = haze;
      light.fit(cam, 26, 10);
      scene.userData.camera = cam;
      return env;
    },
    siteLight: (group, e) => {
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, plate: e.character.plate, lamps: [] });
    },
  };
};
