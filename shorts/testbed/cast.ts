// TESTBED · CAST: data only (style and resting face). Placeholder designs for a pipeline test — invented, generic,
// nothing taken from any existing series. The real page's character design is a separate decision.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FFFBF4";
const BASE = {
  stripeA: "#5566c8",
  stripeB: "#F6EFE6",
  bandana: "#5566c8",
  dots: "#F6EFE6",
  skin: SKIN,
  // barely shaded, and neutral: the reference face is near-white on both sides
  skinShade: [0.94, 0.925, 0.95] as [number, number, number],
};

// The reference costumes are mid-saturated solids with a trim, read against a near-white face plate. A cream
// tunic under a cream plate gave no contrast at all, so the student wears the indigo and the cream is the trim.
const INDIGO = "#3A4C92", CLAY = "#B35840", CREAM = "#E8DCC4", OCHRE = "#C79752";

export interface CastMember { id: string; style: Style3; face: Face }

/** THE STUDENT: plain indigo kurta-ish tunic with a cream sash, dark hair, one worried brow. */
export const STUDENT: CastMember = {
  id: "student",
  style: {
    ...BASE,
    width: 1.0,
    clothes: [{ t: "plain", color: INDIGO }, { t: "band", s0: 0.26, s1: 0.42, color: CREAM }],
    hat: null,
    hair: { color: "#2A211E", theta: 1.0 },
  },
  face: { eyes: "moon", lid: 0.5, mouth: "line", brows: { ang: -0.2, height: -0.02 }, eyesY: 0.02 },
};

/** the student once he looks up: open eyes, small smile */
export const STUDENT_LIFT: Face = { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.025 };

/** THE FRIEND: clay-red over-shirt, ochre sash, round eyes, easy grin. */
export const FRIEND: CastMember = {
  id: "friend",
  style: {
    ...BASE,
    width: 1.08,
    clothes: [{ t: "plain", color: CLAY }, { t: "open", s0: 0.46, s1: 1.26, a0: 0.1, a1: 0.28, inner: CREAM }, { t: "band", s0: 0.27, s1: 0.44, color: OCHRE }],
    hat: null,
    hair: { color: "#1F1A17", theta: 0.9 },
  },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 },
};

export const FRIEND_ASK: Face = { eyes: "moon", lid: 0.3, mouth: "o", brows: { ang: 0.14, height: 0.05 }, eyesY: 0.02 };
