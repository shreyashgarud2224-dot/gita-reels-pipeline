// KIT · SETS · HOME PROPS. The family hooks happen at home: an Indian kitchen and the dining table next to it. The
// things that say "home" at a glance — a granite counter with a two-burner stove and a pressure cooker, a steel plate
// rack, a fridge with magnets, a water filter on the wall, a wooden dining table, a ceiling fan. Built the same way
// as kit/sets/props.ts: drawn into a Builder (one mesh per material), seeded, never Math.random.
//
//   const H = homeKit(B, mats);
//   const top = H.counter([x, 0, z], 3.4, 0.62, 0.86);       // returns the height of its top
//   H.stove([x, top, z]); H.cooker([x - 0.14, top + 0.06, z]);
//   const fan = ceilingFan(root, [0, 2.9, 0], mats);         // its own group: turn fan.blades.rotation.y per frame
//
// Space: metres, y up, the prop's base on the floor (or on the surface it stands on) at p; rot = yaw, 0 = facing +z.
import * as THREE from "three";
import { Builder } from "../builder";
import { rng, pick } from "./props";

type T3 = [number, number, number];

export interface HomeMats {
  /** the counter top: black granite */
  granite: THREE.Material;
  /** cabinet fronts under the counter */
  cabinet: THREE.Material;
  /** steel: vessels, plates, the rack, the cooker */
  steel: THREE.Material;
  /** black: stove, handles, knobs */
  dark: THREE.Material;
  /** white: tiles, the filter, the tube light housing */
  white: THREE.Material;
  /** tile grout and darker trim */
  grout: THREE.Material;
  /** furniture wood */
  wood: THREE.Material;
  woodDark: THREE.Material;
  /** the fridge body */
  fridge: THREE.Material;
  /** the colour carriers: magnets, jars, cloth, fruit */
  accent: THREE.Material[];
  paper: THREE.Material[];
}

export interface HomeKit {
  /** a kitchen counter with cabinet doors under it and a granite top. Returns the height of its top. */
  counter: (p: T3, len: number, d: number, h: number, o?: { rot?: number; doors?: number }) => number;
  /** wall tiles: a w x h patch of square tiles flat against a wall facing +z (rotate with rot) */
  tiles: (p: T3, w: number, h: number, o?: { rot?: number; size?: number; seed?: number; accent?: number }) => void;
  /** a two-burner gas stove on a counter */
  stove: (p: T3, o?: { rot?: number }) => void;
  /** a pressure cooker: steel body, black handle, the whistle on the lid */
  cooker: (p: T3, o?: { rot?: number; size?: number }) => void;
  /** a kadhai (deep pan) with two loop handles */
  kadhai: (p: T3, o?: { rot?: number }) => void;
  /** a steel vessel (patila), straight-sided with a rim */
  vessel: (p: T3, r: number, h: number, o?: { lid?: boolean }) => void;
  /** a wall rack of steel plates standing on edge, cups hanging under it */
  plateRack: (p: T3, w: number, o?: { rot?: number; seed?: number }) => void;
  /** the round spice box (masala dabba) */
  spiceBox: (p: T3) => void;
  /** a row of jars with coloured lids along a shelf */
  jars: (p: T3, len: number, o?: { rot?: number; seed?: number }) => void;
  /** a fridge with two doors, magnets and a note */
  fridge: (p: T3, w: number, h: number, o?: { rot?: number; seed?: number }) => void;
  /** a water filter fixed to a wall */
  filter: (p: T3, o?: { rot?: number }) => void;
  /** a wooden dining table. Returns the height of its top. */
  table: (p: T3, w: number, d: number, h: number, o?: { rot?: number }) => number;
  /** a wooden dining chair; it faces +z (towards where the sitter looks) when rot = 0 */
  chair: (p: T3, o?: { rot?: number; seat?: number }) => void;
  /** a steel plate and tumbler, set on a table */
  place: (p: T3, o?: { rot?: number }) => void;
  /** a fruit bowl */
  fruit: (p: T3, o?: { seed?: number }) => void;
  /** a wall calendar with a picture on top */
  calendar: (p: T3, o?: { rot?: number; seed?: number }) => void;
  /** a small shrine shelf: a framed picture, a brass lamp, a marigold garland over the frame */
  shrine: (p: T3, o?: { rot?: number }) => void;
  /** a wall shelf (bracket and board) */
  wallShelf: (p: T3, len: number, o?: { rot?: number }) => number;
}

export const homeKit = (B: Builder, M: HomeMats): HomeKit => {
  const K: HomeKit = {
    counter: (p, len, d, h, o = {}) => {
      const n = o.doors ?? Math.max(2, Math.round(len / 0.55));
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(len, h - 0.1, d - 0.04, M.cabinet, 0, (h - 0.1) / 2 + 0.06, -0.02, 0.01);
        B.box(len, 0.06, d - 0.1, M.woodDark, 0, 0.03, -0.05, 0.004);                       // the kick plinth
        const dw = len / n;
        for (let i = 0; i < n; i++) {
          const x = -len / 2 + dw * (i + 0.5);
          B.box(dw - 0.03, h - 0.2, 0.02, M.cabinet, x, (h - 0.2) / 2 + 0.08, d / 2 - 0.03, 0.008);
          B.box(0.12, 0.022, 0.025, M.steel, x + (i % 2 ? -1 : 1) * (dw / 2 - 0.1), h - 0.22, d / 2 - 0.01, 0.006);   // handle
        }
        B.box(len + 0.02, 0.04, d + 0.02, M.granite, 0, h - 0.02, 0, 0.008);                // the granite top
      });
      return p[1] + h;
    },
    tiles: (p, w, h, o = {}) => {
      const r = rng(o.seed ?? 3), s = o.size ?? 0.2, nx = Math.max(1, Math.round(w / s)), ny = Math.max(1, Math.round(h / s));
      const tw = w / nx, th = h / ny;
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(w, h, 0.01, M.grout, 0, h / 2, 0.005, 0);
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
          const m = (o.accent ?? 0) > 0 && r() < (o.accent ?? 0) ? pick(r, M.accent) : M.white;
          B.box(tw - 0.012, th - 0.012, 0.012, m, -w / 2 + tw * (i + 0.5), th * (j + 0.5), 0.012, 0.002);
        }
      });
    },
    stove: (p, o = {}) => {
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(0.68, 0.08, 0.4, M.dark, 0, 0.04, 0, 0.02);
        B.box(0.64, 0.012, 0.36, M.steel, 0, 0.084, 0, 0.004);
        for (const sx of [-1, 1]) {
          B.cyl(0.075, 0.02, M.dark, sx * 0.17, 0.1, -0.02, [0, 0, 0], 18);                 // burner
          for (let k = 0; k < 4; k++) B.box(0.16, 0.012, 0.018, M.dark, sx * 0.17, 0.118, -0.02, 0.003, [0, (k * Math.PI) / 4, 0]);   // pan support
          B.cyl(0.022, 0.03, M.dark, sx * 0.12, 0.05, 0.205, [Math.PI / 2, 0, 0], 12);       // knob
        }
      });
    },
    cooker: (p, o = {}) => {
      const k = o.size ?? 1;
      B.at(p, [0, o.rot ?? 0, 0], k, () => {
        B.cyl(0.11, 0.17, M.steel, 0, 0.085, 0, [0, 0, 0], 22, 0.115);
        B.cyl(0.118, 0.02, M.steel, 0, 0.18, 0, [0, 0, 0], 22);                            // lid rim
        B.cyl(0.1, 0.025, M.steel, 0, 0.2, 0, [0, 0, 0], 22, 0.07);                       // lid dome
        B.cyl(0.014, 0.05, M.dark, 0, 0.235, 0, [0, 0, 0], 10);                           // the whistle
        B.box(0.26, 0.035, 0.045, M.dark, 0.23, 0.19, 0, 0.015);                          // long handle
        B.box(0.08, 0.03, 0.04, M.dark, -0.15, 0.15, 0, 0.012);                           // short handle
      });
    },
    kadhai: (p, o = {}) => {
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.cyl(0.07, 0.04, M.dark, 0, 0.02, 0, [0, 0, 0], 20, 0.13);
        B.cyl(0.13, 0.05, M.dark, 0, 0.065, 0, [0, 0, 0], 20, 0.16);
        for (const sx of [-1, 1]) B.box(0.05, 0.016, 0.03, M.dark, sx * 0.18, 0.085, 0, 0.006);
      });
    },
    vessel: (p, r0, h, o = {}) => {
      B.at(p, [0, 0, 0], 1, () => {
        B.cyl(r0 * 0.94, h, M.steel, 0, h / 2, 0, [0, 0, 0], 20, r0);
        B.cyl(r0 * 1.06, h * 0.08, M.steel, 0, h, 0, [0, 0, 0], 20);
        if (o.lid) { B.cyl(r0 * 1.02, h * 0.06, M.steel, 0, h + h * 0.06, 0, [0, 0, 0], 20, r0 * 0.6); B.ball(r0 * 0.12, M.steel, 0, h + h * 0.12, 0); }
      });
    },
    plateRack: (p, w, o = {}) => {
      const r = rng(o.seed ?? 4);
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        // two rails and a tray: plates stand in the lower one, glasses sit on the upper
        B.box(w, 0.02, 0.2, M.steel, 0, 0, 0.1, 0.004);
        B.box(w, 0.02, 0.2, M.steel, 0, 0.34, 0.1, 0.004);
        for (const sx of [-1, 1]) B.box(0.02, 0.36, 0.2, M.steel, sx * w / 2, 0.17, 0.1, 0.004);
        B.box(w, 0.015, 0.015, M.steel, 0, 0.16, 0.19, 0.002);                             // front rail
        const n = Math.floor((w - 0.1) / 0.045);
        for (let i = 0; i < n; i++) {
          const rr = 0.13 + 0.02 * r();
          B.cyl(rr, 0.008, M.steel, -w / 2 + 0.07 + i * 0.045, rr + 0.012, 0.1, [0, 0.8, Math.PI / 2 + (r() - 0.5) * 0.12], 22);   // fanned, so their faces show
        }
        let x = -w / 2 + 0.06;
        while (x < w / 2 - 0.06) {
          const rr = 0.032 + 0.008 * r(), hh = 0.09 + 0.04 * r();
          B.cyl(rr * 0.85, hh, r() < 0.2 ? pick(r, M.accent) : M.steel, x, 0.35 + hh / 2, 0.1, [0, 0, 0], 14, rr);
          x += rr * 2 + 0.02;
        }
      });
    },
    spiceBox: (p) => {
      B.at(p, [0, 0, 0], 1, () => {
        B.cyl(0.13, 0.07, M.steel, 0, 0.035, 0, [0, 0, 0], 24);
        B.cyl(0.132, 0.012, M.steel, 0, 0.075, 0, [0, 0, 0], 24, 0.125);
      });
    },
    jars: (p, len, o = {}) => {
      const r = rng(o.seed ?? 6);
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        let x = -len / 2;
        while (x < len / 2) {
          const rr = 0.045 + 0.02 * r(), hh = 0.12 + 0.08 * r();
          if (x + rr * 2 > len / 2) break;
          B.cyl(rr, hh, M.white, x + rr, hh / 2, 0, [0, 0, 0], 14);
          B.cyl(rr * 0.92, hh * 0.55, pick(r, M.accent), x + rr, hh * 0.35, 0, [0, 0, 0], 14, rr * 0.92);   // the contents showing
          B.cyl(rr * 1.05, 0.03, pick(r, M.accent), x + rr, hh + 0.015, 0, [0, 0, 0], 14);   // lid
          x += rr * 2 + 0.025;
        }
      });
    },
    fridge: (p, w, h, o = {}) => {
      const r = rng(o.seed ?? 8), d = 0.66;
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(w, h, d, M.fridge, 0, h / 2 + 0.03, 0, 0.04);
        B.box(w - 0.02, 0.012, 0.02, M.grout, 0, h * 0.7, d / 2 + 0.004, 0);               // the gap between the doors
        B.box(0.03, 0.22, 0.04, M.steel, -w / 2 + 0.07, h * 0.7 + 0.16, d / 2 + 0.02, 0.01);
        B.box(0.03, 0.3, 0.04, M.steel, -w / 2 + 0.07, h * 0.7 - 0.22, d / 2 + 0.02, 0.01);
        for (let i = 0; i < 6; i++)                                                           // magnets
          B.box(0.045 + 0.03 * r(), 0.04 + 0.03 * r(), 0.015, pick(r, M.accent), -w * 0.25 + w * 0.55 * r(), h * 0.75 + 0.18 * h * r(), d / 2 + 0.008, 0.006);
        B.box(0.18, 0.24, 0.006, M.paper[0], w * 0.12, h * 0.48, d / 2 + 0.004, 0.001, [0, 0, 0.06]);   // a note or a bill
        B.box(0.05, 0.04, 0.012, M.accent[0], w * 0.12, h * 0.48 + 0.12, d / 2 + 0.01, 0.004);
        for (const sx of [-1, 1]) B.box(0.06, 0.03, 0.06, M.dark, sx * (w / 2 - 0.06), 0.015, d / 2 - 0.06, 0.005);
      });
    },
    filter: (p, o = {}) => {
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(0.3, 0.46, 0.18, M.white, 0, 0, 0.09, 0.04);
        B.box(0.22, 0.12, 0.02, M.accent[1], 0, 0.08, 0.185, 0.01);                       // the blue panel
        B.box(0.05, 0.06, 0.05, M.dark, 0, -0.24, 0.12, 0.01);                             // the tap
      });
    },
    table: (p, w, d, h, o = {}) => {
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(w, 0.045, d, M.wood, 0, h - 0.022, 0, 0.012);
        B.box(w - 0.12, 0.08, d - 0.12, M.woodDark, 0, h - 0.085, 0, 0.006);               // apron
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(0.055, h - 0.05, 0.055, M.woodDark, sx * (w / 2 - 0.08), (h - 0.05) / 2, sz * (d / 2 - 0.08), 0.008);
      });
      return p[1] + h;
    },
    chair: (p, o = {}) => {
      const s = o.seat ?? 0.46;
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(0.44, 0.04, 0.42, M.wood, 0, s, 0, 0.012);
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(0.04, s, 0.04, M.woodDark, sx * 0.19, s / 2, sz * 0.18, 0.006);
        for (const sx of [-1, 1]) B.box(0.04, 0.5, 0.04, M.woodDark, sx * 0.19, s + 0.25, -0.19, 0.006);   // the back posts
        B.box(0.42, 0.1, 0.03, M.wood, 0, s + 0.44, -0.19, 0.01);                          // top rail
        for (const sx of [-0.09, 0, 0.09]) B.box(0.03, 0.34, 0.02, M.wood, sx, s + 0.2, -0.19, 0.004);   // slats
      });
    },
    place: (p, o = {}) => {
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.cyl(0.14, 0.012, M.steel, 0, 0.006, 0, [0, 0, 0], 24);
        B.cyl(0.15, 0.014, M.steel, 0, 0.016, 0, [0, 0, 0], 24, 0.155);
        B.cyl(0.033, 0.11, M.steel, 0.21, 0.055, -0.05, [0, 0, 0], 16, 0.038);              // tumbler
      });
    },
    fruit: (p, o = {}) => {
      const r = rng(o.seed ?? 9);
      B.at(p, [0, 0, 0], 1, () => {
        B.cyl(0.08, 0.05, M.steel, 0, 0.025, 0, [0, 0, 0], 18, 0.15);
        const cols = M.accent;
        for (let i = 0; i < 6; i++) { const a = i * 1.1 + r(), rr = 0.045 + 0.01 * r(); B.ball(rr, cols[i % cols.length], Math.cos(a) * 0.07, 0.07 + (i > 3 ? 0.05 : 0), Math.sin(a) * 0.07); }
      });
    },
    calendar: (p, o = {}) => {
      const r = rng(o.seed ?? 10);
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(0.34, 0.25, 0.008, pick(r, M.accent), 0, 0.16, 0, 0.002);                    // the picture
        B.box(0.3, 0.19, 0.01, M.paper[1], 0, 0.16, 0.002, 0.001);
        B.box(0.34, 0.32, 0.008, M.paper[0], 0, -0.12, 0, 0.002);                          // the month
        for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++)
          B.box(0.03, 0.035, 0.01, (i * 7 + j) % 7 === 0 ? M.accent[0] : M.grout, -0.135 + j * 0.045, -0.02 - i * 0.05, 0.002, 0);
        B.box(0.36, 0.02, 0.014, M.woodDark, 0, 0.29, 0.002, 0.004);                       // the rod at the top
      });
    },
    shrine: (p, o = {}) => {
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(0.5, 0.03, 0.22, M.wood, 0, 0, 0.11, 0.008);                                 // the shelf
        for (const sx of [-1, 1]) B.box(0.03, 0.1, 0.16, M.woodDark, sx * 0.2, -0.065, 0.08, 0.004);
        B.box(0.26, 0.32, 0.025, M.woodDark, 0, 0.2, 0.02, 0.006);                        // the framed picture
        B.box(0.2, 0.26, 0.03, M.accent[2], 0, 0.2, 0.024, 0.003);
        B.box(0.12, 0.16, 0.034, M.accent[1], 0, 0.19, 0.026, 0.003);
        for (let i = 0; i <= 10; i++) {                                                     // the garland, a curve over the frame
          const t = i / 10, a = Math.PI * t;
          B.ball(0.018, i % 2 ? M.accent[3] : M.accent[0], -Math.cos(a) * 0.14, 0.2 + Math.sin(a) * 0.17 - 0.02, 0.05);
        }
        B.cyl(0.03, 0.035, M.accent[3], 0.15, 0.033, 0.14, [0, 0, 0], 12, 0.045);         // the brass lamp (diya)
        B.cyl(0.012, 0.03, M.accent[3], -0.16, 0.03, 0.14, [0, 0, 0], 8);                 // incense stand
        B.box(0.004, 0.16, 0.004, M.woodDark, -0.16, 0.12, 0.14, 0);
      });
    },
    wallShelf: (p, len, o = {}) => {
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(len, 0.03, 0.24, M.wood, 0, 0, 0.12, 0.008);
        for (const sx of [-1, 1]) B.box(0.03, 0.14, 0.18, M.woodDark, sx * (len / 2 - 0.12), -0.085, 0.09, 0.004);
      });
      return p[1] + 0.015;
    },
  };
  return K;
};

/** A ceiling fan, as its own group so it can turn: rod, motor, three blades. Turn `fan.blades.rotation.y` per frame
 *  (from the frame number, so a render is repeatable). */
export const ceilingFan = (parent: THREE.Object3D, p: T3, M: Pick<HomeMats, "white" | "steel" | "dark">, o: { drop?: number; span?: number } = {}) => {
  const drop = o.drop ?? 0.45, span = o.span ?? 0.62;
  const g = new THREE.Group(); g.position.set(...p);
  const Bs = new Builder();
  Bs.cyl(0.07, 0.05, M.white, 0, -0.025, 0, [0, 0, 0], 16);                              // canopy at the ceiling
  Bs.cyl(0.016, drop, M.white, 0, -drop / 2, 0, [0, 0, 0], 10);                           // the down-rod
  const fixed = Bs.done();
  const Bb = new Builder();
  Bb.cyl(0.13, 0.11, M.white, 0, 0, 0, [0, 0, 0], 22, 0.1);                               // motor
  Bb.cyl(0.06, 0.03, M.steel, 0, -0.07, 0, [0, 0, 0], 16);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    Bb.box(span, 0.012, 0.12, M.white, Math.cos(a) * (span / 2 + 0.12), 0.0, -Math.sin(a) * (span / 2 + 0.12), 0.006, [0, a, 0]);
  }
  const blades = Bb.done(); blades.position.y = -drop - 0.05;
  g.add(fixed, blades); parent.add(g);
  return { group: g, blades, fixed };
};
