// IDEA 1 · SPEC: ties the pieces into one short the kit's <Short> component can play.
// Four sets, all already in the kit. Each figure is shown only in its own shots, so no world pays for another's
// people. The graphics layer (graphics.tsx) carries the map, the stickers, the phone and the gears.
import type { ShortSpec } from "../../kit/production/Short";
import { FPS, HEIGHT, IN, LINES, SHOTS, WIDTH } from "./layout";
import { FRIEND, SEEKER } from "./cast";
import { arjunaPose, friendPose, krishnaPose, seekerDeskPose, seekerGrovePose, seekerStandPose, seekerTablePose } from "./acting";
import { ARJUNA, KRISHNA } from "../../cast/gita";
import { mountOffice } from "../../kit/sets/office";
import { mountKurukshetra } from "../../kit/sets/kurukshetra";
import { mountHome } from "../../kit/sets/home";
import { mountGrove } from "../../kit/sets/grove";
import { graphics } from "./Graphics";

// the map shots look up into the empty sky: nobody stands in them

export const SPEC: ShortSpec = {
  width: WIDTH, height: HEIGHT, fps: FPS,
  shots: SHOTS,
  sets: { office: mountOffice, field: mountKurukshetra, home: mountHome, grove: mountGrove },
  cast: [
    { id: "seeker-stand", style: SEEKER.style, pose: (F) => seekerStandPose(F), shots: IN.stand },
    { id: "seeker-table", style: SEEKER.style, pose: (F) => seekerTablePose(F), shots: IN.table },
    { id: "seeker-desk", style: SEEKER.style, pose: (F) => seekerDeskPose(F), shots: IN.desk },
    { id: "seeker-grove", style: SEEKER.style, pose: (F) => seekerGrovePose(F), shots: IN.grove },
    // DRAFT design, awaiting sign-off
    { id: "friend", style: FRIEND.style, pose: (F) => friendPose(F), shots: IN.friend },
    { id: "krishna", style: KRISHNA.style, pose: (F) => krishnaPose(F), shots: IN.field },
    { id: "arjuna", style: ARJUNA.style, pose: (F) => arjunaPose(F), shots: IN.field },
  ],
  lines: LINES,
  overlay: graphics,
  background: "#e9dcc4",
};
