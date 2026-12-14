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
  sep: 0.36, eye: 1.2, eyeY: 0.005, mouthY: 0.25, mouthW: 1.05,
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
    jaw: 0.6,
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

// ---------------------------------------------------------------------------------------------------------------
// NARADA and HANUMAN · the two the idea 5 script names. Drafts for review (2026-12-14): Shreyash asked for them to be
// shown on screen rather than only named in the narration. Each is built from the same parts as Krishna and Arjuna,
// with the markers that make them readable in half a second on a phone:
//   NARADA   the wandering sage-musician: high shaved forehead with a tuft (shikha), sandal tilak, saffron cloth over
//            a bare chest, and the veena he is never without. No crown — he is the one figure here without one.
//   HANUMAN  the vanara: a red-orange face with a pale muzzle and side-set ears, a tail curling up over the shoulder,
//            the mace in his right hand. Devotion is his resting face, not ferocity.

/** Narada's ink: a warm sandy plate, the same sharp cut as Krishna's so he belongs to the same cast, but a rounder,
 *  friendlier mouth. The tilak marks him as a Vaishnava like Krishna; his is plain sandal with no red line. */
export const NARADA_INK: FaceInk = {
  sep: 0.33, eye: 1.08, eyeY: 0.01, mouthY: 0.21, mouthW: 1.0,
  browShape: "sharp", browLen: 0.95, nose: "#C79A74", lips: "#B5756B", mouth: "#B5635C",
  tilak: { color: "#F2E7CE", top: -0.2 },
};

/** Narada is delight itself: he arrives, says the thing that turns the story, and leaves singing. `knowing` is the one
 *  that carries a line like "Krishna didn't give this to a monk" — he already knows the answer and is enjoying it. */
export const NARADA_FACES = {
  cheerful: { eyes: "arc", eyesY: 0.02, mouth: "smile", mouthScale: 1.0, mouthOpen: 0.9, brows: { ang: 0.1, height: 0.08 } },
  knowing:  { eyes: "O", lid: 0.42, lidSlant: -0.2, eyesY: 0.02, mouth: "smirk", mouthScale: 1.2, brows: { ang: 0.04, height: 0.07 } },
  singing:  { eyes: "arc", eyesY: 0.01, mouth: "o", mouthScale: 1.1, mouthOpen: 1.0, brows: { ang: 0.14, height: 0.1 } },
  concern:  { eyes: "O", lid: 0.3, lidSlant: -0.35, look: [0, 0.3], mouth: "frown", mouthScale: 0.8, brows: { ang: 0.3, height: 0.04 } },
  delight:  { eyes: "arc", eyesY: 0.03, mouth: "laugh", mouthScale: 1.0, mouthOpen: 1.0, brows: { ang: 0.16, height: 0.11 } },
} satisfies Record<string, Face>;

export const NARADA: Figure = {
  style: {
    ...BASE,
    skin: "#E8C9A2",
    skinShade: [0.95, 0.9, 0.88],
    faceInk: NARADA_INK,
    jaw: 0.42,
    width: 0.95,
    size: 1.02,
    clothes: [
      { t: "plain", color: "#E09234" },                                            // saffron dhoti
      { t: "panel", s0: 0.5, s1: 1.22, a: -0.55, color: "#EFB45C" },               // the upper cloth over one shoulder
      { t: "band", s0: 0.2, s1: 0.32, color: "#C96F26" },                          // waist tie
      { t: "buttons", ang: 0.2, s0: 0.52, s1: 1.1, n: 6, r: 0.042, color: "#D9CBB0" },  // tulsi beads
    ],
    hat: null,                                                                     // no crown: he is the one without one
    hair: { color: "#1C1714", theta: 0.42, bun: 0.15 },                            // high shaved forehead, tuft behind
    veena: { body: "#B8742F", neck: "#8A5A2B", trim: "#D9B24E", hand: "L", length: 1.55, side: 1 },
  },
  face: NARADA_FACES.cheerful,
};

/** Hanuman's ink: dark features on a red-orange plate, with the muzzle doing most of the work. The brows sit high and
 *  open — the mistake to avoid is a scowling monkey; he is the devotee, and his face should read as glad. */
export const HANUMAN_INK: FaceInk = {
  brow: "#231410", pupil: "#190F0C", eyeWhite: "#FBF4E8", line: "#6E3522", mouth: "#7A3324",
  sep: 0.3, eye: 1.1, eyeY: 0.0, mouthY: 0.215, mouthW: 1.0,
  browShape: "sharp", browLen: 1.0, lips: "#8C4530",
  muzzle: { color: "#EBC79C", edge: "#8A4B30", w: 0.275, h: 0.135, y: 0.05 },
};

/** Hanuman's expressions. `devoted` is his rest: the humility is the point. `roar` is for strength, and it is the only
 *  one with a shout — using it as his default would make him look like the monster he never is. */
export const HANUMAN_FACES = {
  devoted: { eyes: "arc", eyesY: 0.02, mouth: "smile", mouthScale: 0.85, mouthOpen: 0.6, brows: { ang: 0.18, height: 0.07 } },
  glad:    { eyes: "arc", eyesY: 0.03, mouth: "laugh", mouthScale: 0.95, mouthOpen: 1.0, brows: { ang: 0.16, height: 0.1 } },
  listen:  { eyes: "O", eyesY: 0.01, mouth: "line", mouthScale: 1.2, brows: { ang: 0.08, height: 0.06 } },
  resolve: { eyes: "O", lid: 0.34, lidSlant: 0.2, eyesY: 0.01, mouth: "line", mouthScale: 1.45, brows: { ang: -0.12, height: 0.01 } },
  roar:    { eyes: "O", lid: 0.16, lidSlant: 0.6, iris: 0.8, eyesY: 0.0, mouth: "shout", mouthOpen: 0.95, brows: { ang: -0.34, height: -0.02 } },
} satisfies Record<string, Face>;

export const HANUMAN: Figure = {
  style: {
    ...BASE,
    skin: "#C45C3C",
    skinShade: [0.9, 0.84, 0.82],
    faceInk: HANUMAN_INK,
    jaw: 0.3,
    width: 1.12,
    size: 1.04,
    clothes: [
      { t: "plain", color: "#B5422C" },                                            // red dhoti
      { t: "band", s0: 0.2, s1: 0.36, color: "#D9B455" },                          // gold waistband
      { t: "buttons", ang: 0, s0: 0.5, s1: 1.12, n: 5, r: 0.052, color: "#E8D29A" },    // the necklace
    ],
    hat: { t: "crown", color: "#D2AC50", trim: "#EAD292", jewel: "#B8393A", height: 0.3, spikes: 5 },
    hair: { color: "#4A2A1A", theta: 0.9 },
    ears: { color: "#C8694A", inner: "#E0A882", r: 0.17, y: -0.03 },
    tail: { color: "#C45C3C", tip: "#E0A882", length: 1.0, side: 1, thick: 1 },
    mace: { color: "#9A6238", trim: "#D2AC50", hand: "R", length: 1.2, head: 0.2 },
  },
  face: HANUMAN_FACES.devoted,
};
