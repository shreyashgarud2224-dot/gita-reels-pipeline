// TESTBED · CHECKS WITHOUT RENDERING: the edit, the camera path and every contact, measured on all frames in about
// a second.  npm run check:testbed     (exit 0 = all PASS, 1 = something FAILS)
// It only reports: fix the numbers in layout.ts / acting.ts and run it again.
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, plane, capsuleAir, type P3 } from "../../checkers/contacts";
import { checkSequence } from "../../checkers/sequence_check";
import { sequence } from "../../kit/production/sequence";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import { FPS, FRAMES, HEIGHT, LINES, SHOTS, WORDS, D_SCALE, DESK, VOICE_END } from "./layout";
import { studentPose, friendPose, FRIEND_WALK_END, HAND_R, STUDENT_HAND_ON_DESK } from "./acting";
import { STUDENT, FRIEND } from "./cast";
import { BEATS } from "./layout";

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log(`checks.ts: measures the testbed short without rendering it.
  SEQUENCE: shot lengths, cuts, camera travel per shot, the voice and the captions
  CAMERA  : cuts, still frames, roll, field of view and pace of the whole camera path
  CONTACTS: the student's hand on the desk, planted feet on the floor, air between the two characters
Usage: npm run check:testbed   (exit 0 = all PASS, 1 = something FAILS)`);
  process.exit(0);
}

const SEQ = sequence(SHOTS);
const m = (p: V3 | THREE.Vector3): P3 => (Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE]);
/** the solved skeleton at frame F, with the same view direction the renderer uses (the shot's camera, in D) */
const joints = (pose: Pose3, F: number) => {
  const c = SEQ.at(F).cam.pos.map((v) => v / D_SCALE);
  return solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize());
};

type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const body = (pose: Pose3, width = 1): Cap[] => {
  const x = pose.hips[0] * D_SCALE, z = pose.hips[2] * D_SCALE, y = pose.hips[1], hr = DIM.headR + DIM.inkHead;
  return [
    { x, z, y0: y * D_SCALE, y1: (y + 1.3) * D_SCALE, r: 0.365 * width * D_SCALE },
    { x, z, y0: (y + 1.5) * D_SCALE, y1: (y + 2.2 - hr) * D_SCALE, r: hr * D_SCALE },
  ];
};
const air = (A: Cap | Cap[], B: Cap | Cap[]) => {
  let w = Infinity;
  for (const a of [A].flat()) for (const b of [B].flat()) w = Math.min(w, capsuleAir(a, b));
  return w;
};
const ANKLE = 0.034 * D_SCALE;
/** the desk top, as the surface the hand rests on (the same number world.ts builds it from) */
const deskTop = plane(DESK.h);
/** the friend only exists from the frame he walks in */
const FRIEND_FROM_F = BEATS.friendWalks;

const seqOk = checkSequence({ seq: SEQ, lines: LINES, words: WORDS, fps: FPS, voiceEnd: VOICE_END });

const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: (F) => SEQ.at(F).cam,
  // only the HARD cuts: a dip is a change hidden by a fade, with no camera jump for the checker to see
  cuts: SEQ.cuts,
  // The kit's default fails a camera that is still for more than 8 % of frames. Measured on the three reference
  // Reels, THEY are still for 57-64 % of frames and move in bursts: the 8 % default contradicts the style it
  // documents. 70 % is the measured ceiling plus a margin (references/STYLE_SHEET.md).
  limits: { maxCuts: 12, maxStillPct: 70 },
});

const con = checkContacts({
  frames: FRAMES,
  touches: [
    { name: "student's right hand on the desk", point: (F) => m(joints(studentPose(F), F).handR), radius: HAND_R, surface: deskTop },
    // his free leg is relaxed: heel up, resting on the TOE, so the toe tip is what must touch the floor
    { name: "student left toe on the floor", point: (F) => m(joints(studentPose(F), F).toeL), surface: plane(ANKLE), maxGap: 0.01 },
  ],
  feet: [
    { name: "student right foot (weight)", foot: (F) => m(studentPose(F).footR.p), ground: ANKLE },
    { name: "friend right foot, walking", from: FRIEND_FROM_F, to: FRIEND_WALK_END, minOnGround: 0.4, foot: (F) => m(friendPose(F)!.footR.p), ground: ANKLE },
    { name: "friend left foot, walking", from: FRIEND_FROM_F, to: FRIEND_WALK_END, minOnGround: 0.4, foot: (F) => m(friendPose(F)!.footL.p), ground: ANKLE },
    { name: "friend right foot, standing", from: FRIEND_WALK_END + 1, foot: (F) => m(friendPose(F)!.footR.p), ground: ANKLE },
    { name: "friend left foot, standing", from: FRIEND_WALK_END + 1, foot: (F) => m(friendPose(F)!.footL.p), ground: ANKLE },
  ],
  clear: [
    { name: "student ↔ friend", from: FRIEND_FROM_F, air: (F) => air(body(studentPose(F), STUDENT.style.width), body(friendPose(F)!, FRIEND.style.width)), minAir: 0.1 },
  ],
});

console.log(["", "CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${seqOk && cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(seqOk && cam.pass && con.pass ? 0 : 1);
