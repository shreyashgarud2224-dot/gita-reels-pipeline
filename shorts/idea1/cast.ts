// IDEA 1 · CAST. Krishna and Arjuna are the approved designs in cast/gita.ts and are not redefined here.
// The seeker is idea 5's everyman (the same check shirt over a tee): the viewer has to see themselves in him again.
// The college friend is NEW and a DRAFT design, waiting on Shreyash's sign-off.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";
import { BUSY } from "../idea5/cast";

/** the seeker: the man who is manifesting */
export const SEEKER: { style: Style3 } = { style: BUSY.style };

/** his face, beat by beat. Comic in the first half, then quieter and quieter. */
export const SEEKER_FACES: Record<string, Face> = {
  /** "Dear universe … I am manifesting!" — eyes shut tight, shouting at the ceiling */
  shout: { eyes: "arc", eyesY: 0.02, mouth: "shout", mouthOpen: 1.0, brows: { ang: 0.2, height: 0.1 } },
  /** big grin, eyes shining: it is definitely on its way */
  hopeful: { eyes: "big", eyesY: 0.0, look: [0, -0.4], mouth: "laugh", mouthScale: 1.1, mouthOpen: 1.0, brows: { ang: 0.16, height: 0.1 } },
  /** six months later: flat, tired */
  slump: { eyes: "moon", lid: 0.62, eyesY: 0.04, mouth: "line", mouthScale: 0.8, brows: { ang: -0.05, height: -0.02 } },
  /** "Did you just leave me on read?" — offended */
  offended: { eyes: "O", lid: 0.3, lidSlant: 0.25, eyesY: 0.02, mouth: "frown", mouthScale: 1.1, brows: { ang: -0.22, height: 0.02 } },
  /** "So where's my car?" — demanding */
  demand: { eyes: "O", eyesY: 0.02, mouth: "talk", mouthOpen: 0.8, brows: { ang: 0.12, height: 0.1 } },
  /** wanting it with everything he has: teeth clenched */
  strain: { eyes: "line", eyesY: 0.03, mouth: "teeth", mouthScale: 1.1, brows: { ang: -0.3, height: -0.03 } },
  /** "And that guy from college …" — the long side look */
  sideEye: { eyes: "O", lid: 0.55, lidSlant: 0.1, look: [0.8, 0], eyesY: 0.02, mouth: "smirk", mouthScale: 0.9, brows: { ang: -0.12, height: 0.02 } },
  /** "That is so unfair." */
  unfair: { eyes: "moon", lid: 0.4, eyesY: 0.05, mouth: "frown", mouthScale: 1.2, brows: { ang: 0.34, height: 0.03 } },
  /** looking up at the sky: wondering */
  wonder: { eyes: "O", eyesY: 0.0, mouth: "o", mouthScale: 0.9, mouthOpen: 0.7, brows: { ang: 0.1, height: 0.09 } },
  /** the end: hands folded, settled, a small smile */
  peace: { eyes: "arc", eyesY: 0.03, mouth: "smile", mouthScale: 0.7, mouthOpen: 0.4, brows: { ang: 0.1, height: 0.06 } },
  /** at his desk at the end, head up, working steadily */
  steady: { eyes: "O", lid: 0.28, eyesY: 0.02, mouth: "smile", mouthScale: 0.55, mouthOpen: 0.2, brows: { ang: 0.04, height: 0.05 } },
};

/** DRAFT DESIGN · the college friend who never even tried: sunglasses-pale hoodie, loud yellow, hair swept up.
 *  Leaning right back in the office chair with his hands behind his head while good things fall on him. */
export const FRIEND: { style: Style3; face: Face } = {
  style: {
    stripeA: "#E8B83A", stripeB: "#F6EFE6", bandana: "#E8B83A", dots: "#F6EFE6",
    skin: "#E9C29E", skinShade: [0.94, 0.925, 0.95],
    width: 1.04,
    clothes: [
      { t: "plain", color: "#E8B83A" },                                       // the hoodie
      { t: "band", s0: 0.95, s1: 1.05, color: "#C99A26" },                    // its pocket seam
    ],
    hat: null,
    hair: { color: "#2B1E16", theta: 0.95, tufts: 5, vol: 1.15 },
  },
  /** completely relaxed, eyes half shut, pleased with himself */
  face: { eyes: "arc", eyesY: 0.03, mouth: "smirk", mouthScale: 1.1, brows: { ang: 0.06, height: 0.07 } },
};
