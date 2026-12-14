// KIT · SETS · GROVE. A calm, open place away from the battlefield and the office: soft dawn light, a grassy floor,
// a few distant trees fading into a cool haze. It is where the two renunciates the idea 5 script names — Narada and
// Hanuman — are shown, so they are set apart from Arjuna's war instead of standing in the middle of it.
//
//   import { mountGrove, GROVE } from "../../kit/sets/grove";
//   sets: { grove: mountGrove }
//   people stand on the floor: stance({ at: [m2D(x), m2D(z)], ... })  (floor y = 0)
//
// No downloaded assets: the sky is painted and the ground is drawn on a canvas, like every other set.
import * as THREE from "three";
import { Builder } from "../builder";
import { inkOutline, INK } from "../ink";
import { palette, mountLight, paintedSky, worldMat, contactShadow, environmentFromSky } from "../light";
import { applySiteLight } from "../character/paint";
import { rng } from "./props";
import type { SetHandle, SiteEnv } from "../production/Short";

export const GROVE = { D_SCALE: 0.5 };

const GRASS = "#8E9A5C", GRASS_DARK = "#6E7A44", GRASS_LIGHT = "#A8B06A";
const TRUNK = "#6B5038", LEAF = ["#5E7A42", "#6E8A4C", "#4E6A3A"];

const grassTexture = (seed: number) => {
  const S = 512, c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!, r = rng(seed);
  g.fillStyle = GRASS; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) {
    const x = r() * S, y = r() * S, rad = 24 + 70 * r(), col = r() < 0.5 ? GRASS_DARK : GRASS_LIGHT;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, col + "55"); gr.addColorStop(1, col + "00");
      g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
    }
  }
  // short blades
  for (let i = 0; i < 1400; i++) { g.strokeStyle = r() < 0.5 ? "#5c6a3a" : "#aeb874"; g.lineWidth = 1; const x = r() * S, y = r() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2 * r() - 1, y - 3 - 3 * r()); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

export const mountGrove = (scene: THREE.Scene, gl: THREE.WebGLRenderer): SetHandle<SiteEnv> => {
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.05;
  const root = new THREE.Group();
  const P = palette("#FBEFD8", "#6E86B0", "#E6B86A");
  P.skyTop = new THREE.Color("#8fb0d8");
  P.horizon = new THREE.Color("#f3e0b8");

  const SUN: [number, number, number] = [-0.5, 0.42, 0.76];     // a soft morning sun, higher and gentler than the field's
  const light = mountLight(scene, gl, P, { sun: SUN, strength: 2.6, fill: 0.72, warm: "#ffe9cc", soft: 2.0, map: 2048, skyCol: "#bcd0e4", groundCol: "#aab488" });
  const sky = paintedSky(scene, P, light.sunDir, { halo: 0.5 });
  sky.renderOrder = -9;
  const ENV_K = 0.6;
  const envMap = environmentFromSky(scene, gl, sky, { intensity: ENV_K });
  root.add(light.sun, light.sun.target, light.sky, sky);
  const haze = new THREE.Fog(P.horizon.clone().lerp(new THREE.Color("#c8d0c0"), 0.3), 22, 180);

  // ground
  const tex = grassTexture(7); tex.repeat.set(70, 70);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), worldMat("#ffffff", { shine: 0.03, map: tex }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.userData.noInk = true;
  root.add(ground);

  // a scatter of distant trees: a trunk and two or three leaf balls, kept well back so nobody stands among them
  const B = new Builder();
  const trunkMat = worldMat(TRUNK, { shine: 0.1 });
  const leafMats = LEAF.map((c) => worldMat(c, { shine: 0.08 }));
  const r = rng(19);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.3 * r(), dist = 34 + 46 * r();
    const x = Math.cos(a) * dist, z = -20 - Math.sin(a) * dist * 0.5 - 14 * r();
    if (z > -16) continue;                                   // keep the near ground clear for the characters
    const h = 7 + 5 * r(), lm = leafMats[(i + Math.floor(3 * r())) % leafMats.length];
    B.put(new THREE.CylinderGeometry(0.5, 0.8, h, 8), trunkMat, [x, h / 2, z], [0, 0, 0], [1, 1, 1]);
    for (let k = 0; k < 3; k++) B.put(new THREE.SphereGeometry(1, 14, 10), lm, [x + (r() - 0.5) * 3, h + 1 + k * 1.6 + 2 * r(), z + (r() - 0.5) * 3], [0, 0, 0], [3.4 + r(), 2.8 + r(), 3.4 + r()]);
  }
  // low soft hills on the horizon
  const hill = worldMat("#9aa682", { shine: 0 });
  for (let i = 0; i < 9; i++) { const q = rng(60 + i); B.put(new THREE.SphereGeometry(1, 16, 8), hill, [-380 + i * 95 + 40 * q(), -6, -300 - 50 * q()], [0, 0, 0], [90 + 60 * q(), 14 + 10 * q(), 50]); }
  const scenery = B.done(false);
  root.add(scenery);

  root.traverse((o) => { if ((o as THREE.Mesh).isMesh && o !== ground) (o as THREE.Mesh).receiveShadow = true; });
  INK.color.set("#223018");
  inkOutline(scenery, { width: 0.04, min: 1.0, max: 3.0 });

  scene.add(root);
  const chars = new THREE.Group();
  chars.scale.setScalar(GROVE.D_SCALE);
  root.add(chars);
  void contactShadow;

  const env: SiteEnv = {
    character: {
      key: { dir: SUN, color: "#ffeccb", strength: 1.0 },
      shadow: "#46503a", shadowStrength: 0.5, shadowLength: 2.0,
      color: "#fff0d8", ambient: "#aab79a",
      plate: { color: "#fffaf0", ambient: "#ede6d6" },
    },
  };

  return {
    root, chars,
    load: async () => {},
    update: (_F, cam) => {
      INK.color.set("#223018");
      scene.environment = envMap;
      scene.environmentIntensity = ENV_K;
      scene.fog = haze;
      light.fit(cam, 22, 9);
      scene.userData.camera = cam;
      return env;
    },
    siteLight: (group, e) => {
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, plate: e.character.plate, lamps: [] });
    },
  };
};
