// CAST · the recurring figures of the Gita reels, drawn in the same style as everyone else: a round face plate, stick
// limbs, a bean of a body with the clothes painted on. DRAFT designs for Shreyash's review (2026-12-14) — nothing
// here is approved yet. Traditional markers kept so each is recognisable at a glance:
//   KRISHNA  blue complexion, yellow silk (pitambara), peacock feather in a tall crown, garland, gold earring;
//            on the chariot he is the driver, so he holds the reins.
//   ARJUNA   the warrior: crown with points, red tunic under a gold breastplate, the bow (Gandiva) in his left hand,
//            a quiver on his back.
import type { Style3 } from "../kit/character/build";
import type { Face } from "../kit/character/skeleton";

const BASE = {
  stripeA: "#5566c8", stripeB: "#F6EFE6", bandana: "#5566c8", dots: "#F6EFE6",
  skin: "#FFFBF4", skinShade: [0.94, 0.925, 0.95] as [number, number, number],
};

export interface Figure { style: Style3; face: Face }

/** Blue face plate: the reels keep every face light (references/STYLE_SHEET.md), so this is a LIGHT blue that still
 *  reads as blue against the sky and keeps the features dark and clear. KRISHNA_WHITE is the same design with the
 *  usual white plate, for comparison. */
export const KRISHNA: Figure = {
  style: {
    ...BASE,
    skin: "#9CC2EC",
    skinShade: [0.93, 0.94, 0.98],
    width: 1.0,
    clothes: [
      { t: "plain", color: "#D9B455" },                                          // yellow silk
      { t: "band", s0: 0.22, s1: 0.36, color: "#B8553F" },                       // sash at the waist
      { t: "buttons", ang: -0.34, s0: 0.42, s1: 1.18, n: 8, r: 0.05, color: "#F3E9D6" },   // the garland, two strands
      { t: "buttons", ang: 0.34, s0: 0.42, s1: 1.18, n: 8, r: 0.05, color: "#C4544A" },
    ],
    hat: { t: "crown", color: "#D2AC50", trim: "#EAD292", jewel: "#B8393A", height: 0.6, feather: { color: "#3F8C70", eye: "#2D4C9E", side: 1 } },
    hair: { color: "#1E1A26", theta: 1.0 },
    earring: { side: 1, color: "#D9B24E" },
  },
  // calm, a small smile
  face: { eyes: "moon", lid: 0.3, mouth: "smile", brows: { ang: 0.05, height: 0.03 }, eyesY: 0.02 },
};

export const KRISHNA_WHITE: Figure = { ...KRISHNA, style: { ...KRISHNA.style, skin: BASE.skin, skinShade: BASE.skinShade } };

export const ARJUNA: Figure = {
  style: {
    ...BASE,
    width: 1.06,
    clothes: [
      { t: "plain", color: "#A9584A" },                                          // red tunic
      { t: "panel", s0: 0.55, s1: 1.2, a: 0.5, color: "#C9A54E" },              // gold breastplate
      { t: "band", s0: 0.24, s1: 0.4, color: "#C9A54E" },                       // belt
      { t: "buttons", ang: 0, s0: 0.72, s1: 1.04, n: 3, r: 0.055, color: "#B8393A" },   // studs down the breastplate
    ],
    hat: { t: "crown", color: "#C9A54E", trim: "#EAD292", jewel: "#3E6FA8", height: 0.48, spikes: 7 },
    hair: { color: "#2A211E", theta: 1.0 },
    bow: { color: "#6E4A30", trim: "#C9A54E", hand: "L", length: 3.0, bend: 0.32 },
    quiver: { color: "#7A4E32", trim: "#C9A54E", fletch: "#E9E1D3" },
  },
  // troubled: brows up in the middle, mouth flat
  face: { eyes: "O", mouth: "line", brows: { ang: 0.22, height: 0.04 }, eyesY: 0.02 },
};
