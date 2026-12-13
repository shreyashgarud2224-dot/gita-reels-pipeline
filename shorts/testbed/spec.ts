// TESTBED · SPEC: ties the pieces together into one short the kit's <Short> component can play.
import type { ShortSpec } from "../../kit/production/Short";
import { FPS, HEIGHT, LINES, SHOTS, WIDTH } from "./layout";
import { STUDENT, FRIEND } from "./cast";
import { studentPose, friendPose } from "./acting";
import { mountStudy } from "./world";

export const SPEC: ShortSpec = {
  width: WIDTH, height: HEIGHT, fps: FPS,
  shots: SHOTS,
  sets: { study: mountStudy },
  cast: [
    { id: "student", style: STUDENT.style, pose: (F) => studentPose(F) },
    { id: "friend", style: FRIEND.style, pose: (F) => friendPose(F) },
  ],
  lines: LINES,
  background: "#e8dcc2",
};
