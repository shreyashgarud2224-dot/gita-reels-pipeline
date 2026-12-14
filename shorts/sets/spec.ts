// SETS · SPEC
import type { ShortSpec } from "../../kit/production/Short";
import { FPS, HEIGHT, SHOTS, WIDTH } from "./layout";
import { WORKER, STANDIN } from "./cast";
import { workerPose, standinPose } from "./acting";
import { mountOffice } from "../../kit/sets/office";
import { mountKurukshetra } from "../../kit/sets/kurukshetra";

export const SPEC: ShortSpec = {
  width: WIDTH, height: HEIGHT, fps: FPS,
  shots: SHOTS,
  sets: { office: mountOffice, field: mountKurukshetra },
  cast: [
    { id: "worker", style: WORKER.style, pose: (F) => workerPose(F), shots: ["office-wide", "office-close"] },
    { id: "standin", style: STANDIN.style, pose: (F) => standinPose(F), shots: ["field-wide", "field-low", "field-reverse"] },
  ],
  lines: [],
  background: "#dfe6ea",
};
