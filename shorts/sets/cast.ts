// SETS · CAST: stand-ins for looking at the sets with a person in them. Placeholder designs, invented and generic.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const BASE = {
  stripeA: "#5566c8", stripeB: "#F6EFE6", bandana: "#5566c8", dots: "#F6EFE6",
  skin: "#FFFBF4", skinShade: [0.94, 0.925, 0.95] as [number, number, number],
};

/** THE WORKER: grey jacket open over a pale-blue shirt, a dark-red tie. Modern, ordinary, overloaded. */
export const WORKER: { style: Style3; face: Face } = {
  style: {
    ...BASE,
    width: 1.02,
    clothes: [
      { t: "plain", color: "#7D8696" },                                    // the jacket
      { t: "open", s0: 0.2, s1: 1.26, a0: 0.3, a1: 0.22, inner: "#8FB0D6" }, // open over the shirt
      { t: "panel", s0: 0.52, s1: 1.22, a: 0.06, color: "#8E3A3A" },       // the tie
    ],
    hat: null,
    hair: { color: "#2A211E", theta: 1.0 },
  },
  // tired, not yet desperate
  face: { eyes: "moon", lid: 0.55, mouth: "wavy", brows: { ang: -0.22, height: -0.02 }, eyesY: 0.02 },
};

/** A STAND-IN for scale on the battlefield: a plain ochre tunic and a sash. Not anyone in particular — who appears
 *  in the field scenes, and how, is a design decision still to be made. */
export const STANDIN: { style: Style3; face: Face } = {
  style: {
    ...BASE,
    width: 1.04,
    clothes: [{ t: "plain", color: "#C28A45" }, { t: "band", s0: 0.26, s1: 0.42, color: "#E8DCC4" }],
    hat: null,
    hair: { color: "#2A211E", theta: 1.0 },
  },
  face: { eyes: "O", mouth: "line", brows: { ang: 0.05, height: 0.02 }, eyesY: 0.02 },
};

/** A PARENT for the home set: a mother in a rose saree with a gold border, the pallu over her shoulder, hair in a
 *  bun, a bindi. Mid-sentence and insistent. Placeholder design for looking at the set, like the others here. */
export const PARENT: { style: Style3; face: Face } = {
  style: {
    ...BASE,
    width: 1.06,
    clothes: [
      { t: "plain", color: "#B5405E" },
      { t: "band", s0: 0.0, s1: 0.14, color: "#D5A43F" },                                  // the border at the hem
      { t: "tail", ang: 0.55, s0: 0.45, s1: 1.32, width: 0.34, color: "#93344E" },          // the pallu
      { t: "band", s0: 1.18, s1: 1.32, color: "#D5A43F" },
    ],
    hat: null,
    hair: { color: "#231B1C", theta: 1.05, bun: 0.2 },
  },
  face: { eyes: "O", mouth: "o", mouthScale: 0.9, mouthOpen: 0.7, brows: { ang: -0.16, height: 0.0 }, eyesY: 0.02, bindi: "#C2293A" },
};

/** THE YOUNG ONE for the home set: mustard tee under an open blue overshirt, scruffy hair. Fed up, slumped. */
export const YOUNG: { style: Style3; face: Face } = {
  style: {
    ...BASE,
    width: 1.0,
    clothes: [
      { t: "plain", color: "#4E6FA8" },
      { t: "open", s0: 0.0, s1: 1.26, a0: 0.42, a1: 0.3, inner: "#D9A13C" },
    ],
    hat: null,
    hair: { color: "#2A211E", theta: 0.95, spikes: 7, amp: 0.1 },
  },
  face: { eyes: "moon", lid: 0.62, mouth: "wavy", mouthScale: 0.7, brows: { ang: 0.18, height: 0.02 }, eyesY: 0.04 },
};
