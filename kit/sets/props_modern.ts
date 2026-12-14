// KIT · SETS · MODERN PROPS. The hook half of a Gita Reel happens TODAY: an office, a phone, a pile of work, a
// clock. These are the objects that say "now" at a glance, built the same way as kit/sets/props.ts — drawn into a
// Builder (one mesh per material), seeded and never Math.random, so a set builds identically on every render.
//
//   const O = officeKit(B, { light, dark, metal, wood, paper: [...], accent: [...] });
//   const s = O.monitor([x, deskH, z], 0.62, { rot: 0.4 });   // returns where its screen is
//   screenPlate(root, s, { seed: 3 });                         // the lit screen: unlit, the room's second bright thing
//
// Space: metres, y up, the prop's base on the floor (or on the surface it stands on) at p.
import * as THREE from "three";
import type { Builder } from "../builder";
import { rng, pick } from "./props";

type T3 = [number, number, number];

export interface ModernMats {
  /** white or pale laminate, plastic housings, paper-white board */
  light: THREE.Material;
  /** black plastic: monitor bezels, keyboards, phones, chair */
  dark: THREE.Material;
  /** brushed metal: legs, stands, cabinet */
  metal: THREE.Material;
  /** a desk top or a shelf */
  wood: THREE.Material;
  /** paper: white and off-white sheets */
  paper: THREE.Material[];
  /** the colour carriers: folders, binders, sticky notes, mugs */
  accent: THREE.Material[];
}

/** where a flat thing faces: its centre, its yaw (rotation about y, 0 = facing +z) and its size */
export interface Face2 { pos: T3; rotY: number; w: number; h: number; /** leaning back (rad), for a laptop lid */ tilt?: number }

export interface OfficeKit {
  /** a flat monitor on a stand; returns its screen, for screenPlate */
  monitor: (p: T3, w: number, o?: { rot?: number }) => Face2;
  /** an open laptop; returns its screen */
  laptop: (p: T3, w: number, o?: { rot?: number }) => Face2;
  keyboard: (p: T3, o?: { rot?: number }) => void;
  mug: (p: T3, o?: { seed?: number }) => void;
  /** a messy stack of paper with a coloured folder here and there */
  paperStack: (p: T3, n: number, o?: { seed?: number; rot?: number }) => void;
  /** box files standing in a row, each a different colour */
  binderRow: (p: T3, len: number, o?: { seed?: number; rot?: number; h?: number }) => void;
  /** a desk phone */
  phone: (p: T3, o?: { rot?: number }) => void;
  penCup: (p: T3, o?: { seed?: number }) => void;
  /** a swivel chair: five-star base, column, seat, back. seat height ~0.48 m */
  chair: (p: T3, o?: { rot?: number; seat?: number; mat?: THREE.Material }) => void;
  /** a metal filing cabinet with n drawers */
  cabinet: (p: T3, w: number, h: number, o?: { rot?: number; drawers?: number }) => void;
  /** a whiteboard with scribbles and a few notes, flat against a wall */
  whiteboard: (p: T3, w: number, h: number, o?: { seed?: number; rot?: number }) => void;
  /** a round wall clock. `at` = [hours, minutes]; a late hour says "no time" before anyone speaks */
  clock: (p: T3, r: number, o?: { rot?: number; at?: [number, number] }) => void;
  /** square sticky notes scattered over a w x h patch of a surface facing +z (rotate with rot) */
  notes: (p: T3, n: number, w: number, h: number, o?: { seed?: number; rot?: number }) => void;
  /** a waste bin, overflowing with balled-up paper */
  bin: (p: T3, o?: { seed?: number; full?: number }) => void;
  /** a desk with metal legs. Returns the height of its top. */
  desk: (p: T3, w: number, d: number, h: number, o?: { rot?: number; drawers?: boolean }) => number;
  /** a low printer on a cabinet */
  printer: (p: T3, o?: { rot?: number }) => void;
}

/** rotate a local [x, z] offset by yaw r and add it to p */
const place = (p: T3, r: number, x: number, y: number, z: number): T3 =>
  [p[0] + x * Math.cos(r) + z * Math.sin(r), p[1] + y, p[2] - x * Math.sin(r) + z * Math.cos(r)];

export const officeKit = (B: Builder, M: ModernMats): OfficeKit => {
  const K: OfficeKit = {
    monitor: (p, w, o = {}) => {
      const r = o.rot ?? 0, h = w * 0.58, lift = 0.11;
      B.at(p, [0, r, 0], 1, () => {
        B.box(w * 0.36, 0.018, 0.2, M.dark, 0, 0.009, -0.03, 0.006);              // foot
        B.box(0.05, lift + h * 0.4, 0.03, M.dark, 0, (lift + h * 0.4) / 2, -0.07, 0.008); // neck
        B.box(w, h, 0.035, M.dark, 0, lift + h / 2, -0.04, 0.012);                // bezel
        B.box(w * 0.4, h * 0.3, 0.05, M.dark, 0, lift + h / 2, -0.075, 0.02);     // the bulge at the back
      });
      return { pos: place(p, r, 0, lift + h / 2 + 0.006, -0.02), rotY: r, w: w - 0.04, h: h - 0.05 };
    },
    laptop: (p, w, o = {}) => {
      const r = o.rot ?? 0, d = w * 0.68, h = w * 0.62, tilt = 0.32;
      B.at(p, [0, r, 0], 1, () => {
        B.box(w, 0.016, d, M.metal, 0, 0.008, 0, 0.006);
        B.box(w * 0.86, 0.004, d * 0.42, M.dark, 0, 0.017, -d * 0.12, 0.001);     // keys
        B.at([0, 0.016, -d / 2], [-tilt, 0, 0], 1, () => B.box(w, h, 0.01, M.metal, 0, h / 2, 0, 0.005));
      });
      const cy = 0.016 + (h / 2) * Math.cos(tilt), cz = -d / 2 - (h / 2) * Math.sin(tilt) + 0.008;
      return { pos: place(p, r, 0, cy + 0.006 * Math.sin(tilt), cz + 0.006 * Math.cos(tilt)), rotY: r, w: w * 0.9, h: h * 0.86, tilt };
    },
    keyboard: (p, o = {}) => {
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(0.42, 0.018, 0.14, M.dark, 0, 0.009, 0, 0.005);
        B.box(0.38, 0.006, 0.1, M.light, 0, 0.021, 0, 0.002);
        B.box(0.06, 0.02, 0.1, M.dark, 0.3, 0.01, 0.01, 0.01);                    // the mouse
      });
    },
    mug: (p, o = {}) => {
      const r = rng(o.seed ?? 1), m = pick(r, M.accent);
      B.at(p, [0, r() * 6.28, 0], 1, () => {
        B.cyl(0.04, 0.1, m, 0, 0.05, 0, [0, 0, 0], 14);
        B.box(0.012, 0.055, 0.03, m, 0.047, 0.055, 0, 0.006);
        B.box(0.022, 0.012, 0.03, m, 0.04, 0.083, 0, 0.004);
        B.box(0.022, 0.012, 0.03, m, 0.04, 0.027, 0, 0.004);
      });
    },
    paperStack: (p, n, o = {}) => {
      const r = rng(o.seed ?? 2);
      B.at(p, [0, o.rot ?? (r() - 0.5) * 0.6, 0], 1, () => {
        let y = 0;
        for (let i = 0; i < n; i++) {
          const folder = r() < 0.3, t = folder ? 0.014 : 0.008 + 0.012 * r();
          B.box(folder ? 0.33 : 0.3, t, folder ? 0.25 : 0.22, folder ? pick(r, M.accent) : pick(r, M.paper),
            (r() - 0.5) * 0.05, y + t / 2, (r() - 0.5) * 0.04, 0.002, [0, (r() - 0.5) * 0.35, 0]);
          y += t;
        }
      });
    },
    binderRow: (p, len, o = {}) => {
      const r = rng(o.seed ?? 3), h0 = o.h ?? 0.3;
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        let x = -len / 2;
        while (x < len / 2 - 0.05) {
          const t = 0.05 + 0.025 * r(), h = h0 * (0.92 + 0.12 * r()), m = pick(r, M.accent);
          const lean = x + t > len / 2 - 0.12 ? 0.2 + 0.2 * r() : 0;
          B.box(t, h, h * 0.8, m, x + t / 2, h / 2, 0, 0.004, [0, 0, -lean]);
          B.box(t * 0.6, h * 0.14, 0.004, pick(r, M.paper), x + t / 2, h * 0.7, h * 0.4 + 0.002, 0.001, [0, 0, -lean]); // label
          x += t + 0.006;
        }
      });
    },
    phone: (p, o = {}) => {
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(0.18, 0.05, 0.2, M.dark, 0, 0.025, 0, 0.012, [-0.15, 0, 0]);
        B.box(0.2, 0.035, 0.055, M.dark, 0, 0.07, -0.05, 0.017);                   // handset
        B.box(0.1, 0.004, 0.06, M.light, 0, 0.055, 0.04, 0.001, [-0.15, 0, 0]);   // the little screen
      });
    },
    penCup: (p, o = {}) => {
      const r = rng(o.seed ?? 4);
      B.at(p, [0, 0, 0], 1, () => {
        B.cyl(0.035, 0.1, M.dark, 0, 0.05, 0, [0, 0, 0], 12);
        for (let i = 0; i < 4; i++) B.cyl(0.005, 0.15, pick(r, M.accent), (r() - 0.5) * 0.03, 0.12, (r() - 0.5) * 0.03, [(r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4], 6);
      });
    },
    chair: (p, o = {}) => {
      const s = o.seat ?? 0.48, m = o.mat ?? M.dark;
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          B.box(0.3, 0.035, 0.05, M.metal, Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15, 0.01, [0, -a, 0]);
          B.ball(0.03, M.dark, Math.cos(a) * 0.29, 0.03, Math.sin(a) * 0.29);
        }
        B.cyl(0.03, s - 0.12, M.metal, 0, (s - 0.12) / 2 + 0.06, 0, [0, 0, 0], 10);
        B.box(0.5, 0.08, 0.48, m, 0, s, 0, 0.035);                                 // seat
        B.box(0.06, 0.3, 0.04, M.metal, 0, s + 0.12, -0.24, 0.01);
        B.box(0.46, 0.5, 0.07, m, 0, s + 0.42, -0.27, 0.035, [-0.1, 0, 0]);        // back
      });
    },
    cabinet: (p, w, h, o = {}) => {
      const n = o.drawers ?? 3, d = 0.55;
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(w, h, d, M.metal, 0, h / 2, 0, 0.012);
        for (let i = 0; i < n; i++) {
          const y = (h / n) * (i + 0.5);
          B.box(w - 0.05, h / n - 0.035, 0.012, M.metal, 0, y, d / 2 + 0.006, 0.006);
          B.box(w * 0.3, 0.025, 0.025, M.dark, 0, y + h / n * 0.25, d / 2 + 0.02, 0.008);       // handle
          B.box(w * 0.18, 0.04, 0.004, M.light, 0, y + h / n * 0.08, d / 2 + 0.014, 0.001);       // label
        }
      });
    },
    whiteboard: (p, w, h, o = {}) => {
      const r = rng(o.seed ?? 5);
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(w + 0.06, h + 0.06, 0.025, M.metal, 0, 0, 0, 0.008);
        B.box(w, h, 0.03, M.light, 0, 0, 0.002, 0.002);
        B.box(w * 0.9, 0.03, 0.06, M.metal, 0, -h / 2 - 0.03, 0.03, 0.006);       // marker tray
        // scribbles: short strokes of colour in rows, a box or two, an arrow
        for (let row = 0; row < 5; row++) {
          let x = -w * 0.42;
          const y = h * 0.34 - row * h * 0.15, m = pick(r, M.accent);
          while (x < w * (0.05 + 0.3 * r())) {
            const L = 0.04 + 0.12 * r();
            B.box(L, 0.012, 0.004, m, x + L / 2, y + (r() - 0.5) * 0.01, 0.018, 0);
            x += L + 0.025;
          }
        }
        B.box(w * 0.26, 0.012, 0.004, pick(r, M.accent), w * 0.27, h * 0.2, 0.018, 0);
        B.box(w * 0.26, 0.012, 0.004, pick(r, M.accent), w * 0.27, -h * 0.08, 0.018, 0);
        B.box(0.012, h * 0.28, 0.004, pick(r, M.accent), w * 0.14, h * 0.06, 0.018, 0);
        B.box(0.012, h * 0.28, 0.004, pick(r, M.accent), w * 0.4, h * 0.06, 0.018, 0);
        K.notes([w * 0.26, -h * 0.34, 0.018], 4, w * 0.4, h * 0.18, { seed: (o.seed ?? 5) * 7 });
      });
    },
    clock: (p, r0, o = {}) => {
      const [hh, mm] = o.at ?? [11, 55];
      const aM = (mm / 60) * Math.PI * 2, aH = ((hh % 12) / 12 + mm / 720) * Math.PI * 2;
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.cyl(r0, 0.04, M.dark, 0, 0, 0, [Math.PI / 2, 0, 0], 28);
        B.cyl(r0 * 0.88, 0.044, M.light, 0, 0, 0.002, [Math.PI / 2, 0, 0], 28);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          B.box(0.012, i % 3 ? 0.03 : 0.05, 0.004, M.dark, Math.sin(a) * r0 * 0.74, Math.cos(a) * r0 * 0.74, 0.026, 0, [0, 0, -a]);
        }
        B.box(0.02, r0 * 0.5, 0.006, M.dark, Math.sin(aH) * r0 * 0.22, Math.cos(aH) * r0 * 0.22, 0.03, 0, [0, 0, -aH]);
        B.box(0.013, r0 * 0.74, 0.006, M.dark, Math.sin(aM) * r0 * 0.34, Math.cos(aM) * r0 * 0.34, 0.034, 0, [0, 0, -aM]);
        B.cyl(0.018, 0.012, M.dark, 0, 0, 0.036, [Math.PI / 2, 0, 0], 10);
      });
    },
    notes: (p, n, w, h, o = {}) => {
      const r = rng(o.seed ?? 6);
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        for (let i = 0; i < n; i++) {
          const s = 0.065 + 0.015 * r();
          B.box(s, s, 0.004, pick(r, M.accent), (r() - 0.5) * w, (r() - 0.5) * h, 0.003 + i * 0.0006, 0, [0, 0, (r() - 0.5) * 0.35]);
        }
      });
    },
    bin: (p, o = {}) => {
      const r = rng(o.seed ?? 7), full = o.full ?? 1;
      B.at(p, [0, 0, 0], 1, () => {
        B.cyl(0.13, 0.32, M.metal, 0, 0.16, 0, [0, 0, 0], 14, 0.15);
        B.cyl(0.155, 0.02, M.dark, 0, 0.32, 0, [0, 0, 0], 14);
        const balls = Math.round(4 + 6 * full);
        for (let i = 0; i < balls; i++) {
          const a = r() * 6.28, d = i < 5 ? 0.08 * r() : 0.18 + 0.2 * r();
          B.ball(0.04 + 0.015 * r(), pick(r, M.paper), Math.cos(a) * d, i < 5 ? 0.32 + 0.04 * r() : 0.04, Math.sin(a) * d, [1, 0.85, 1]);
        }
      });
    },
    desk: (p, w, d, h, o = {}) => {
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(w, 0.04, d, M.wood, 0, h - 0.02, 0, 0.01);
        for (const sx of [-1, 1]) {
          B.box(0.05, h - 0.04, 0.05, M.metal, sx * (w / 2 - 0.06), (h - 0.04) / 2, d / 2 - 0.06, 0.008);
          B.box(0.05, h - 0.04, 0.05, M.metal, sx * (w / 2 - 0.06), (h - 0.04) / 2, -d / 2 + 0.06, 0.008);
          B.box(0.04, 0.04, d - 0.12, M.metal, sx * (w / 2 - 0.06), 0.12, 0, 0.006);
        }
        B.box(w - 0.14, 0.24, 0.02, M.metal, 0, h - 0.2, -d / 2 + 0.08, 0.004);   // modesty panel
        if (o.drawers) {
          B.box(0.4, h * 0.62, d * 0.85, M.metal, w / 2 - 0.3, h * 0.33, 0, 0.01);
          for (let i = 0; i < 3; i++) B.box(0.16, 0.02, 0.02, M.dark, w / 2 - 0.3, h * (0.14 + 0.18 * i), d * 0.43 + 0.01, 0.006);
        }
      });
      return p[1] + h;
    },
    printer: (p, o = {}) => {
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(0.46, 0.22, 0.4, M.light, 0, 0.11, 0, 0.02);
        B.box(0.3, 0.012, 0.16, M.dark, 0, 0.226, -0.05, 0.004);
        B.box(0.28, 0.01, 0.12, M.paper[0], 0, 0.14, 0.23, 0.002, [0.15, 0, 0]);  // tray with a page
        B.box(0.08, 0.01, 0.04, M.dark, 0.15, 0.224, 0.12, 0.003);
      });
    },
  };
  return K;
};

/**
 * A lit screen: an unlit canvas plate with a plausible interface on it (title bar, rows, a chart). Like skyPlate and
 * lampPlate it is not inked and not tone-mapped, so it stays bright whatever the room light does — the office's
 * second bright thing after the window.
 */
export const screenPlate = (parent: THREE.Object3D, s: Face2, o: { seed?: number; brightness?: number; accent?: string; base?: string } = {}) => {
  const r = rng(o.seed ?? 1);
  const W = 256, H = Math.max(64, Math.round((256 * s.h) / s.w));
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = o.base ?? "#EAF1F8"; g.fillRect(0, 0, W, H);
  g.fillStyle = o.accent ?? "#4C7FC0"; g.fillRect(0, 0, W, H * 0.1);                     // title bar
  g.fillStyle = "#C9D6E4"; g.fillRect(0, H * 0.1, W * 0.22, H * 0.9);                    // side panel
  for (let i = 0; i < 7; i++) { g.fillStyle = "#9FB3C8"; g.fillRect(W * 0.03, H * (0.16 + i * 0.1), W * (0.1 + 0.06 * r()), H * 0.035); }
  for (let i = 0; i < 6; i++) {                                                            // rows of text
    g.fillStyle = i === 2 ? "#E0A24A" : "#8C9DB0";
    g.fillRect(W * 0.27, H * (0.17 + i * 0.075), W * (0.25 + 0.38 * r()), H * 0.028);
  }
  const bars = 6;                                                                          // a little bar chart
  for (let i = 0; i < bars; i++) {
    const bh = H * (0.08 + 0.22 * r());
    g.fillStyle = ["#4C7FC0", "#D0644E", "#5E9E6A"][i % 3];
    g.fillRect(W * (0.3 + i * 0.1), H * 0.94 - bh, W * 0.06, bh);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false });
  m.color.setScalar(o.brightness ?? 1);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), m);
  plate.position.set(...s.pos);
  plate.rotation.set(-(s.tilt ?? 0), s.rotY, 0, "YXZ");
  plate.userData.noInk = true;
  parent.add(plate);
  return plate;
};

/** a flat glowing ceiling panel: a fluorescent fitting, seen from below */
export const ceilingPanel = (parent: THREE.Object3D, p: T3, w: number, d: number, o: { brightness?: number } = {}) => {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color("#fbf8f0").multiplyScalar(o.brightness ?? 1.1), toneMapped: false, fog: false });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
  q.rotation.x = Math.PI / 2;
  q.position.set(...p);
  q.userData.noInk = true;
  parent.add(q);
  return q;
};
