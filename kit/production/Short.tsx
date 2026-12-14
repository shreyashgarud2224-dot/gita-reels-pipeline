// KIT · PRODUCTION · SHORT. The piece the kit was missing: one component that plays a whole multi-shot short.
// It owns the frame order that `examples/pirate_ship/PirateShip.tsx` spells out by hand for a single shot:
//   1. the set moves for this frame        2. the shot's camera is placed (in the set's own space)
//   3. the set's light and materials update with that camera
//   4. every actor that is in this shot is rebuilt from its pose, and the site light tints it
//   5. captions and the dip overlay go on top, in HTML.
//
//   <Short spec={SPEC} />
//
// A short's own folder supplies the spec: the sets, the cast and the shot list. The kit supplies the plumbing.

import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env, type Style3 } from "../character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../character/debug";
import type { Pose3 } from "../character/skeleton";
import { Captions, type CaptionStyle } from "./Captions";
import type { Line } from "./words";
import { sequence, type FrameState, type Sequence } from "./sequence";
import { FxCover, fxPicture } from "./Transitions";
import type { ShotDef } from "./shots";

/** what a set hands to the characters every frame (the pirate example's `e.character`) */
export interface SiteEnv {
  character: {
    key: { dir: [number, number, number]; color: string; strength: number };
    shadow: string;
    shadowStrength: number;
    shadowLength: number;
    color: string;
    ambient: string;
    /** optional: its own light for the face plate (see SiteLight.plate in kit/character/paint) */
    plate?: { color?: string; ambient?: string };
  };
}

/** one buildable place. A short's `world.ts` returns one of these per set it uses. */
export interface SetHandle<E extends SiteEnv = SiteEnv> {
  /** everything in the set; the Short adds and removes it from the scene */
  root: THREE.Object3D;
  /** the group the characters hang from, already scaled so 1 unit = 1 D */
  chars: THREE.Object3D;
  /** textures and skies; awaited once inside delayRender */
  load: () => Promise<void>;
  /** called before the camera is placed, for anything that moves the set itself (a boat, a cart) */
  move?: (F: number, st: FrameState) => void;
  /** the space the shot's camera numbers are expressed in (a moving deck); the set root when missing */
  camSpace?: () => THREE.Object3D | null;
  /** light, sea, lamps, ink colour for this frame; returns what the characters read */
  update: (F: number, cam: THREE.PerspectiveCamera, st: FrameState) => E;
  /** tint a group of characters with the site light */
  siteLight: (group: THREE.Object3D, e: E) => void;
  dispose?: () => void;
}

export interface Actor {
  id: string;
  style: Style3;
  /** the pose at this frame, or null when the actor is not in this shot */
  pose: (F: number, st: FrameState) => Pose3 | null;
  /** when given, the actor is only built in these shots */
  shots?: string[];
}

export interface ShortSpec {
  width: number;
  height: number;
  fps: number;
  shots: ShotDef[];
  /** one mount function per set id used by the shot list */
  sets: Record<string, (scene: THREE.Scene, gl: THREE.WebGLRenderer) => SetHandle>;
  cast: Actor[];
  lines: Line[];
  captionStyle?: CaptionStyle;
  /** how far the shadow box reaches, per set (metres) */
  shadowFar?: number;
  shadowCeiling?: number;
  background?: string;
  vignette?: boolean;
  /** graphics drawn ON the picture, in screen space (1080 x 1920 px): labels, stickers, a diagram. They move, blur
   *  and get covered with the picture by a whip, zoom, wipe or iris; the captions stay on top of everything. */
  overlay?: (F: number, st: FrameState) => React.ReactNode;
}

const Inner: React.FC<{ spec: ShortSpec; seq: Sequence; skeleton: boolean }> = ({ spec, seq, skeleton }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  // every set the short uses is mounted once; only the active one is in the scene
  const sets = useMemo(() => {
    const m = new Map<string, SetHandle>();
    for (const id of seq.sets) {
      const mk = spec.sets[id];
      if (!mk) throw new Error(`Short: no set mounted for "${id}" (shots use: ${seq.sets.join(", ")})`);
      const h = mk(scene, gl);
      h.root.visible = false;
      m.set(id, h);
    }
    return m;
  }, [spec, seq, scene, gl]);

  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => {
    (async () => {
      try {
        await Promise.all([...sets.values()].map((s) => s.load()));
      } catch (e) {
        console.error(e);
      }
      advance(performance.now());
      requestAnimationFrame(() => {
        advance(performance.now());
        continueRender(handle);
      });
    })();
  }, [sets, handle, advance]);

  const st = seq.at(F);
  const set = sets.get(st.shot.set)!;
  sets.forEach((s, id) => {
    s.root.visible = id === st.shot.set;
  });

  // 1) the set moves first (the camera may be mounted on something that floats)
  set.move?.(F, st);

  // 2) the shot camera, in the set's own space
  const space = set.camSpace?.() ?? null;
  const M = space ? space.matrixWorld : null;
  const cp = new THREE.Vector3(...st.cam.pos);
  const tp = new THREE.Vector3(...st.cam.target);
  if (M) {
    cp.applyMatrix4(M);
    tp.applyMatrix4(M);
  }
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(st.cam.roll));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = st.cam.fov;
  cam.near = 0.05;
  cam.far = 2500;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  // 3) light, materials and anything camera-dependent
  const e = set.update(F, cam, st);

  // 4) the cast, in the characters' group space (D)
  const camD = set.chars.worldToLocal(cam.position.clone());
  const qInv = set.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = {
    cam: [camD.x, camD.y, camD.z],
    light: [keyD.x, keyD.y, keyD.z],
    shadow: e.character.shadow,
    shadowStrength: e.character.shadowStrength,
    shadowLength: e.character.shadowLength,
  };
  useLayoutEffect(() => {
    const built: THREE.Object3D[] = [];
    for (const a of spec.cast) {
      if (a.shots && !a.shots.includes(st.shot.id)) continue;
      const p = a.pose(F, st);
      if (!p) continue;
      const g = buildCharacter(p, a.style, env);
      if (skeleton) addSkeletonOverlay(g);
      set.chars.add(g);
      built.push(g);
    }
    if (built.length) set.siteLight(set.chars, e);
    invalidate();
    return () => built.forEach((g) => { set.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};

export interface ShortProps {
  spec: ShortSpec;
  skeleton?: boolean;
  /** false = no captions, for checkers/flaw_scan.py */
  captions?: boolean;
}

export const Short: React.FC<ShortProps> = ({ spec, skeleton, captions = true }) => {
  const seq = useMemo(() => sequence(spec.shots), [spec.shots]);
  const F = useCurrentFrame();
  const st = seq.at(F);
  return (
    <AbsoluteFill style={{ backgroundColor: spec.background ?? "#cfe3f2", overflow: "hidden" }}>
      {/* the picture: the set, the vignette and anything drawn on it, moved together by a whip or a zoom */}
      <AbsoluteFill style={{ ...fxPicture(st.fx, spec.width), transformOrigin: "50% 46%" }}>
        <ThreeCanvas
          width={spec.width}
          height={spec.height}
          shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
          camera={{ fov: 50, near: 0.05, far: 2500 }}
        >
          <Inner spec={spec} seq={seq} skeleton={skeleton ?? skeletonDebugDefault()} />
        </ThreeCanvas>
        {(spec.vignette ?? true) && (
          <AbsoluteFill
            style={{
              background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,10,0.28) 100%)",
              pointerEvents: "none",
            }}
          />
        )}
        {spec.overlay && <AbsoluteFill style={{ pointerEvents: "none" }}>{spec.overlay(F, st)}</AbsoluteFill>}
      </AbsoluteFill>
      <FxCover fx={st.fx} width={spec.width} height={spec.height} />
      {captions && <Captions lines={spec.lines} style={spec.captionStyle} />}
      {/* a dip still covers the captions too, as it always has */}
      {st.dip > 0.001 && (
        <AbsoluteFill style={{ backgroundColor: st.dipColor, opacity: st.dip, pointerEvents: "none" }} />
      )}
    </AbsoluteFill>
  );
};
