// KIT · PRODUCTION · TRANSITIONS drawn over the picture: whip, zoom, wipe and iris (sequence.ts says WHEN; this says
// how they look). One canvas renders one shot at a time, so none of these can show two shots at once the way an
// editor's cross-dissolve can: each one hides or dresses the hard cut underneath instead.
//
//   whip  the picture flies sideways, smeared, and the new one lands from the other side   (a cut in disguise)
//   zoom  the picture rushes towards you and blurs; the new one settles back from a push    (a cut in disguise)
//   wipe  a band of colour sweeps across and off; the cut happens under it                  (a cover, like a dip)
//   iris  a circle closes to a point and opens out of one on the new shot                   (a cover, like a dip)
//
// `fxPicture()` is the transform for the picture itself (the 3D canvas and anything drawn ON the set); `<FxCover>`
// is the layer above it. Captions stay outside both, so the words never blur or fly off.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { FxState } from "./shots";

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** 0 far from the cut, 1 on it */
const nearCut = (p: number) => 1 - clamp01(Math.abs(p));
const easeIn = (x: number) => x * x * x;

/** CSS for the picture: a whip moves and smears it, a zoom scales and blurs it. Scale never drops below 1, so the
 *  edge of the canvas is never seen. */
export const fxPicture = (fx: FxState | null, width: number): React.CSSProperties => {
  if (!fx) return {};
  const k = nearCut(fx.p);
  if (fx.tr.t === "whip") {
    const dir = fx.tr.dir ?? 1, side = fx.p < 0 ? -1 : 1;
    // leaving: it moves away from where it was; arriving: it comes in from the other side and slows to a stop
    const x = side * dir * easeIn(k) * width * 0.16;
    return { transform: `translateX(${x.toFixed(1)}px) scale(${(1 + 0.34 * k).toFixed(4)})`, filter: `blur(${(26 * easeIn(k)).toFixed(2)}px)` };
  }
  if (fx.tr.t === "zoom") {
    const s = fx.p < 0 ? 1 + 0.75 * easeIn(k) : 1 + 0.4 * easeIn(k);
    return { transform: `scale(${s.toFixed(4)})`, filter: `blur(${(16 * easeIn(k)).toFixed(2)}px)` };
  }
  return {};
};

/** the layer above the picture: the streaks of a whip, the flash of a zoom, the band of a wipe, the shutter of an iris */
export const FxCover: React.FC<{ fx: FxState | null; width: number; height: number }> = ({ fx, width, height }) => {
  if (!fx) return null;
  const k = nearCut(fx.p), tr = fx.tr;
  if (tr.t === "whip") {
    const a = 0.55 * easeIn(k);
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none", opacity: a,
          background: "repeating-linear-gradient(180deg, rgba(255,250,240,0.0) 0px, rgba(255,250,240,0.55) 3px, rgba(255,250,240,0.0) 11px, rgba(255,250,240,0.0) 29px)",
        }}
      />
    );
  }
  if (tr.t === "zoom") {
    return <AbsoluteFill style={{ pointerEvents: "none", backgroundColor: "#fffaf0", opacity: 0.6 * k ** 4 }} />;
  }
  if (tr.t === "wipe") {
    const dir = tr.dir ?? "up", color = tr.color ?? "#1d1712";
    // coverage of the band: it comes in from one edge over the first half and goes out of the opposite edge
    const t = fx.p < 0 ? 1 + fx.p : fx.p;          // 0 → 1 inside each half
    const e = t * t * (3 - 2 * t);
    const off = fx.p < 0 ? 1 - e : -e;              // 1 = just off the entry edge, 0 = covering, -1 = off the far edge
    const tf =
      dir === "up" ? `translateY(${off * 100}%)` : dir === "down" ? `translateY(${-off * 100}%)`
        : dir === "left" ? `translateX(${off * 100}%)` : `translateX(${-off * 100}%)`;
    const edge = dir === "up" ? "to top" : dir === "down" ? "to bottom" : dir === "left" ? "to left" : "to right";
    return (
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: tf, background: `linear-gradient(${edge}, ${color} 0%, ${color} 88%, rgba(255,214,120,0.9) 94%, ${color} 100%)` }} />
      </AbsoluteFill>
    );
  }
  if (tr.t === "iris") {
    const [cx, cy] = tr.at ?? [0.5, 0.42], color = tr.color ?? "#120c08";
    const far = Math.hypot(Math.max(cx, 1 - cx) * width, Math.max(cy, 1 - cy) * height) * 1.02;
    const t = clamp01(Math.abs(fx.p)), r = far * t * t * (3 - 2 * t);
    if (r >= far - 0.5) return null;
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(circle at ${(cx * 100).toFixed(2)}% ${(cy * 100).toFixed(2)}%, rgba(0,0,0,0) ${r.toFixed(1)}px, ${color} ${(r + 1.5).toFixed(1)}px)`,
        }}
      />
    );
  }
  return null;
};
