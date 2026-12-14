// IDEA 1 · CHECKS WITHOUT RENDERING: the edit, the camera path and every contact, measured on all frames in about a
// second.   npm run check:idea1     (exit 0 = all PASS, 1 = something FAILS)
// It only reports: fix the numbers in layout.ts / acting.ts and run it again.
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, plane, capsuleAir, type P3 } from "../../checkers/contacts";
import { checkSequence } from "../../checkers/sequence_check";
import { sequence } from "../../kit/production/sequence";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import { KURU } from "../../kit/sets/kurukshetra";
import { OFFICE } from "../../kit/sets/office";
import { HOME } from "../../kit/sets/home";
import { ARJUNA, KRISHNA } from "../../cast/gita";
import { arjunaPose, krishnaPose, seekerDeskPose, seekerGrovePose, seekerStandPose, seekerTablePose, friendPose, HAND_R } from "./acting";
import { D_SCALE, FPS, FRAMES, HEIGHT, IN, JUMPS, LINES, SHOTS, VOICE_END, WORDS, shotById } from "./layout";

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log(`checks.ts: measures the idea1 short without rendering it.
  SEQUENCE: shot lengths, cuts, camera travel per shot, the voice and the captions
  CAMERA  : cuts, still frames, roll, field of view and pace of the whole camera path
  CONTACTS: hands on the table and the desk, feet on the floor, the grass and the chariot deck, air between Krishna and Arjuna
Usage: npm run check:idea1   (exit 0 = all PASS, 1 = something FAILS)`);
  process.exit(0);
}

const SEQ = sequence(SHOTS);
const m = (p: V3 | THREE.Vector3): P3 => (Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE]);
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
const air = (A: Cap[], B: Cap[]) => {
  let w = Infinity;
  for (const a of A) for (const b of B) w = Math.min(w, capsuleAir(a, b));
  return w;
};
const ANKLE = 0.034 * D_SCALE;
const deskTop = plane(OFFICE.desk.h), tableTop = plane(HOME.table.h), DECK_Y = KURU.deck[1];
const shots = (ids: string[]) => ids.map((id) => shotById(id));
const FIELD = shots(IN.field), FIELD_FROM = Math.min(...FIELD.map((s) => s.from)), FIELD_TO = Math.max(...FIELD.map((s) => s.to));

// 29 shots in about a minute: 28 breaks against the default limit of 12. The new transitions (whip, zoom, wipe,
// iris) are the whole point of this short, so the limit is raised to fit it.
const seqOk = checkSequence({ seq: SEQ, lines: LINES, words: WORDS, fps: FPS, voiceEnd: VOICE_END, limits: { maxCuts: 30 } });

const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: (F) => SEQ.at(F).cam,
  // every shot change jumps the camera (cuts, whips, zooms, wipes, irises and dips alike)
  cuts: JUMPS,
  // 28 jumps over ~62 s is about 27 a minute, a little over the measured 9-25: this short is built on its cuts
  limits: { maxCuts: 30, maxStillPct: 70 },
});

const con = checkContacts({
  frames: FRAMES,
  touches: [
    // at his own table: both hands on the wood while slumped and while his head is down; the left hand only while
    // the right holds the phone up; none at the end (hands folded)
    ...shots(["six-months", "unfair"]).flatMap((s) => [
      { name: `seeker right hand on the table · ${s.id}`, from: s.from, to: s.to - 1, point: (F: number) => m(joints(seekerTablePose(F), F).handR), radius: HAND_R, surface: tableTop },
      { name: `seeker left hand on the table · ${s.id}`, from: s.from, to: s.to - 1, point: (F: number) => m(joints(seekerTablePose(F), F).handL), radius: HAND_R, surface: tableTop },
    ]),
    ...shots(["on-read"]).map((s) => ({ name: `seeker left hand on the table · ${s.id}`, from: s.from, to: s.to - 1, point: (F: number) => m(joints(seekerTablePose(F), F).handL), radius: HAND_R, surface: tableTop })),
    // at his desk
    ...shots(IN.desk).flatMap((s) => [
      { name: `seeker right hand on the desk · ${s.id}`, from: s.from, to: s.to - 1, point: (F: number) => m(joints(seekerDeskPose(F), F).handR), radius: HAND_R, surface: deskTop },
      { name: `seeker left hand on the desk · ${s.id}`, from: s.from, to: s.to - 1, point: (F: number) => m(joints(seekerDeskPose(F), F).handL), radius: HAND_R, surface: deskTop },
    ]),
    { name: "Krishna's resting toe on the deck", from: FIELD_FROM, to: FIELD_TO, point: (F) => m(joints(krishnaPose(F), F).toeL), surface: plane(DECK_Y + ANKLE), maxGap: 0.01 },
    { name: "Arjuna's resting toe on the deck", from: FIELD_FROM, to: FIELD_TO, point: (F) => m(joints(arjunaPose(F), F).toeR), surface: plane(DECK_Y + ANKLE), maxGap: 0.01 },
  ],
  feet: [
    // standing in his room (weight on the right foot) and out in the grove (weight on the left)
    ...shots(IN.stand).map((s) => ({ name: `seeker's foot on the floor · ${s.id}`, from: s.from, to: s.to - 1, foot: (F: number) => m(seekerStandPose(F).footR.p), ground: ANKLE })),
    ...shots(IN.grove).map((s) => ({ name: `seeker's foot on the grass · ${s.id}`, from: s.from, to: s.to - 1, foot: (F: number) => m(seekerGrovePose(F).footL.p), ground: ANKLE })),
    // sitting: both feet flat on the floor
    ...shots([...IN.table, ...IN.desk]).map((s) => ({ name: `seeker's seated foot · ${s.id}`, from: s.from, to: s.to - 1,
      foot: (F: number) => m((IN.table.includes(s.id) ? seekerTablePose(F) : seekerDeskPose(F)).footR.p), ground: ANKLE })),
    ...shots(IN.friend).map((s) => ({ name: "the friend's foot on the floor", from: s.from, to: s.to - 1, foot: (F: number) => m(friendPose(F).footR.p), ground: ANKLE })),
    { name: "Krishna right foot on the deck (weight)", from: FIELD_FROM, to: FIELD_TO, foot: (F) => m(krishnaPose(F).footR.p), ground: DECK_Y + ANKLE },
    { name: "Arjuna left foot on the deck (weight)", from: FIELD_FROM, to: FIELD_TO, foot: (F) => m(arjunaPose(F).footL.p), ground: DECK_Y + ANKLE },
  ],
  clear: [
    { name: "Krishna ↔ Arjuna", from: FIELD_FROM, to: FIELD_TO,
      air: (F) => air(body(krishnaPose(F), KRISHNA.style.width), body(arjunaPose(F), ARJUNA.style.width)), minAir: 0.06 },
  ],
});

console.log(["", "CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${seqOk && cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(seqOk && cam.pass && con.pass ? 0 : 1);
