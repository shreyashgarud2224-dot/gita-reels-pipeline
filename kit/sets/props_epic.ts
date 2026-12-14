// KIT · SETS · EPIC PROPS. The payoff half of a Gita Reel often goes back to the field: a chariot, its horses, two
// armies drawn up with their banners. Built like the other prop kits — drawn into a Builder (one mesh per
// material), seeded and never Math.random. Stylised to sit with the kit's characters: round, chunky, inked.
//
//   const E = epicKit(B, mats);
//   const deck = E.chariot([0, 0, 0], { rot: 0 });      // returns where people stand on it
//   E.horse([3.3, 0, -0.38], { seed: 1 });
//   E.army({ x0: -120, x1: 120, z: -48, rows: 4, facing: 1, seed: 3 });
//
// Space: metres, y up, each prop's base on the ground at p. A chariot points along +x when rot = 0.
import * as THREE from "three";
import type { Builder } from "../builder";
import { rng, pick } from "./props";

type T3 = [number, number, number];

export interface EpicMats {
  /** carved and painted wood: the chariot's body */
  wood: THREE.Material;
  woodDark: THREE.Material;
  /** gold leaf and brass: trim, hubs, finials */
  gold: THREE.Material;
  /** steel and bronze: spear tips, helmets */
  metal: THREE.Material;
  /** the horses */
  horse: THREE.Material;
  /** manes, hooves, the dark parts of animals */
  hair: THREE.Material;
  /** elephants */
  hide: THREE.Material;
  /** cloth: tunics, caparisons, canopies, banners. Banners need DoubleSide (flagMats). */
  cloth: THREE.Material[];
  /** cloth that is seen from both sides: pennants */
  flag: THREE.Material[];
  /** skin of far-away soldiers (near ones are characters) */
  skin: THREE.Material;
}

export interface EpicKit {
  /** a two-wheeled war chariot with a canopy and a tall standard. Returns the deck: centre and height. */
  chariot: (p: T3, o?: { rot?: number; flag?: THREE.Material; canopy?: boolean; roof?: THREE.Material; dome?: THREE.Material }) => { deck: T3; yoke: T3 };
  /** a stylised horse, standing, facing +x (rot turns it) */
  horse: (p: T3, o?: { seed?: number; rot?: number; plume?: THREE.Material; head?: number }) => void;
  /** a stylised war elephant with a caparison and a howdah */
  elephant: (p: T3, o?: { seed?: number; rot?: number }) => void;
  /** one foot soldier, far away: tunic, helmet, spear, sometimes a shield. facing = +1 looks to +z, -1 to -z */
  soldier: (p: T3, o?: { seed?: number; facing?: number; tunic?: THREE.Material }) => void;
  /** a standard: a tall pole with a pennant */
  banner: (p: T3, h: number, o?: { seed?: number; mat?: THREE.Material; dir?: number }) => void;
  /** rows of soldiers between x0 and x1, the front row at z, rows going away from the enemy, with banners, elephants
   *  and chariots in the line. facing: +1 = the army faces +z (it stands at negative z). */
  army: (o: { x0: number; x1: number; z: number; rows: number; facing: number; seed: number; tunics?: THREE.Material[]; gap?: [number, number][] }) => void;
  /** a dropped spear, an arrow, a stone, a tuft: what lies on a field */
  litter: (n: number, seed: number, a: [number, number], b: [number, number], o?: { keepOut?: [number, number, number][] }) => void;
}

const LOW_BALL = new THREE.SphereGeometry(1, 8, 6);
const TINY_BALL = new THREE.SphereGeometry(1, 6, 4);

/** a flat triangle in the xy plane: a pennant flying to +x from a pole at x = 0 */
const pennantGeo = (L: number, H: number, ripple: number) => {
  const g = new THREE.BufferGeometry();
  // two segments, kinked a little in z so it reads as cloth in the wind
  const v = [
    0, H, 0, 0, 0, 0, L * 0.5, H * 0.75, ripple,
    0, 0, 0, L * 0.5, H * 0.25, ripple, L * 0.5, H * 0.75, ripple,
    L * 0.5, H * 0.75, ripple, L * 0.5, H * 0.25, ripple, L, H * 0.5, -ripple * 0.5,
  ];
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
};

export const epicKit = (B: Builder, M: EpicMats): EpicKit => {
  const ball = (r: number, m: THREE.Material, x: number, y: number, z: number, s: T3 = [1, 1, 1], geo = LOW_BALL) =>
    B.put(geo, m, [x, y, z], [0, 0, 0], [r * s[0], r * s[1], r * s[2]]);

  const K: EpicKit = {
    chariot: (p, o = {}) => {
      const r = o.rot ?? 0, R = 0.78, deckY = 1.0;
      B.at(p, [0, r, 0], 1, () => {
        // wheels: rim, hub, spokes
        for (const sz of [-1, 1]) {
          B.at([-0.15, R, sz * 0.92], [0, 0, 0], 1, () => {
            B.put(new THREE.TorusGeometry(R - 0.05, 0.06, 6, 28), M.woodDark);
            B.put(new THREE.TorusGeometry(R - 0.13, 0.025, 5, 28), M.gold);
            B.cyl(0.13, 0.26, M.gold, 0, 0, 0, [Math.PI / 2, 0, 0], 12);
            for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; B.box(0.035, R - 0.12, 0.035, M.woodDark, Math.cos(a) * (R - 0.12) / 2, Math.sin(a) * (R - 0.12) / 2, 0, 0, [0, 0, a - Math.PI / 2]); }
          });
        }
        B.cyl(0.05, 2.05, M.woodDark, -0.15, R, 0, [Math.PI / 2, 0, 0], 8);          // axle
        // the car: deck, front guard curving up, side panels, gold trim
        B.box(1.7, 0.12, 1.4, M.wood, 0, deckY, 0, 0.02);
        B.box(1.74, 0.05, 1.44, M.gold, 0, deckY + 0.07, 0, 0.01);
        B.box(0.14, 1.0, 1.4, M.wood, 0.82, deckY + 0.5, 0, 0.04);                   // front guard
        B.box(0.1, 0.12, 1.46, M.gold, 0.84, deckY + 1.02, 0, 0.03);
        for (const sz of [-1, 1]) {
          B.box(1.6, 0.6, 0.1, M.wood, 0.02, deckY + 0.3, sz * 0.68, 0.03);           // side panel
          B.box(1.64, 0.06, 0.13, M.gold, 0.02, deckY + 0.62, sz * 0.68, 0.02);       // rail
          B.box(0.9, 0.36, 0.105, pick(rng(7), M.cloth), 0.1, deckY + 0.3, sz * 0.69, 0.02); // painted panel
          for (let i = 0; i < 4; i++) B.ball(0.04, M.gold, -0.55 + i * 0.4, deckY + 0.3, sz * 0.745); // studs
        }
        // canopy on four posts, with a domed roof and a finial
        if (o.canopy ?? true) {
          const H = 2.45;   // tall enough for a crowned person standing on the deck
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.cyl(0.035, H - 0.1, M.gold, sx * 0.7, deckY + (H - 0.1) / 2, sz * 0.62, [0, 0, 0], 8);
          B.box(1.6, 0.1, 1.42, o.roof ?? pick(rng(9), M.cloth), 0, deckY + H, 0, 0.04);
          B.put(new THREE.SphereGeometry(0.85, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), o.dome ?? pick(rng(11), M.cloth), [0, deckY + H + 0.03, 0], [0, 0, 0], [1, 0.55, 0.85]);
          B.cyl(0.04, 0.35, M.gold, 0, deckY + H + 0.65, 0, [0, 0, 0], 8);
          B.ball(0.07, M.gold, 0, deckY + H + 0.85, 0);
          for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; B.ball(0.05, M.gold, Math.cos(a) * 0.8, deckY + H - 0.03, Math.sin(a) * 0.71); } // tassels
        }
        // the standard: a tall pole at the back corner with a big pennant
        B.cyl(0.045, 5.0, M.woodDark, -0.78, deckY + 2.5, -0.62, [0, 0, 0], 8);
        B.ball(0.08, M.gold, -0.78, deckY + 5.02, -0.62);
        B.put(pennantGeo(1.6, 0.9, 0.18), o.flag ?? M.flag[0], [-0.78, deckY + 3.95, -0.62]);
        // the shaft running forward to the yoke over the horses' withers
        B.at([0.85, deckY - 0.05, 0], [0, 0, 0.26], 1, () => B.cyl(0.06, 3.05, M.woodDark, 1.5, 0, 0, [0, 0, Math.PI / 2], 8));
        B.box(0.14, 0.12, 2.9, M.woodDark, 3.45, 1.76, 0, 0.03);                      // yoke
        for (const sz of [-1.15, -0.38, 0.38, 1.15]) B.ball(0.07, M.gold, 3.45, 1.84, sz);
      });
      const c = Math.cos(r), s = Math.sin(r);
      return { deck: [p[0], p[1] + deckY + 0.07, p[2]], yoke: [p[0] + 3.45 * c, p[1] + 1.76, p[2] - 3.45 * s] };
    },
    horse: (p, o = {}) => {
      const rr = rng(o.seed ?? 1), hd = o.head ?? (rr() - 0.5) * 0.3;
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        // legs: a thick upper part (forearm, gaskin) and a thinner cannon down to a dark hoof. Thin straight legs
        // read as stilts on a white body.
        const legs: [number, number][] = [[0.52, 0.19], [0.52, -0.19], [-0.55, 0.19], [-0.55, -0.19]];
        for (const [lx, lz] of legs) {
          const sw = (rr() - 0.5) * 0.1;
          B.cyl(0.13, 0.42, M.horse, lx, 0.92, lz, [0, 0, sw * 0.5], 8, 0.1);
          B.cyl(0.075, 0.62, M.horse, lx + sw * 0.4, 0.4, lz, [0, 0, sw], 8, 0.085);
          ball(0.085, M.horse, lx + sw * 0.6, 0.66, lz, [1, 1, 1]);                         // knee
          B.cyl(0.095, 0.11, M.hair, lx + sw * 0.9, 0.055, lz, [0, 0, 0], 8, 0.08);         // hoof
        }
        ball(0.5, M.horse, 0, 1.28, 0, [1.45, 0.86, 0.66]);                              // barrel
        ball(0.42, M.horse, 0.55, 1.33, 0, [1.0, 1.0, 0.86]);                             // chest
        ball(0.44, M.horse, -0.55, 1.34, 0, [1.0, 0.95, 0.86]);                           // haunch
        B.at([0.72, 1.52, 0], [0, 0, -0.78 + hd * 0.3], 1, () => {                         // neck, ~45° forward
          B.cyl(0.24, 0.72, M.horse, 0, 0.3, 0, [0, 0, 0], 10, 0.17);
          for (let i = 0; i < 6; i++) ball(0.085, M.hair, -0.17 + i * 0.01, 0.08 + i * 0.12, 0, [0.7, 1.2, 0.55]); // mane
          // the head hangs nose-down from the poll: its long axis points forward and ~50° below level
          B.at([0, 0.7, 0], [0, 0, -0.12 + hd], 1, () => {
            ball(0.2, M.horse, 0.2, 0, 0, [1.7, 0.95, 0.8]);
            ball(0.14, M.horse, 0.5, -0.02, 0, [1.05, 0.9, 0.9]);                             // muzzle
            for (const sz of [-1, 1]) {
              B.cyl(0.04, 0.16, M.horse, -0.03, 0.2, sz * 0.08, [sz * 0.2, 0, 0.35], 6, 0.01);  // ears, pricked up
              ball(0.032, M.hair, 0.16, 0.07, sz * 0.15, [1, 1, 1], TINY_BALL);                  // eyes
              ball(0.025, M.hair, 0.6, -0.04, sz * 0.08, [1, 1, 1], TINY_BALL);                  // nostrils
            }
            ball(0.08, o.plume ?? M.cloth[0], -0.05, 0.3, 0, [0.7, 1.6, 0.7]);              // the plume
            B.box(0.03, 0.22, 0.34, M.gold, 0.12, 0.0, 0, 0.01);                             // bridle
          });
        });
        B.cyl(0.07, 0.7, M.hair, -1.0, 1.05, 0, [0, 0, -0.3], 8, 0.1);                    // tail
        ball(0.13, M.hair, -1.1, 0.72, 0, [0.8, 1.4, 0.8]);
        B.box(0.06, 0.16, 0.62, pick(rr, M.cloth), 0.86, 1.36, 0, 0.03, [0, 0, -0.45]);    // breast band
        B.box(0.42, 0.06, 0.68, M.gold, 0.3, 1.71, 0, 0.02);                                // girth at the withers
      });
    },
    elephant: (p, o = {}) => {
      const rr = rng(o.seed ?? 2);
      B.at(p, [0, o.rot ?? 0, 0], 1, () => {
        for (const [lx, lz] of [[0.75, 0.45], [0.75, -0.45], [-0.75, 0.45], [-0.75, -0.45]] as [number, number][])
          B.cyl(0.26, 1.5, M.hide, lx, 0.75, lz, [0, 0, 0], 10, 0.24);
        ball(1, M.hide, 0, 2.05, 0, [1.35, 0.95, 0.85]);
        ball(0.7, M.hide, 1.25, 2.4, 0, [0.9, 1, 0.85]);                                     // head
        for (const sz of [-1, 1]) ball(0.55, M.hide, 1.05, 2.35, sz * 0.62, [0.45, 1, 0.2]); // ears
        B.at([1.75, 2.15, 0], [0, 0, -0.25], 1, () => { B.cyl(0.18, 1.3, M.hide, 0, -0.65, 0, [0, 0, 0], 8, 0.12); });
        for (const sz of [-1, 1]) B.cyl(0.05, 0.6, M.gold, 1.75, 1.85, sz * 0.25, [0, 0, -1.1], 6, 0.02); // tusks
        B.box(2.0, 1.0, 1.82, pick(rr, M.cloth), -0.05, 2.25, 0, 0.12);                     // caparison
        B.box(2.05, 0.12, 1.86, M.gold, -0.05, 1.78, 0, 0.04);
        B.box(1.1, 0.7, 1.1, pick(rr, M.cloth), -0.15, 3.25, 0, 0.06);                      // howdah
        B.box(1.2, 0.08, 1.2, M.gold, -0.15, 3.62, 0, 0.03);
        B.cyl(0.03, 2.2, M.woodDark, -0.55, 4.2, -0.4, [0, 0, 0], 6);
        B.put(pennantGeo(1.1, 0.6, 0.12), pick(rr, M.flag), [-0.55, 4.7, -0.4]);
      });
    },
    soldier: (p, o = {}) => {
      const rr = rng(o.seed ?? 3), f = o.facing ?? 1, t = o.tunic ?? pick(rr, M.cloth);
      const x = p[0], z = p[2], y = p[1];
      B.cyl(0.1, 0.78, M.woodDark, x, y + 0.39, z, [0, 0, 0], 6);                          // legs
      B.cyl(0.19, 0.72, t, x, y + 1.08, z, [0, 0, 0], 7, 0.26);                             // tunic, wider at the hem
      ball(0.14, M.skin, x, y + 1.6, z, [1, 1, 1], TINY_BALL);                               // head
      B.cyl(0.04, 0.16, M.metal, x, y + 1.72, z, [0, 0, 0], 6, 0.16);                        // helmet
      const sx = x + 0.26 * (rr() > 0.5 ? 1 : -1), lean = (rr() - 0.5) * 0.12;
      B.cyl(0.018, 2.6, M.woodDark, sx, y + 1.3, z, [lean, 0, 0], 4);                        // spear
      B.cyl(0.04, 0.2, M.metal, sx, y + 2.68, z + lean * 1.4, [lean, 0, 0], 4, 0.0);
      if (rr() < 0.5) B.cyl(0.28, 0.05, pick(rr, M.cloth), x - (sx - x) * 0.5, y + 1.1, z + f * 0.2, [Math.PI / 2, 0, 0], 10); // shield
    },
    banner: (p, h, o = {}) => {
      const rr = rng(o.seed ?? 4);
      B.cyl(0.035, h, M.woodDark, p[0], p[1] + h / 2, p[2], [0, 0, 0], 6);
      ball(0.06, M.gold, p[0], p[1] + h + 0.03, p[2], [1, 1, 1], TINY_BALL);
      const L = 0.9 + 0.7 * rr(), H = 0.5 + 0.35 * rr();
      B.put(pennantGeo(L, H, 0.1 + 0.15 * rr()), o.mat ?? pick(rr, M.flag), [p[0], p[1] + h - H - 0.05, p[2]], [0, o.dir ?? 0, 0]);
    },
    army: (o) => {
      const rr = rng(o.seed), sp = 1.35, rowGap = 1.5, tunics = o.tunics ?? M.cloth;
      const inGap = (x: number) => (o.gap ?? []).some(([a, b]) => x > a && x < b);
      for (let row = 0; row < o.rows; row++) {
        const z = o.z - o.facing * row * rowGap;
        for (let x = o.x0 + (row % 2) * sp * 0.5; x < o.x1; x += sp * (0.85 + 0.3 * rr())) {
          if (inGap(x)) continue;
          K.soldier([x, 0, z + (rr() - 0.5) * 0.4], { seed: Math.floor(rr() * 1e6), facing: o.facing, tunic: pick(rr, tunics) });
        }
      }
      // standards along the line, staggered in height, and some carried further back
      for (let x = o.x0 + 3; x < o.x1; x += 5 + 5 * rr()) {
        if (inGap(x)) continue;
        K.banner([x, 0, o.z - o.facing * (rowGap * (o.rows - 1) * rr())], 4.5 + 3 * rr(), { seed: Math.floor(rr() * 1e6), dir: o.facing > 0 ? 0 : Math.PI });
      }
      // elephants and chariots in front of the line, every so often
      for (let x = o.x0 + 12 * rr() + 6; x < o.x1 - 4; x += 18 + 14 * rr()) {
        if (inGap(x)) continue;
        const zz = o.z + o.facing * (3 + 2 * rr());
        if (rr() < 0.5) K.elephant([x, 0, zz], { seed: Math.floor(rr() * 1e6), rot: -o.facing * Math.PI / 2 });
        else K.chariot([x, 0, zz], { rot: -o.facing * Math.PI / 2, canopy: rr() < 0.4, flag: pick(rr, M.flag) });
      }
    },
    litter: (n, seed, a, b, o = {}) => {
      const rr = rng(seed);
      for (let i = 0; i < n; i++) {
        const x = a[0] + (b[0] - a[0]) * rr(), z = a[1] + (b[1] - a[1]) * rr();
        if ((o.keepOut ?? []).some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr)) continue;
        const kind = rr();
        if (kind < 0.45) ball(0.08 + 0.22 * rr(), M.woodDark, x, 0.02, z, [1.3, 0.55, 1]);                    // stone
        else if (kind < 0.8) {                                                                                 // a tuft of dry grass
          for (let k = 0; k < 4; k++) B.cyl(0.012, 0.25 + 0.15 * rr(), pick(rr, [M.cloth[M.cloth.length - 1], M.wood]), x + (rr() - 0.5) * 0.12, 0.13, z + (rr() - 0.5) * 0.12, [(rr() - 0.5) * 0.7, 0, (rr() - 0.5) * 0.7], 4, 0.003);
        } else {                                                                                               // a dropped spear or arrow
          const L = 0.7 + 1.6 * rr(), a2 = rr() * Math.PI;
          B.cyl(0.015, L, M.woodDark, x, 0.02, z, [Math.PI / 2, 0, a2], 4);
        }
      }
    },
  };
  return K;
};
