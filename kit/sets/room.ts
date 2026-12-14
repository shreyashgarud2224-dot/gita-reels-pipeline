// KIT · SETS · ROOM. The interior the kit did not have: a room you can stand characters in, with real walls, a
// window that throws a pool of light on the floor, a door, skirting and a ceiling. Everything is built from the
// kit's Builder (one mesh per material) and inked like the rest of the world.
//
//   const R = buildRoom({ w: 5.2, d: 4.4, h: 2.9, wall: "#e8dcc2", floor: "#b98b52",
//                         windows: [{ wall: "back", at: -0.6, w: 1.5, h: 1.4, sill: 0.95 }],
//                         doors:   [{ wall: "right", at: 0.8, w: 0.95, h: 2.05 }] });
//   scene.add(R.g);   inkOutline(R.g, { width: 0.016, min: 2.6, max: 6 });
//
// Space: x to the right, z towards the camera, y up from the floor. The room is centred on x and z, so the middle
// of the floor is the origin and a character placed at [0, 0] stands in the middle of the room.
//
// The fourth wall (`front`, nearest the camera) is left out by default: you film into the room, as every interior
// scene does. Set `front: true` for a shot that looks back towards it.

import * as THREE from "three";
import { Builder } from "../builder";
import { worldMat } from "../light";

export type WallId = "back" | "front" | "left" | "right";

export interface Opening {
  wall: WallId;
  /** centre of the opening along that wall (m, 0 = middle of the wall) */
  at: number;
  w: number;
  h: number;
  /** height of the bottom edge above the floor (0 for a door) */
  sill?: number;
}

export interface RoomOpts {
  w: number;
  d: number;
  h: number;
  wall: string;
  /** the lower band many rooms have (wainscot, tiles); omit for a plain wall */
  dado?: { color: string; height: number };
  floor: string;
  ceiling?: string;
  skirting?: string;
  frame?: string;
  windows?: Opening[];
  doors?: Opening[];
  /** build the wall nearest the camera too */
  front?: boolean;
  /** thickness of the walls (m) */
  t?: number;
}

export interface Room {
  g: THREE.Group;
  opts: Required<Pick<RoomOpts, "w" | "d" | "h" | "t">>;
  /** world-space centre of each window opening, for placing a light and a pool on the floor */
  windows: { pos: [number, number, number]; normal: [number, number, number]; w: number; h: number }[];
  mats: { wall: THREE.Material; floor: THREE.Material; ceiling: THREE.Material; trim: THREE.Material; dado: THREE.Material | null };
}

/** where a wall is: its outward normal and the axis it runs along */
const WALLS: Record<WallId, { n: [number, number, number]; along: "x" | "z"; sign: number }> = {
  back: { n: [0, 0, -1], along: "x", sign: -1 },
  front: { n: [0, 0, 1], along: "x", sign: 1 },
  left: { n: [-1, 0, 0], along: "z", sign: -1 },
  right: { n: [1, 0, 0], along: "z", sign: 1 },
};

/**
 * A wall with rectangular holes in it, built as bands: the strip under every opening, the strip over it, and the
 * piers between them. Simple, and it merges into one mesh.
 */
const wallWithHoles = (
  B: Builder,
  length: number,
  h: number,
  t: number,
  m: THREE.Material,
  holes: { at: number; w: number; h: number; sill: number }[],
) => {
  const sorted = [...holes].sort((a, b) => a.at - b.at);
  let x = -length / 2;
  for (const o of sorted) {
    const l = o.at - o.w / 2, r = o.at + o.w / 2;
    if (l > x) B.box(l - x, h, t, m, (x + l) / 2, h / 2, 0, 0); // pier before the hole
    if (o.sill > 0.001) B.box(o.w, o.sill, t, m, o.at, o.sill / 2, 0, 0); // under
    const top = o.sill + o.h;
    if (top < h) B.box(o.w, h - top, t, m, o.at, (h + top) / 2, 0, 0); // over
    x = Math.max(x, r);
  }
  if (x < length / 2) B.box(length / 2 - x, h, t, m, (x + length / 2) / 2, h / 2, 0, 0);
};

export const buildRoom = (o: RoomOpts): Room => {
  const t = o.t ?? 0.12;
  const g = new THREE.Group();
  const B = new Builder();
  const mWall = worldMat(o.wall, { shine: 0.05 });
  const mFloor = worldMat(o.floor, { shine: 0.12 });
  const mCeil = worldMat(o.ceiling ?? "#f4efe4", { shine: 0 });
  const mTrim = worldMat(o.frame ?? o.skirting ?? "#f2ece0", { shine: 0.25 });
  const mDado = o.dado ? worldMat(o.dado.color, { shine: 0.2 }) : null;

  // floor and ceiling
  B.box(o.w, t, o.d, mFloor, 0, -t / 2, 0, 0);
  B.box(o.w, t, o.d, mCeil, 0, o.h + t / 2, 0, 0);

  const holesOn = (id: WallId) =>
    [...(o.windows ?? []), ...(o.doors ?? [])]
      .filter((x) => x.wall === id)
      .map((x) => ({ at: x.at, w: x.w, h: x.h, sill: x.sill ?? 0 }));

  const build = (id: WallId) => {
    const W = WALLS[id];
    const length = W.along === "x" ? o.w : o.d;
    const off = (W.along === "x" ? o.d : o.w) / 2 + t / 2;
    const rot: [number, number, number] = W.along === "x" ? [0, 0, 0] : [0, Math.PI / 2, 0];
    const p: [number, number, number] = W.along === "x" ? [0, 0, W.sign * off] : [W.sign * off, 0, 0];
    B.at(p, rot, 1, () => {
      wallWithHoles(B, length, o.h, t, mWall, holesOn(id));
      if (mDado && o.dado) {
        // the dado sits just proud of the wall, broken by the same openings
        const band = holesOn(id).filter((x) => x.sill < o.dado!.height);
        let x = -length / 2;
        for (const b of [...band].sort((a, c) => a.at - c.at)) {
          const l = b.at - b.w / 2;
          if (l > x) B.box(l - x, o.dado.height, 0.02, mDado, (x + l) / 2, o.dado.height / 2, t / 2 + 0.01, 0);
          x = Math.max(x, b.at + b.w / 2);
        }
        if (x < length / 2) B.box(length / 2 - x, o.dado.height, 0.02, mDado, (x + length / 2) / 2, o.dado.height / 2, t / 2 + 0.01, 0);
      }
      // skirting board along the foot of the wall
      if (o.skirting !== undefined || true) {
        const sk = worldMat(o.skirting ?? o.frame ?? "#f2ece0", { shine: 0.3 });
        let x = -length / 2;
        for (const b of holesOn(id).filter((q) => q.sill < 0.12).sort((a, c) => a.at - c.at)) {
          const l = b.at - b.w / 2;
          if (l > x) B.box(l - x, 0.11, 0.035, sk, (x + l) / 2, 0.055, t / 2 + 0.018, 0.008);
          x = Math.max(x, b.at + b.w / 2);
        }
        if (x < length / 2) B.box(length / 2 - x, 0.11, 0.035, sk, (x + length / 2) / 2, 0.055, t / 2 + 0.018, 0.008);
      }
      // frames and sills around every opening
      for (const q of holesOn(id)) {
        const z = t / 2 + 0.012;
        B.box(q.w + 0.14, 0.07, 0.05, mTrim, q.at, q.sill + q.h + 0.03, z, 0.012); // lintel
        B.box(0.07, q.h + 0.06, 0.05, mTrim, q.at - q.w / 2 - 0.035, q.sill + q.h / 2, z, 0.012);
        B.box(0.07, q.h + 0.06, 0.05, mTrim, q.at + q.w / 2 + 0.035, q.sill + q.h / 2, z, 0.012);
        if (q.sill > 0.05) B.box(q.w + 0.22, 0.05, 0.16, mTrim, q.at, q.sill - 0.02, z + 0.03, 0.014); // sill
      }
    });
  };
  (["back", "left", "right"] as WallId[]).forEach(build);
  if (o.front) build("front");

  g.add(B.done());

  const windows = (o.windows ?? []).map((q) => {
    const W = WALLS[q.wall];
    const off = (W.along === "x" ? o.d : o.w) / 2;
    const pos: [number, number, number] =
      W.along === "x" ? [q.at, (q.sill ?? 0) + q.h / 2, W.sign * off] : [W.sign * off, (q.sill ?? 0) + q.h / 2, q.at];
    return { pos, normal: W.n, w: q.w, h: q.h };
  });

  return { g, opts: { w: o.w, d: o.d, h: o.h, t }, windows, mats: { wall: mWall, floor: mFloor, ceiling: mCeil, trim: mTrim, dado: mDado } };
};

/**
 * The light a window throws: a warm directional key aimed in through the opening, plus a soft bright quad on the
 * floor where the sun lands. Interiors read as interiors because of this pool, not because of the walls.
 */
export const windowLight = (
  parent: THREE.Object3D,
  win: { pos: [number, number, number]; normal: [number, number, number]; w: number; h: number },
  o: { color?: string; strength?: number; elevation?: number; skew?: number; pool?: number } = {},
) => {
  const dir = new THREE.Vector3(...win.normal).multiplyScalar(-1); // into the room
  const el = o.elevation ?? 34;
  const side = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
  const sun = dir
    .clone()
    .applyAxisAngle(side, THREE.MathUtils.degToRad(-el))
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(o.skew ?? 14))
    .normalize();

  // the pool on the floor: the opening pushed along the sun to y = 0
  const c = new THREE.Vector3(...win.pos);
  const drop = c.y / Math.max(0.15, -sun.y);
  const land = c.clone().addScaledVector(sun, drop);
  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(win.w * 1.15, (win.h * 1.15) / Math.max(0.25, -sun.y)),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(o.color ?? "#ffe6bd"),
      transparent: true,
      opacity: o.pool ?? 0.3,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  quad.rotation.x = -Math.PI / 2;
  quad.rotation.z = Math.atan2(sun.x, sun.z);
  quad.position.set(land.x, 0.012, land.z);
  quad.renderOrder = 1;
  quad.userData.noInk = true;
  parent.add(quad);

  return { sun: [-sun.x, -sun.y, -sun.z] as [number, number, number], pool: quad, land: [land.x, 0, land.z] as [number, number, number] };
};

/**
 * A bright unlit plate filling a window opening. Measured on the reference Reels, a frame reaches a 98th
 * percentile luminance of about 0.80 — it always has something genuinely bright in it (sky, fire, a lamp).
 * An interior lit only by bounce tops out around 0.65 and reads as flat however correct the rest is.
 * The plate is not inked and is unlit, so it keeps its brightness whatever the scene light does.
 */
export const skyPlate = (
  parent: THREE.Object3D,
  win: { pos: [number, number, number]; normal: [number, number, number]; w: number; h: number },
  o: {
    top?: string; bottom?: string; brightness?: number; inset?: number;
    /** a city outside: two bands of towers, the far one paler, a few windows lit. Seeded, so it never changes. */
    skyline?: { seed: number; far?: string; near?: string; lit?: string; height?: number };
  } = {},
) => {
  const c = document.createElement("canvas");
  const sk = o.skyline;
  const CW = sk ? 256 : 8, CH = sk ? Math.max(64, Math.round((256 * win.h) / win.w)) : 128;
  c.width = CW;
  c.height = CH;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, CH);
  grad.addColorStop(0, o.top ?? "#7FB6F0");
  grad.addColorStop(0.62, o.bottom ?? "#DCEBFA");
  grad.addColorStop(1, "#F2F0E2");
  g.fillStyle = grad;
  g.fillRect(0, 0, CW, CH);
  if (sk) {
    // deterministic, like everything else in a set
    let s0 = (sk.seed | 0) * 1664525 + 1013904223;
    const r = () => { s0 = (s0 * 1664525 + 1013904223) | 0; return ((s0 >>> 8) & 0xffffff) / 0x1000000; };
    const top = sk.height ?? 0.55;
    const band = (color: string, hMin: number, hMax: number, lit: number) => {
      let x = -10;
      while (x < CW) {
        const w = 18 + 34 * r(), h = CH * (hMin + (hMax - hMin) * r());
        g.fillStyle = color;
        g.fillRect(x, CH - h, w, h);
        if (r() < 0.3) g.fillRect(x + w * 0.4, CH - h - 8, 3, 8);          // an aerial
        g.fillStyle = sk.lit ?? "#F4F1E6";
        for (let yy = CH - h + 6; yy < CH - 4; yy += 7)
          for (let xx = x + 4; xx < x + w - 4; xx += 6) if (r() < lit) g.fillRect(xx, yy, 3, 4);
        x += w + 2 + 6 * r();
      }
    };
    band(sk.far ?? "#A9BCCD", top * 0.55, top, 0.12);
    band(sk.near ?? "#7F93A8", top * 0.25, top * 0.7, 0.22);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false });
  const k = o.brightness ?? 1;
  m.color.setScalar(k);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(win.w - (o.inset ?? 0.06), win.h - (o.inset ?? 0.06)), m);
  const n = new THREE.Vector3(...win.normal);
  plate.position.set(...win.pos);
  plate.position.addScaledVector(n, -0.03);           // just inside the opening
  plate.lookAt(plate.position.clone().addScaledVector(n, -1));
  plate.userData.noInk = true;
  plate.renderOrder = -1;
  parent.add(plate);
  return plate;
};
