// IDEA 5 · "Krishna didn't give this to a monk" · LAYOUT: every number of this short in one place — the beats
// taken from the voice, and the camera of each shot. The scene reads it to place things; `checks.ts` reads the
// SAME numbers to measure the edit without rendering it.
//
// Space: metres. x right, z towards the camera, y up from the floor. Characters work in D (head widths).
//
// The short cuts between FOUR worlds (PIPELINE.md §13, "make it alive"): an office today (the person who is "too
// busy"), Kurukshetra (Arjuna, who had far more to be busy with), a home (the stressed family man) and a grove (the
// two renunciates the script names, Narada and Hanuman). All four sets already exist in kit/sets, so this short
// builds no scenery of its own.

import rawVoice from "./voice/words.json";
import { cueOf, linesFrom, voiceEnd, wordsFromSeconds, type RawWord } from "../../kit/production/words";
import { keys, type ShotCam, type ShotDef } from "../../kit/production/shots";
import { OFFICE } from "../../kit/sets/office";

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// ---------------- the voice is the clock ----------------
/** one entry per line of script.txt, with the speaker: voice_import.py works these out from the take itself */
export interface VoiceLine { role: string | null; text: string; start: number; end: number }
const RAW = rawVoice as { words: RawWord[]; lines: VoiceLine[] };

export const WORDS = wordsFromSeconds(RAW.words, FPS);
/** the reference shows 1-2 words at a time, never a sentence (references/STYLE_SHEET.md) */
export const LINES = linesFrom(WORDS, { fps: FPS, maxWords: 2, maxChars: 16 });
export const say = cueOf(WORDS);
export const VOICE_END = voiceEnd(WORDS);
/** the picture holds a beat after the last word */
export const FRAMES = VOICE_END + 34;

export const SCRIPT = RAW.lines;
/** first frame of each spoken line, straight from the take */
export const L = SCRIPT.map((l) => Math.round(l.start * FPS));
/** a cut lands a few frames BEFORE its line, so the picture is already there when the word arrives */
const B = (i: number) => L[i] - 4;

// ---------------- who is where ----------------
/** the office worker: behind his desk, buried in paper */
export const BUSY_AT: [number, number] = OFFICE.seat.at;
/** the grove: each sage on his own patch of open ground, 8.5 m apart, so a camera on one never catches the other
 *  (and the cut from Hanuman to the home is a real jump). The grove's trees all stand beyond z = -16, so the ground
 *  round the middle is clear. */
export const NARADA_AT: [number, number] = [-2.5, 0], HANUMAN_AT: [number, number] = [6, 0];

// ---------------- the camera ----------------
const C = (pos: [number, number, number], target: [number, number, number], fov: number, roll = 0): ShotCam => ({ pos, target, fov, roll });

// Hold, then burst: still for ~60 % of frames, moves peaking at 10-13 px/f (references/STYLE_SHEET.md).
//
// The chariot's canopy stands on four gold posts at x = ±0.70, z = ±0.62 (kit/sets/props_epic.ts). A camera that
// is not aimed BETWEEN the near pair puts a post straight through somebody's face, so every field camera below
// is placed so its line to the face passes inside that gap. The two-shot is taken from well back on +z for the
// same reason: from the side, Krishna simply hides Arjuna.
// Every cut is a real jump — more than 3 m of position or 20° of view — or the checker reads it as a glitch, and
// so does the eye. The roll stays within a degree across a cut.

/** OFFICE WIDE — "You think you're too busy for the Bhagavad Gita?" */
export const openWide = keys([
  { f: 0, cam: C([2.90, 2.05, 2.75], [0.10, 1.00, -1.25], 54, -1.0) },
  { f: 46, cam: C([2.55, 1.98, 2.30], [0.12, 1.02, -1.25], 52, -0.7), over: 28 },
]);
/** ARJUNA CLOSE — "I have a family to look after." */
export const arjunaSays = keys([
  { f: 0, cam: C([-0.40, 2.78, 3.90], [-0.38, 2.55, -0.12], 33, 0.4) },
  { f: 30, cam: C([-0.36, 2.76, 3.60], [-0.38, 2.56, -0.12], 31, 0.1), over: 24 },
]);
/** FIELD WIDE — "A kingdom to run. An army to lead." The armies across the horizon. */
export const fieldWide = keys([
  { f: 0, cam: C([8.40, 1.80, 10.80], [1.30, 1.70, -2.00], 48, -0.8) },
  { f: 44, cam: C([7.70, 1.74, 9.30], [1.35, 1.72, -2.00], 46, -0.4), over: 28 },
]);
/** ARJUNA MID — "That's Arjuna. Four wives. Children. A war in front of him." */
export const arjunaMid = keys([
  // a single on Arjuna, tighter than the two-shot that follows. A post BETWEEN two faces splits the frame, so
  // when both are in shot the camera goes through the gap; here Krishna is simply left out of frame instead.
  { f: 0, cam: C([1.20, 2.62, 4.90], [-0.36, 2.50, -0.12], 26, 0.5) },
  { f: 46, cam: C([1.10, 2.63, 4.76], [-0.36, 2.51, -0.12], 25, 0.2), over: 30 },
  { f: 104, cam: C([1.00, 2.64, 4.62], [-0.36, 2.52, -0.12], 24, -0.1), over: 30 },
]);
/** THE TWO OF THEM — "And he's the one Krishna gave the Gita to." */
export const twoShot = keys([
  { f: 0, cam: C([0.30, 2.98, 8.00], [0.05, 2.45, 0.00], 24, -0.4) },
  { f: 34, cam: C([0.38, 2.95, 7.60], [0.05, 2.46, 0.00], 23, -0.1), over: 28 },
]);

// ---- the grove: the two who did NOT get the Gita, shown at last (§13 point 2) ----
// Each opens on the whole figure (the veena, the tail and the mace only read wide) and then pushes in to the face
// on the second half of his line, so the name lands on the figure and the description lands on the face.
const fullOf = (at: [number, number], side: number, fov: number): ShotCam =>
  C([at[0] + side * 1.1, 1.20, at[1] + 4.6], [at[0] + side * 0.12, 0.95, at[1]], fov, 0);
const faceOf = (at: [number, number], side: number, fov: number): ShotCam =>
  C([at[0] + side * 0.6, 1.41, at[1] + 2.85], [at[0], 1.43, at[1]], fov, 0);
/** NARADA — "Not Narada, a lifelong celibate." */
export const naradaShot = keys([
  { f: 0, cam: fullOf(NARADA_AT, 1, 31) },
  { f: 34, cam: faceOf(NARADA_AT, 1, 24), over: 30 },
  { f: 80, cam: faceOf(NARADA_AT, 0.85, 23), over: 40 },
]);
/** HANUMAN — "Not Hanuman, who renounced the world." The other side of the grove, the other way round. */
export const hanumanShot = keys([
  { f: 0, cam: fullOf(HANUMAN_AT, -1, 31) },
  { f: 34, cam: faceOf(HANUMAN_AT, -1, 24), over: 30 },
  { f: 80, cam: faceOf(HANUMAN_AT, -0.85, 23), over: 40 },
]);

// ---- the home: the stressed family man, today (§13 point 1) ----
// The office worker again, now at his own table, with his wife standing over his shoulder. He sits at HOME.seat
// facing +z, so every home camera is on the +z side of the table.
/** HOME, THE TWO OF THEM — "So why a stressed family man, …" */
export const homeStressed = keys([
  // from his right (the -x side), so the cut to Arjuna's face on the field is a real change of angle
  { f: 0, cam: C([-0.55, 1.30, 1.95], [0.58, 1.12, -0.50], 40, -0.6) },
  { f: 30, cam: C([-0.45, 1.27, 1.62], [0.58, 1.13, -0.50], 38, -0.2), over: 26 },
]);
/** ARJUNA'S FACE — "… in the middle of a crisis?" The same question, answered on the field: the grief, close. */
export const crisis = keys([
  { f: 0, cam: C([0.12, 2.72, 2.20], [-0.38, 2.57, -0.12], 27, 0.4) },
  { f: 30, cam: C([-0.10, 2.66, 1.60], [-0.39, 2.58, -0.12], 25, 0.0), over: 26 },
]);
/** OFFICE — "Teach a monk in the Himalayas, and we'd all have an excuse." Back to whose excuse it is. */
export const excuseWide = keys([
  { f: 0, cam: C([2.90, 2.00, 2.60], [0.10, 1.02, -1.25], 52, 0.6) },
  { f: 46, cam: C([2.60, 1.96, 2.25], [0.11, 1.03, -1.25], 51, 0.3), over: 30 },
  { f: 104, cam: C([2.30, 1.92, 1.95], [0.12, 1.04, -1.25], 50, 0.0), over: 30 },
]);
/** OFFICE REVERSE — "This is only for monks. I'm too busy. My life is too worldly."
 *  Across the desk to the other side: the excuses are his, so the camera gets in front of him. */
export const excuseClose = keys([
  { f: 0, cam: C([-1.90, 1.62, 0.95], [0.22, 1.20, -1.58], 38, -0.4) },
  { f: 44, cam: C([-1.75, 1.60, 0.78], [0.22, 1.21, -1.58], 37, -0.2), over: 30 },
  { f: 100, cam: C([-1.60, 1.58, 0.60], [0.22, 1.22, -1.58], 36, 0.0), over: 30 },
]);
/** KRISHNA CHOOSES — "So Krishna chose a man with …" Both of them, through the gap between the near posts: his
 *  right hand comes off the reins towards Arjuna on "chose" (acting.ts). */
export const krishnaChose = keys([
  { f: 0, cam: C([1.60, 2.95, 5.40], [0.05, 2.55, 0.00], 27, 0.3) },
  { f: 24, cam: C([1.50, 2.93, 5.00], [0.06, 2.57, 0.00], 26, 0.0), over: 20 },
]);

// ---- the montage: "a family, a kingdom and a war" — three worlds, one word each, hard cuts (§13 point 3) ----
/** a family: the home, wide, the two of them */
export const montFamily = keys([
  // from the -x side: the cut in from Krishna (on the +x side of the chariot) turns the view right round
  { f: 0, cam: C([-1.40, 1.65, 2.70], [0.55, 1.05, -0.60], 52, -0.8) },
  { f: 20, cam: C([-1.20, 1.60, 2.25], [0.56, 1.06, -0.60], 49, -0.3), over: 18 },
]);
/** a kingdom: the field and the armies, wide, a fast push */
export const montKingdom = keys([
  { f: 0, cam: C([9.40, 1.95, 11.80], [1.30, 1.70, -2.00], 50, 0.8) },
  { f: 20, cam: C([8.90, 1.90, 10.95], [1.32, 1.71, -2.00], 48, 0.3), over: 18 },
]);
/** a war: from behind the chariot towards the other army, into the sun */
export const montWar = keys([
  { f: 0, cam: C([-1.50, 2.00, -7.50], [-2.20, 1.70, 6.00], 50, 0.6) },
  { f: 24, cam: C([-1.35, 1.96, -6.80], [-2.20, 1.70, 6.00], 47, 0.2), over: 22 },
]);

/** KRISHNA — "The Gita was never meant …" */
export const krishnaAnswer = keys([
  { f: 0, cam: C([3.60, 2.85, 2.55], [0.45, 2.78, 0.08], 33, 0.3) },
  { f: 20, cam: C([3.44, 2.84, 2.34], [0.45, 2.79, 0.08], 32, 0.1), over: 16 },
]);
/** KRISHNA CLOSE — "… to pull you out of your life."
 *  A glide, not a cut: the answer should not be interrupted, the camera just keeps coming. */
export const krishnaClose = keys([
  { f: 0, cam: C([3.10, 2.88, 1.60], [0.45, 2.84, 0.10], 29, -0.1) },
  { f: 20, cam: C([2.98, 2.88, 1.40], [0.45, 2.85, 0.10], 28, 0.1), over: 22 },
]);
/** THE FIELD, WIDE — "It was spoken in the middle of one." The two of them between the armies. */
export const middleOfOne = keys([
  { f: 0, cam: C([7.80, 2.60, 9.60], [0.60, 2.20, -0.60], 46, 0.4) },
  { f: 40, cam: C([7.20, 2.54, 8.60], [0.62, 2.22, -0.60], 44, 0.1), over: 26 },
]);
/** 14 · OFFICE, OUT — "So, are you still too busy?" He looks up. */
export const askBack = keys([
  { f: 0, cam: C([2.10, 1.60, 1.10], [0.18, 1.18, -1.50], 44, -0.5) },
  { f: 38, cam: C([1.85, 1.56, 0.82], [0.18, 1.20, -1.52], 42, -0.1), over: 28 },
]);

// ---------------- the edit ----------------
// Cuts inside a line land on a word (say), a few frames early, like the line cuts (B).
/** "in the middle of a crisis": the home question is answered on the field */
const CRISIS_CUT = say("in", 2) - 4;
/** the montage: one shot per word, each at least 24 f (sequence_check's floor) */
const M_FAMILY = say("family", 3) - 8, M_KINGDOM = say("kingdom", 2) - 8, M_WAR = say("war", 2) - 1;
/** the answer glides in on "pull" */
const PULL = say("pull") - 6;

const WHITE = "#fff6e8", FLASH = "#ffffff", DAWN = "#f4f1dc", DUSK = "#2a1d14";

// 19 shots, 17 camera jumps in 43.8 s (plus the glide): about 23 a minute, inside the reference range (9-25) and near
// the ~22 §13 asks for, against 18 a minute in the first cut. Transitions now mean something: a warm white dip between the two main worlds, a dawn-coloured dip into
// the grove, a 6-frame white flash into the home, a dark dip after the crisis, hard cuts inside a world and across
// the montage, and the one glide for Krishna's answer.
export const SHOTS: ShotDef[] = [
  { id: "open", set: "office", from: 0, to: B(1), cam: openWide, note: "the office: he is too busy" },
  { id: "arjuna-says", set: "field", from: B(1), to: B(2), cam: arjunaSays, enter: { t: "dip", frames: 12, color: WHITE }, note: "\"I have a family to look after\"" },
  { id: "field-wide", set: "field", from: B(2), to: B(3), cam: fieldWide, enter: { t: "cut" }, note: "a kingdom, an army" },
  { id: "arjuna-mid", set: "field", from: B(3), to: B(4), cam: arjunaMid, enter: { t: "cut" }, note: "that's Arjuna" },
  { id: "two", set: "field", from: B(4), to: B(5), cam: twoShot, enter: { t: "cut" }, note: "and he's the one Krishna gave it to" },
  { id: "narada", set: "grove", from: B(5), to: B(6), cam: naradaShot, enter: { t: "dip", frames: 10, color: DAWN }, note: "not Narada (draft design)" },
  { id: "hanuman", set: "grove", from: B(6), to: B(7), cam: hanumanShot, enter: { t: "cut" }, note: "not Hanuman (draft design)" },
  { id: "home-stressed", set: "home", from: B(7), to: CRISIS_CUT, cam: homeStressed, enter: { t: "dip", frames: 6, color: FLASH }, note: "why a stressed family man" },
  { id: "crisis", set: "field", from: CRISIS_CUT, to: B(8), cam: crisis, enter: { t: "cut" }, note: "in the middle of a crisis" },
  { id: "excuse-wide", set: "office", from: B(8), to: B(9), cam: excuseWide, enter: { t: "dip", frames: 12, color: DUSK }, note: "whose excuse it really is" },
  { id: "excuse-close", set: "office", from: B(9), to: B(10), cam: excuseClose, enter: { t: "cut" }, note: "the excuses, said out loud" },
  { id: "krishna-chose", set: "field", from: B(10), to: M_FAMILY, cam: krishnaChose, enter: { t: "dip", frames: 12, color: WHITE }, note: "so Krishna chose him" },
  { id: "mont-family", set: "home", from: M_FAMILY, to: M_KINGDOM, cam: montFamily, enter: { t: "cut" }, note: "a family" },
  { id: "mont-kingdom", set: "field", from: M_KINGDOM, to: M_WAR, cam: montKingdom, enter: { t: "cut" }, note: "a kingdom" },
  { id: "mont-war", set: "field", from: M_WAR, to: B(11), cam: montWar, enter: { t: "cut" }, note: "and a war" },
  { id: "krishna-answer", set: "field", from: B(11), to: PULL, cam: krishnaAnswer, enter: { t: "cut" }, note: "the Gita was never meant" },
  { id: "krishna-close", set: "field", from: PULL, to: B(12), cam: krishnaClose, enter: { t: "glide", frames: 14 }, note: "to pull you out of your life" },
  { id: "middle", set: "field", from: B(12), to: B(13), cam: middleOfOne, enter: { t: "cut" }, note: "spoken in the middle of one" },
  { id: "ask-back", set: "office", from: B(13), to: FRAMES, cam: askBack, enter: { t: "dip", frames: 12, color: WHITE }, note: "are you still too busy?" },
];

/** every shot start the camera really jumps at: a hard cut AND a dip (the fade hides it, the checker still sees
 *  it). A glide is the one change the camera makes without a jump. */
/** the cuts inside lines, for the sound cues */
export const EDIT = { crisisCut: CRISIS_CUT, family: M_FAMILY, kingdom: M_KINGDOM, war: M_WAR, pull: PULL };

export const JUMPS = SHOTS.filter((s) => s.enter && s.enter.t !== "glide").map((s) => s.from);

// ---------------- beats the acting hangs on ----------------
export const BEATS = {
  arjunaSpeaks: L[1],
  reveal: L[4],          // "And he's the one Krishna gave the Gita to." — the music turns here
  crisis: L[7],
  excuses: L[9],
  chose: L[10],
  lookUp: L[13],         // the worker lifts his head on the last line
  family: M_FAMILY,      // the montage's home shot: the family man looks up at his wife
};
