// IDEA 5 · SPEC: ties the pieces into one short the kit's <Short> component can play.
// Four sets, all already in the kit; the cast is restricted per shot so no world pays for another's people.
import type { ShortSpec } from "../../kit/production/Short";
import { FPS, HEIGHT, LINES, SHOTS, WIDTH } from "./layout";
import { BUSY } from "./cast";
import { arjunaPose, busyHomePose, busyPose, hanumanPose, krishnaPose, naradaPose, wifePose } from "./acting";
import { ARJUNA, HANUMAN, KRISHNA, NARADA } from "../../cast/gita";
import { PARENT } from "../sets/cast";
import { mountOffice } from "../../kit/sets/office";
import { mountKurukshetra } from "../../kit/sets/kurukshetra";
import { mountHome } from "../../kit/sets/home";
import { mountGrove } from "../../kit/sets/grove";

const shotsIn = (set: string) => SHOTS.filter((s) => s.set === set).map((s) => s.id);
const OFFICE_SHOTS = shotsIn("office"), FIELD_SHOTS = shotsIn("field"), HOME_SHOTS = shotsIn("home");

export const SPEC: ShortSpec = {
  width: WIDTH, height: HEIGHT, fps: FPS,
  shots: SHOTS,
  sets: { office: mountOffice, field: mountKurukshetra, home: mountHome, grove: mountGrove },
  cast: [
    { id: "busy", style: BUSY.style, pose: (F) => busyPose(F), shots: OFFICE_SHOTS },
    { id: "krishna", style: KRISHNA.style, pose: (F) => krishnaPose(F), shots: FIELD_SHOTS },
    { id: "arjuna", style: ARJUNA.style, pose: (F) => arjunaPose(F), shots: FIELD_SHOTS },
    // the same man at home, and his wife (a placeholder design from the sets gallery)
    { id: "busy-home", style: BUSY.style, pose: (F) => busyHomePose(F), shots: HOME_SHOTS },
    { id: "wife", style: PARENT.style, pose: (F) => wifePose(F), shots: HOME_SHOTS },
    // the two renunciates, one shot each (draft designs, awaiting sign-off)
    { id: "narada", style: NARADA.style, pose: (F) => naradaPose(F), shots: ["narada"] },
    { id: "hanuman", style: HANUMAN.style, pose: (F) => hanumanPose(F), shots: ["hanuman"] },
  ],
  lines: LINES,
  background: "#e9dcc4",
};
