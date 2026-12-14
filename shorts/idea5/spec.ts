// IDEA 5 · SPEC: ties the pieces into one short the kit's <Short> component can play.
// Two sets, both already in the kit; the cast is restricted per shot so neither world pays for the other's people.
import type { ShortSpec } from "../../kit/production/Short";
import { FPS, HEIGHT, LINES, SHOTS, WIDTH } from "./layout";
import { BUSY } from "./cast";
import { arjunaPose, busyPose, krishnaPose } from "./acting";
import { ARJUNA, KRISHNA } from "../../cast/gita";
import { mountOffice } from "../../kit/sets/office";
import { mountKurukshetra } from "../../kit/sets/kurukshetra";

const OFFICE_SHOTS = SHOTS.filter((s) => s.set === "office").map((s) => s.id);
const FIELD_SHOTS = SHOTS.filter((s) => s.set === "field").map((s) => s.id);

export const SPEC: ShortSpec = {
  width: WIDTH, height: HEIGHT, fps: FPS,
  shots: SHOTS,
  sets: { office: mountOffice, field: mountKurukshetra },
  cast: [
    { id: "busy", style: BUSY.style, pose: (F) => busyPose(F), shots: OFFICE_SHOTS },
    { id: "krishna", style: KRISHNA.style, pose: (F) => krishnaPose(F), shots: FIELD_SHOTS },
    { id: "arjuna", style: ARJUNA.style, pose: (F) => arjunaPose(F), shots: FIELD_SHOTS },
  ],
  lines: LINES,
  background: "#e9dcc4",
};
