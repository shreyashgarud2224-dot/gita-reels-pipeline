// TESTBED · CAST: data only (style and resting face). Placeholder designs for a pipeline test — invented, generic,
// nothing taken from any existing series. The real page's character design is a separate decision.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FFF1E0";
const BASE = {
  stripeA: "#5566c8",
  stripeB: "#F6EFE6",
  bandana: "#5566c8",
  dots: "#F6EFE6",
  skin: SKIN,
  skinShade: [0.84, 0.80, 0.94] as [number, number, number],
};

const INDIGO = "#3B4C9C", CLAY = "#C9603A", CREAM = "#F6EEE2", OCHRE = "#D79A3C";

export interface CastMember { id: string; style: Style3; face: Face }

/** THE STUDENT: plain cream kurta-ish tunic, dark hair, one worried brow. */
export const STUDENT: CastMember = {
  id: "student",
  style: {
    ...BASE,
    width: 1.0,
    clothes: [{ t: "plain", color: CREAM }, { t: "band", s0: 0.26, s1: 0.42, color: INDIGO }],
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
