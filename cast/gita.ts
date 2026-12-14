// CAST · the recurring figures of the Gita reels, drawn in the same style as everyone else: a round face plate, stick
// limbs, a bean of a body with the clothes painted on. APPROVED by Shreyash on 2026-12-14 (the second round:
// bluish-black Krishna and both expression sets). Traditional markers kept so each is recognisable at a glance:
//   KRISHNA  bluish-black complexion, yellow silk (pitambara), peacock feather in a tall crown, garland, gold earring;
//            on the chariot he is the driver, so he holds the reins.
//   ARJUNA   the warrior: crown with points, red tunic under a gold breastplate, the bow (Gandiva) in his left hand,
//            a quiver on his back.
import type { Style3 } from "../kit/character/build";
import type { FaceInk } from "../kit/character/paint";
import type { Face } from "../kit/character/skeleton";

const BASE = {
  stripeA: "#5566c8", stripeB: "#F6EFE6", bandana: "#5566c8", dots: "#F6EFE6",
  skin: "#FFFBF4", skinShade: [0.94, 0.925, 0.95] as [number, number, number],
};

export interface Figure { style: Style3; face: Face }

/** Bluish-black face plate (Shreyash, 2026-12-14: "Krishna – bluish black – hue"). The usual ink barely shows on a
 *  plate this dark, so his features have their own colours (FaceInk): the whites of the lotus eyes carry the eyes,
 *  the brows are near-black (they still read, and light brows looked aged), the mouth is a warm rose. */
export const KRISHNA_SKIN = "#2A3350";
export const KRISHNA_INK: FaceInk = {
  brow: "#0C0A14", mouth: "#E0998E", eyeWhite: "#FBF7EE", pupil: "#100C16", line: "#E0998E",
  // his own cut (Shreyash, 2026-12-14: features were too close together with too much empty face around them;
  // make him handsome, with sharp features): wider-set, larger eyes, tapered angular brows, a nose, the mouth lower
  // and defined, on a longer face with a jaw (KRISHNA.style.jaw)
  sep: 0.36, eye: 1.2, eyeY: 0.005, mouthY: 0.275, mouthW: 1.05,
  browShape: "sharp", browLen: 1.1, nose: "#4D5B86", lips: "#B97670",
  tilak: { color: "#EFE3C6", center: "#C8323C" },   // the Vaishnava tilak: sandal-paste U with a red line
};

/** Krishna's expressions. Calm and pleasant is his resting face; the others are for the moments a script calls for.
 *  Change between them with faceChange (kit/character/motion.ts): the eyes change inside a blink, the mouth after. */
export const KRISHNA_FACES = {
  calm:       { eyes: "lotus", lid: 0.3, lidSlant: -0.15, mouth: "smile", mouthScale: 0.7, mouthOpen: 0.5, brows: { ang: 0.08, height: 0.07 }, eyesY: 0.02 },
  pleasant:   { eyes: "lotus", lid: 0.2, lidSlant: -0.1, mouth: "smile", mouthScale: 1.0, mouthOpen: 1.0, brows: { ang: 0.08, height: 0.09 }, eyesY: 0.02 },
  compassion: { eyes: "lotus", lid: 0.36, lidSlant: -0.45, look: [0, 0.4], mouth: "smile", mouthScale: 0.55, mouthOpen: 0.35, brows: { ang: 0.22, height: 0.07 }, eyesY: 0.03 },
  stern:      { eyes: "lotus", lid: 0.25, lidSlant: 0.35, mouth: "line", mouthScale: 1.0, brows: { ang: -0.2, height: 0.0 }, eyesY: 0.02 },
  rage:       { eyes: "lotus", lid: 0.18, lidSlant: 0.75, iris: 0.75, mouth: "shout", mouthOpen: 0.9, brows: { ang: -0.42, height: -0.03 }, eyesY: 0.02 },
} satisfies Record<string, Face>;

export const KRISHNA: Figure = {
  style: {
    ...BASE,
    skin: KRISHNA_SKIN,
    skinShade: [0.93, 0.94, 0.98],
    faceInk: KRISHNA_INK,
    jaw: 0.75,
    width: 1.0,
    clothes: [
      { t: "plain", color: "#D9B455" },                                          // yellow silk
      { t: "band", s0: 0.22, s1: 0.36, color: "#B8553F" },                       // sash at the waist
      { t: "buttons", ang: -0.34, s0: 0.42, s1: 1.18, n: 8, r: 0.05, color: "#F3E9D6" },   // the garland, two strands
      { t: "buttons", ang: 0.34, s0: 0.42, s1: 1.18, n: 8, r: 0.05, color: "#C4544A" },
    ],
    hat: { t: "crown", color: "#D2AC50", trim: "#EAD292", jewel: "#B8393A", height: 0.6, feather: { color: "#3F8C70", eye: "#2D4C9E", side: 1 } },
    hair: { color: "#0E0B14", theta: 1.0 },
    earring: { side: 1, color: "#D9B24E" },
  },
  face: KRISHNA_FACES.calm,
};

/** Arjuna's expressions follow what is going on inside him, from despair to resolve. */
export const ARJUNA_FACES = {
  grief:     { eyes: "moon", lid: 0.35, eyesY: 0.05, mouth: "frown", mouthScale: 0.9, brows: { ang: 0.32, height: 0.02 }, tear: 0.8 },
  confusion: { eyes: "O", eyesY: 0.02, mouth: "wavy", mouthScale: 0.55, brows: { ang: 0.22, height: 0.07 } },
  listening: { eyes: "O", eyesY: 0.02, mouth: "line", mouthScale: 1.3, brows: { ang: 0.06, height: 0.05 } },
  awe:       { eyes: "O", eyesY: 0.0, mouth: "o", mouthScale: 1.25, mouthOpen: 1.0, brows: { ang: 0.1, height: 0.08 } },
  devotion:  { eyes: "arc", eyesY: 0.03, mouth: "smile", mouthScale: 0.6, mouthOpen: 0.5, brows: { ang: 0.1, height: 0.06 } },
  resolve:   { eyes: "O", lid: 0.36, lidSlant: 0.22, eyesY: 0.02, mouth: "line", mouthScale: 1.5, brows: { ang: -0.13, height: 0.0 } },
} satisfies Record<string, Face>;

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
  face: ARJUNA_FACES.listening,
};
