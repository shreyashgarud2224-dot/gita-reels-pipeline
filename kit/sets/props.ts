// KIT · PROPS: the clutter layer. The kit builds a set's SHELL (walls, ground, a boat) well and leaves it empty.
// Measured against the reference Reels, that emptiness is the single biggest remaining difference: their mid-range
// colour (saturation mean 0.38) comes from dense, varied worlds — shelves of pots, hanging cloth, baskets, plants,
// crowds of small objects — while a correct but bare room measures 0.27 however carefully it is tinted.
//
// Everything here draws into a `Builder`, so a hundred props still cost one mesh per material. Everything is a pure
// function of a SEED (never Math.random), so a set builds identically on every render and in the studio.
//
//   const P = propKit(B, { wood: mWood, cloth: mCloth, clay: mClay, metal: mMetal, leaf: mLeaf, paper: mPaper });
//   P.shelf([x, y, z], 1.4, { seed: 3 });                 // fills a shelf with mixed clutter
//   P.pot([x, 0, z], 0.22, { seed: 7 });                  // one vessel
//   P.scatter(9, 11, [x0, z0], [x1, z1], (p, s) => P.basket(p, 0.14 + 0.05 * s()));
//
// `lampPlate` is the other half of the job: the references almost always have a SECOND bright thing besides the sky
// (a lamp, a fire, the moon) and that is what carries their luma p98 of 0.80. It is an unlit plate, like skyPlate.
import * as THREE from "three";
import type { Builder } from "../builder";

type T3 = [number, number, number];

/** Deterministic stream of numbers in [0,1) from an integer seed. The same seed always builds the same clutter. */
export const rng = (seed: number) => {
  let s = (seed | 0) * 1664525 + 1013904223;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 8) & 0xffffff) / 0x1000000;
  };
};

/** Pick one of a list, by the stream. */
export const pick = <T,>(r: () => number, xs: readonly T[]): T => xs[Math.min(xs.length - 1, Math.floor(r() * xs.length))];

export interface PropMats {
  /** carcass, poles, handles */
  wood: THREE.Material;
  /** darker wood for edges and legs */
  woodDark?: THREE.Material;
  /** cloth, cushions, hangings — the main colour carrier */
  cloth: THREE.Material[];
  /** pots, jars, bowls */
  clay: THREE.Material[];
  /** pans, lamps, rims */
  metal: THREE.Material;
  /** foliage */
  leaf: THREE.Material;
  /** paper, books, scrolls */
  paper: THREE.Material[];
}

export interface PropKit {
  /** a turned vessel: belly, neck, lip. h is the full height. */
  pot: (p: T3, h: number, o?: { seed?: number; mat?: THREE.Material; lid?: boolean }) => void;
  /** a shallow bowl */
  bowl: (p: T3, r: number, o?: { seed?: number; mat?: THREE.Material }) => void;
  /** a woven basket, slightly tapered, with a rim */
  basket: (p: T3, r: number, o?: { seed?: number; h?: number }) => void;
  /** a slumped sack */
  sack: (p: T3, r: number, o?: { seed?: number }) => void;
  /** a closed crate with plank lines */
  crate: (p: T3, w: number, o?: { seed?: number; rot?: number }) => void;
  /** a stack of books lying flat, each a different spine colour */
  bookStack: (p: T3, n: number, o?: { seed?: number; w?: number }) => void;
  /** books standing in a row, leaning at the end */
  bookRow: (p: T3, len: number, o?: { seed?: number; h?: number }) => void;
  /** a rolled scroll */
  scroll: (p: T3, len: number, o?: { seed?: number; rot?: number }) => void;
  /** a potted plant: pot plus leaf cards on stems */
  plant: (p: T3, h: number, o?: { seed?: number; leaves?: number }) => void;
  /** a folded cloth or cushion */
  cushion: (p: T3, w: number, o?: { seed?: number; rot?: number }) => void;
  /** cloth hanging from a line or a rail, with a wavy hem */
  hanging: (p: T3, w: number, h: number, o?: { seed?: number; rot?: number }) => void;
  /** a run of small things along a line, as on a shelf or a sill */
  shelf: (p: T3, len: number, o?: { seed?: number; rot?: number; density?: number }) => void;
  /** a framed picture or a hanging board flat against a wall */
  wallArt: (p: T3, w: number, h: number, o?: { seed?: number; rot?: number }) => void;
  /** a water pot on a stand */
  stand: (p: T3, h: number, o?: { seed?: number }) => void;
  /** place n things between two corners of the floor, never closer than `gap` to each other */
  scatter: (n: number, seed: number, a: [number, number], b: [number, number], fn: (p: T3, r: () => number, i: number) => void, gap?: number) => void;
}

export const propKit = (B: Builder, M: PropMats): PropKit => {
  const dark = M.woodDark ?? M.wood;
  const K: PropKit = {
    pot: (p, h, o = {}) => {
      const r = rng(o.seed ?? 1), m = o.mat ?? pick(r, M.clay);
      const belly = h * (0.42 + 0.12 * r()), neck = h * (0.17 + 0.07 * r());
      B.at(p, [0, r() * 6.28, 0], 1, () => {
        B.cyl(belly * 0.62, h * 0.22, m, 0, h * 0.11, 0, [0, 0, 0], 14, belly);            // base flaring out
        B.cyl(belly, h * 0.34, m, 0, h * 0.39, 0, [0, 0, 0], 14, belly * 0.86);            // belly
        B.cyl(belly * 0.86, h * 0.26, m, 0, h * 0.69, 0, [0, 0, 0], 14, neck);             // shoulder
        B.cyl(neck * 1.22, h * 0.08, m, 0, h * 0.86, 0, [0, 0, 0], 14, neck * 1.3);        // lip
        if (o.lid ?? r() > 0.55) B.cyl(neck * 1.32, h * 0.05, dark, 0, h * 0.92, 0, [0, 0, 0], 14, neck * 0.9);
      });
    },
    bowl: (p, r0, o = {}) => {
      const r = rng(o.seed ?? 2), m = o.mat ?? pick(r, M.clay);
      B.at(p, [0, r() * 6.28, 0], 1, () => {
        B.cyl(r0 * 0.42, r0 * 0.1, m, 0, r0 * 0.05, 0, [0, 0, 0], 12);
        B.cyl(r0 * 0.5, r0 * 0.46, m, 0, r0 * 0.33, 0, [0, 0, 0], 14, r0);
        B.cyl(r0 * 1.04, r0 * 0.06, dark, 0, r0 * 0.56, 0, [0, 0, 0], 14, r0 * 1.04);
      });
    },
    basket: (p, r0, o = {}) => {
      const r = rng(o.seed ?? 3), h = o.h ?? r0 * (1.1 + 0.5 * r());
      B.at(p, [0, r() * 6.28, 0], 1, () => {
        B.cyl(r0 * 0.78, h, M.wood, 0, h / 2, 0, [0, 0, 0], 12, r0);
        for (let i = 0; i < 3; i++) B.cyl(r0 * (0.8 + 0.07 * i) + 0.004, h * 0.035, dark, 0, h * (0.18 + 0.3 * i), 0, [0, 0, 0], 12, r0 * (0.8 + 0.07 * i) + 0.004);
        B.cyl(r0 * 1.05, h * 0.06, dark, 0, h, 0, [0, 0, 0], 12, r0 * 1.05);
      });
    },
    sack: (p, r0, o = {}) => {
      const r = rng(o.seed ?? 4), m = pick(r, M.cloth);
      B.at(p, [0, r() * 6.28, 0], 1, () => {
        B.ball(r0, m, 0, r0 * 0.82, 0, [1, 0.92 + 0.2 * r(), 0.94]);
        B.cyl(r0 * 0.4, r0 * 0.5, m, 0, r0 * 1.62, 0, [0, 0, 0], 10, r0 * 0.26);
        B.cyl(r0 * 0.3, r0 * 0.07, dark, 0, r0 * 1.5, 0, [0, 0, 0], 10, r0 * 0.3);
      });
    },
    crate: (p, w, o = {}) => {
      const r = rng(o.seed ?? 5), h = w * (0.6 + 0.3 * r()), d = w * (0.78 + 0.3 * r());
      B.at(p, [0, o.rot ?? (r() - 0.5) * 1.1, 0], 1, () => {
        B.box(w, h, d, M.wood, 0, h / 2, 0, 0.012);
        for (const sz of [-1, 1]) for (let i = 0; i < 2; i++) B.box(w * 1.02, h * 0.1, 0.012, dark, 0, h * (0.26 + 0.44 * i), (sz * d) / 2, 0);
        for (const sx of [-1, 1]) B.box(0.012, h * 1.02, d * 0.98, dark, (sx * w) / 2, h / 2, 0, 0);
      });
    },
    bookStack: (p, n, o = {}) => {
      const r = rng(o.seed ?? 6), w = o.w ?? 0.22;
      B.at(p, [0, (r() - 0.5) * 0.7, 0], 1, () => {
        let y = 0;
        for (let i = 0; i < n; i++) {
          const t = 0.03 + 0.025 * r(), ww = w * (0.84 + 0.3 * r());
          B.box(ww, t, ww * 0.74, pick(r, M.paper), (r() - 0.5) * 0.03, y + t / 2, (r() - 0.5) * 0.03, 0.005, [0, (r() - 0.5) * 0.3, 0]);
          y += t;
        }
      });
    },
    bookRow: (p, len, o = {}) => {
      const r = rng(o.seed ?? 7), h0 = o.h ?? 0.26;
      B.at(p, [0, o.seed !== undefined ? 0 : 0, 0], 1, () => {
        let x = -len / 2;
        while (x < len / 2 - 0.03) {
          const t = 0.026 + 0.03 * r(), h = h0 * (0.82 + 0.34 * r()), lean = x + t > len / 2 - 0.1 ? (r() - 0.2) * 0.5 : (r() - 0.5) * 0.08;
          B.box(t, h, h * 0.72, pick(r, M.paper), x + t / 2, h / 2, 0, 0.004, [0, 0, lean]);
          x += t + 0.004;
        }
      });
    },
    scroll: (p, len, o = {}) => {
      const r = rng(o.seed ?? 8);
      B.at(p, [0, o.rot ?? r() * 6.28, 0], 1, () => {
        B.cyl(0.028 + 0.012 * r(), len, pick(r, M.paper), 0, 0.03, 0, [0, 0, Math.PI / 2], 10);
        for (const sx of [-1, 1]) B.cyl(0.013, 0.04, dark, (sx * len) / 2, 0.03, 0, [0, 0, Math.PI / 2], 8);
      });
    },
    plant: (p, h, o = {}) => {
      const r = rng(o.seed ?? 9), n = o.leaves ?? 7 + Math.floor(r() * 6), pr = h * 0.2;
      B.at(p, [0, r() * 6.28, 0], 1, () => {
        B.cyl(pr * 0.78, h * 0.3, pick(r, M.clay), 0, h * 0.15, 0, [0, 0, 0], 12, pr);
        B.cyl(pr * 1.1, h * 0.05, dark, 0, h * 0.3, 0, [0, 0, 0], 12, pr * 1.1);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 6.28 + r() * 0.5, tilt = 0.5 + 0.7 * r(), L = h * (0.4 + 0.35 * r());
          B.at([Math.cos(a) * pr * 0.3, h * 0.3, Math.sin(a) * pr * 0.3], [0, -a, 0], 1, () => {
            B.cyl(0.008, L, M.leaf, 0, L * 0.45 * Math.cos(tilt), L * 0.45 * Math.sin(tilt), [tilt, 0, 0], 6);
            // a flattened ball, not a box: a flat rectangle at this scale reads as a slab of colour stuck to the
            // wall rather than as a leaf, and that is exactly what it looked like in the first render.
            B.ball(L * 0.17, M.leaf, 0, L * 0.88 * Math.cos(tilt), L * 0.88 * Math.sin(tilt), [0.75, 0.2, 1.5]);
          });
        }
      });
    },
    cushion: (p, w, o = {}) => {
      const r = rng(o.seed ?? 10), m = pick(r, M.cloth);
      B.at(p, [0, o.rot ?? r() * 6.28, 0], 1, () => {
        B.box(w, w * 0.26, w * 0.78, m, 0, w * 0.13, 0, w * 0.1);
        if (r() > 0.5) B.box(w * 0.86, w * 0.2, w * 0.66, pick(r, M.cloth), (r() - 0.5) * 0.04, w * 0.35, 0, w * 0.08, [0, (r() - 0.5) * 0.5, 0]);
      });
    },
    hanging: (p, w, h, o = {}) => {
      const r = rng(o.seed ?? 11), m = pick(r, M.cloth), n = 5;
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        for (let i = 0; i < n; i++) {
          const x = (i / (n - 1) - 0.5) * w, drop = h * (0.86 + 0.2 * Math.sin(i * 2.1 + r()));
          B.box(w / n + 0.004, drop, 0.012, m, x, -drop / 2, 0, 0.006, [0, 0, (r() - 0.5) * 0.05]);
        }
        B.cyl(0.012, w * 1.06, dark, 0, 0.012, 0, [0, 0, Math.PI / 2], 8);
      });
    },
    shelf: (p, len, o = {}) => {
      const r = rng(o.seed ?? 12), d = o.density ?? 1;
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        let x = -len / 2 + 0.06;
        let i = 0;
        while (x < len / 2 - 0.08) {
          const kind = r();
          const s = (0.09 + 0.07 * r()) / d;
          if (kind < 0.3) { K.pot([x + s, 0, (r() - 0.5) * 0.03], s * 2.1, { seed: (o.seed ?? 12) * 31 + i }); x += s * 2.4; }
          else if (kind < 0.5) { K.bowl([x + s, 0, 0], s * 1.1, { seed: (o.seed ?? 12) * 37 + i }); x += s * 2.5; }
          else if (kind < 0.7) { K.bookRow([x + s * 1.6, 0, 0], s * 3.2, { seed: (o.seed ?? 12) * 41 + i, h: s * 2.4 }); x += s * 3.6; }
          else if (kind < 0.85) { K.bookStack([x + s, 0, 0], 2 + Math.floor(r() * 3), { seed: (o.seed ?? 12) * 43 + i, w: s * 1.8 }); x += s * 2.4; }
          else { K.basket([x + s, 0, 0], s * 0.9, { seed: (o.seed ?? 12) * 47 + i }); x += s * 2.3; }
          i++;
        }
      });
    },
    wallArt: (p, w, h, o = {}) => {
      const r = rng(o.seed ?? 13);
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        B.box(w, h, 0.03, dark, 0, 0, 0, 0.008);
        B.box(w * 0.86, h * 0.86, 0.034, pick(r, M.cloth), 0, 0, 0.004, 0.004);
        if (r() > 0.5) B.box(w * 0.5, h * 0.2, 0.038, pick(r, M.paper), 0, -h * 0.2, 0.006, 0.004);
      });
    },
    stand: (p, h, o = {}) => {
      const r = rng(o.seed ?? 14);
      B.at(p, [0, r() * 6.28, 0], 1, () => {
        for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.28; B.cyl(0.018, h, dark, Math.cos(a) * h * 0.2, h / 2, Math.sin(a) * h * 0.2, [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12], 8); }
        B.cyl(h * 0.26, 0.03, M.wood, 0, h, 0, [0, 0, 0], 12);
        K.pot([0, h + 0.015, 0], h * 0.75, { seed: (o.seed ?? 14) * 53 });
      });
    },
    scatter: (n, seed, a, b, fn, gap = 0.2) => {
      const r = rng(seed), done: [number, number][] = [];
      for (let i = 0, tries = 0; i < n && tries < n * 24; tries++) {
        const x = a[0] + (b[0] - a[0]) * r(), z = a[1] + (b[1] - a[1]) * r();
        if (done.some(([px, pz]) => Math.hypot(px - x, pz - z) < gap)) continue;
        done.push([x, z]); fn([x, 0, z], r, i); i++;
      }
    },
  };
  return K;
};

/** An unlit bright plate: a lamp flame, a fire, a glowing window. The references nearly always have a SECOND bright
 *  thing besides the sky, and it is what carries their luma p98 of 0.80. Not inked, never tone-mapped. */
export const lampPlate = (parent: THREE.Object3D, p: T3, r: number, o: { color?: string; brightness?: number } = {}) => {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 1, 32, 32, 31);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,240,205,0.95)");
  grad.addColorStop(1, "rgba(255,210,140,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(o.color ?? "#fff3d6"), transparent: true, depthWrite: false, toneMapped: false, fog: false });
  m.color.multiplyScalar(o.brightness ?? 1);
  const s = new THREE.Sprite(m);
  s.position.set(...p); s.scale.setScalar(r * 2);
  s.userData.noInk = true; s.renderOrder = 6;
  parent.add(s);
  return s;
};
