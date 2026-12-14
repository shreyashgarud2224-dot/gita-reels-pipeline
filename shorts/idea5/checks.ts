// IDEA 5 · CHECKS WITHOUT RENDERING: the edit, the camera path and every contact, measured on all frames in
// about a second.   npm run check:idea5     (exit 0 = all PASS, 1 = something FAILS)
// It only reports: fix the numbers in layout.ts / acting.ts and run it again.
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, plane, capsuleAir, type P3 } from "../../checkers/contacts";
import { checkSequence } from "../../checkers/sequence_check";
import { sequence } from "../../kit/production/sequence";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import { KURU } from "../../kit/sets/kurukshetra";
import { OFFICE } from "../../kit/sets/office";
import { ARJUNA, KRISHNA } from "../../cast/gita";
import { BUSY } from "./cast";
import { arjunaPose, busyHomePose, busyPose, hanumanPose, krishnaPose, naradaPose, wifePose, HAND_R } from "./acting";
import { HOME } from "../../kit/sets/home";
import { D_SCALE, FPS, FRAMES, HEIGHT, JUMPS, LINES, SHOTS, VOICE_END, WORDS } from "./layout";

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log(`checks.ts: measures the idea5 short without rendering it.
  SEQUENCE: shot lengths, cuts, camera travel per shot, the voice and the captions
  CAMERA  : cuts, still frames, roll, field of view and pace of the whole camera path
  CONTACTS: hands on the desk, feet on the floor and on the chariot deck, air between Krishna and Arjuna
Usage: npm run check:idea5   (exit 0 = all PASS, 1 = something FAILS)`);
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
const air = (A: Cap | Cap[], B: Cap | Cap[]) => {
  let w = Infinity;
  for (const a of [A].flat()) for (const b of [B].flat()) w = Math.min(w, capsuleAir(a, b));
  return w;
};
const ANKLE = 0.034 * D_SCALE;
/** the two surfaces people stand or rest on in this short */
const deskTop = plane(OFFICE.desk.h);
const DECK_Y = KURU.deck[1];

/** which frames each world is on screen for: a contact only has to hold while its set is being looked at */
const span = (ids: string[]) => {
  const inSet = SHOTS.filter((s) => ids.includes(s.id));
  return { from: Math.min(...inSet.map((s) => s.from)), to: Math.max(...inSet.map((s) => s.to)) };
};
const FIELD = span(SHOTS.filter((s) => s.set === "field").map((s) => s.id));
/** the home and the grove come and go more than once, so their contacts are checked shot by shot */
const shotsOf = (set: string) => SHOTS.filter((s) => s.set === set);
const tableTop = plane(HOME.table.h);

// 19 shots: 17 breaks (the cuts and dips; the glide is not one) against the default limit of 12, which was set for
// the slower first cut. §13 asks for ~22 cuts a minute and a montage.
const seqOk = checkSequence({ seq: SEQ, lines: LINES, words: WORDS, fps: FPS, voiceEnd: VOICE_END, limits: { maxCuts: 20 } });

const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: (F) => SEQ.at(F).cam,
  // SEQ.cuts is the hard cuts only; a dip between two worlds jumps just as far, so it is declared too
  cuts: JUMPS,
  // 17 jumps over 43.8 s is about 23 a minute, inside the measured 9-25 (references/STYLE_SHEET.md). The still
  // limit is 70 % for the reason given in the testbed's checks: the references themselves are still 57-64 %.
  limits: { maxCuts: 19, maxStillPct: 70 },
});

const con = checkContacts({
  frames: FRAMES,
  touches: [
    { name: "busy right hand on the desk", to: FIELD.from, point: (F) => m(joints(busyPose(F), F).handR), radius: HAND_R, surface: deskTop },
    { name: "busy left hand on the desk", to: FIELD.from, point: (F) => m(joints(busyPose(F), F).handL), radius: HAND_R, surface: deskTop },
    { name: "Krishna's resting toe on the deck", from: FIELD.from, to: FIELD.to, point: (F) => m(joints(krishnaPose(F), F).toeL), surface: plane(DECK_Y + ANKLE), maxGap: 0.01 },
    { name: "Arjuna's resting toe on the deck", from: FIELD.from, to: FIELD.to, point: (F) => m(joints(arjunaPose(F), F).toeR), surface: plane(DECK_Y + ANKLE), maxGap: 0.01 },
    // the home: the family man's hands on his own table, in each home shot
    ...shotsOf("home").flatMap((s) => [
      { name: `busy (home) right hand on the table · ${s.id}`, from: s.from, to: s.to, point: (F: number) => m(joints(busyHomePose(F), F).handR), radius: HAND_R, surface: tableTop },
      { name: `busy (home) left hand on the table · ${s.id}`, from: s.from, to: s.to, point: (F: number) => m(joints(busyHomePose(F), F).handL), radius: HAND_R, surface: tableTop },
    ]),
  ],
  feet: [
    // the wife and the two sages stand on the floor (y = 0) while they are on screen
    ...shotsOf("home").map((s) => ({ name: `wife's foot on the floor · ${s.id}`, from: s.from, to: s.to, foot: (F: number) => m(wifePose(F).footR.p), ground: ANKLE })),
    ...shotsOf("grove").map((s) => s.id === "narada"
      ? { name: "Narada's foot on the grass", from: s.from, to: s.to, foot: (F: number) => m(naradaPose(F).footR.p), ground: ANKLE }
      : { name: "Hanuman's foot on the grass", from: s.from, to: s.to, foot: (F: number) => m(hanumanPose(F).footL.p), ground: ANKLE }),
    // each of them carries the weight on one leg; the other rests on its toe, so the TOE is what must touch
    { name: "Krishna right foot on the deck (weight)", from: FIELD.from, to: FIELD.to, foot: (F) => m(krishnaPose(F).footR.p), ground: DECK_Y + ANKLE },
    { name: "Arjuna left foot on the deck (weight)", from: FIELD.from, to: FIELD.to, foot: (F) => m(arjunaPose(F).footL.p), ground: DECK_Y + ANKLE },
  ],
  clear: [
    { name: "Krishna ↔ Arjuna", from: FIELD.from, to: FIELD.to,
      air: (F) => air(body(krishnaPose(F), KRISHNA.style.width), body(arjunaPose(F), ARJUNA.style.width)), minAir: 0.06 },
  ],
});

void BUSY;
console.log(["", "CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${seqOk && cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(seqOk && cam.pass && con.pass ? 0 : 1);
