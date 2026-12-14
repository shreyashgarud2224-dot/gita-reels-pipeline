// IDEA 5 · CAST. Krishna and Arjuna are the approved designs in cast/gita.ts and are not redefined here.
// This file holds only the modern figure the hook belongs to: the viewer's stand-in, who is "too busy".
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const BASE = {
  stripeA: "#5566c8", stripeB: "#F6EFE6", bandana: "#5566c8", dots: "#F6EFE6",
  skin: "#F6D9BC", skinShade: [0.94, 0.925, 0.95] as [number, number, number],
};

/** BUSY: a young man at a desk he cannot get out from under. Deliberately ordinary — a check shirt open over a
 *  plain tee, no suit: this is a weekday, not a boardroom, and the viewer has to see themselves in him. */
export const BUSY: { style: Style3; face: Face } = {
  style: {
    ...BASE,
    width: 1.0,
    clothes: [
      { t: "plain", color: "#4E6B82" },                                     // the open shirt
      { t: "open", s0: 0.18, s1: 1.28, a0: 0.3, a1: 0.2, inner: "#D8CFC0" }, // the tee under it
    ],
    hat: null,
    hair: { color: "#1F1A17", theta: 1.08 },
  },
  /** head down over the paper: tired, pressed, not yet desperate */
  face: { eyes: "moon", lid: 0.5, mouth: "wavy", brows: { ang: -0.2, height: -0.02 }, eyesY: 0.02 },
};

/** the same man on the last line, when the question is put back to him: he looks up and has no answer ready */
export const BUSY_LOOKS_UP: Face = {
  eyes: "O", lid: 0.08, mouth: "line", brows: { ang: 0.16, height: 0.09 }, eyesY: 0.03,
};
