// TESTBED · LAYOUT: every number of this short in one place — marks on the floor, the furniture, the beats taken
// from the voice, and the camera of each shot. The scene reads it to place things; `checks.ts` reads the SAME
// numbers to measure the edit without rendering it.
//
// Space: metres. x to the right, z towards the camera, y up from the floor; the middle of the room is [0, 0, 0].
// Characters work in D (head widths): 1 D = D_SCALE m.

import rawWords from "./voice/words.json";
import { cueOf, linesFrom, voiceEnd, wordsFromSeconds, type RawWord } from "../../kit/production/words";
import { creep, keys, push, type ShotCam, type ShotDef } from "../../kit/production/shots";

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
/** 1 D = 0.5 m: a standing character is ~3.3 D = 1.65 m */
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// ---------------- the voice is the clock ----------------
export const WORDS = wordsFromSeconds((rawWords as { words: RawWord[] }).words, FPS);
// the reference shows 1-2 words at a time, never a sentence (references/STYLE_SHEET.md)
export const LINES = linesFrom(WORDS, { fps: FPS, maxWords: 2, maxChars: 16 });
export const say = cueOf(WORDS);
export const VOICE_END = voiceEnd(WORDS);
/** the picture holds a beat after the last word */
export const FRAMES = VOICE_END + 30;

// ---------------- the room ----------------
export const ROOM = { w: 5.2, d: 4.4, h: 2.9 };
/** The KEY window, on the LEFT wall. A window on the wall a character faces back-lights them and they come out as a
 *  flat silhouette; a side window keys them and throws the light pool across the floor into frame. */
export const WINDOW = { at: -0.35, w: 1.85, h: 1.5, sill: 0.9 };
/** a second, smaller window on the back wall: bright background, not the key */
export const WINDOW_BACK = { at: -0.95, w: 1.15, h: 1.35, sill: 1.0 };
export const DOOR = { at: 0.55, w: 0.95, h: 2.05 };
/** the desk the student stands at: centre of its top */
export const DESK = { at: [0.25, -1.15] as [number, number], w: 1.35, d: 0.68, h: 0.95 };

// ---------------- marks on the floor (m) ----------------
export const STUDENT_AT: [number, number] = [0.2, -1.85];
export const FRIEND_FROM: [number, number] = [2.25, 0.95];
export const FRIEND_TO: [number, number] = [1.35, -0.95];

// ---------------- beats, every one taken from a word ----------------
export const BEATS = {
  slump: say("page", 2),            // "every morning the page won"
  friendWalks: say("His"),          // the friend comes in on "His friend asked him"
  friendTalks: [say("what"), say("was") + 10] as [number, number],
  studentAnswers: [say("He", 2), say("ready") + 12] as [number, number],
  turn: say("You"),                 // the pivot: "You see, …"
  lift: say("arrives"),             // he looks up
  decide: say("stopped"),
};

// ---------------- the camera, one function per shot ----------------
const C = (pos: [number, number, number], target: [number, number, number], fov: number, roll = 0): ShotCam => ({ pos, target, fov, roll });

// The camera checker measures a CUT as a real jump (> 3 m of position or > 20° of view). Two shots that sit close
// together do not read as a cut, they read as a glitch — so the cut shots below are deliberately far apart, and the
// roll matches on both sides of every cut (a roll that jumps more than 2°/f is flagged).

// Hold, then burst. Measured on the reference: still for ~60 % of frames, and moves peak at 10-13 px/f with the
// speed highest on the FIRST frame of the move (references/STYLE_SHEET.md). Frames below are shot-local.

/** 1 · WIDE (166 f): the room, the window, him small at the desk. Three bursts, holding in between. */
export const wideCam = keys([
  { f: 0, cam: C([2.25, 2.05, 2.05], [0.10, 1.00, -1.50], 53, -1.1) },
  { f: 50, cam: C([2.16, 1.98, 1.62], [0.12, 1.00, -1.50], 51, -1.0), over: 28 },
  { f: 104, cam: C([1.62, 1.93, 1.60], [0.17, 1.01, -1.50], 50, -0.8), over: 28 },
  { f: 158, cam: C([1.52, 1.82, 1.14], [0.15, 1.02, -1.50], 48, -0.5), over: 28 },
]);
/** 2 · CLOSE (80 f): cut to the other side of the desk. Two bursts in on his face. */
export const closeCam = keys([
  { f: 0, cam: C([-1.30, 1.60, -0.30], [0.20, 1.40, -1.82], 45, -0.5) },
  { f: 38, cam: C([-1.34, 1.58, -0.24], [0.20, 1.40, -1.82], 43, 0.1), over: 24 },
  { f: 76, cam: C([-1.02, 1.55, -0.58], [0.21, 1.39, -1.82], 42, 0.6), over: 24 },
]);
/** 3 · TWO-SHOT (91 f): cut back across the room as the friend arrives. Two bursts to settle the frame. */
export const twoCam = keys([
  { f: 0, cam: C([2.00, 1.80, 1.35], [0.80, 1.28, -1.35], 48, 0.6) },
  { f: 44, cam: C([2.08, 1.76, 1.02], [0.78, 1.29, -1.36], 46, 0.1), over: 28 },
  { f: 88, cam: C([1.58, 1.72, 0.80], [0.76, 1.30, -1.38], 45, -0.4), over: 28 },
]);
/** 4 · PUSH (196 f): glides out of the two-shot, then three bursts onto him alone as the pivot lands. */
export const pushCam = keys([
  { f: 0, cam: C([1.52, 1.70, 0.72], [0.52, 1.34, -1.52], 46, -0.4) },
  { f: 56, cam: C([1.66, 1.66, 0.46], [0.46, 1.37, -1.58], 45, -0.2), over: 30 },
  { f: 118, cam: C([1.08, 1.62, 0.30], [0.31, 1.41, -1.68], 43, 0.2), over: 30 },
  { f: 182, cam: C([1.00, 1.58, 0.10], [0.22, 1.44, -1.76], 42, 0.5), over: 30 },
]);
/** 5 · OUT (87 f): after the dip, back wide, two bursts to settle. */
export const outCam = keys([
  { f: 0, cam: C([2.20, 2.02, 2.15], [0.35, 1.08, -1.45], 53, 0.5) },
  { f: 42, cam: C([1.74, 1.96, 1.96], [0.34, 1.07, -1.46], 51, 0.2), over: 26 },
  { f: 84, cam: C([1.62, 1.90, 1.42], [0.30, 1.06, -1.48], 50, -0.2), over: 26 },
]);

export const SHOTS: ShotDef[] = [
  { id: "wide", set: "study", from: 0, to: BEATS.friendWalks - 36, cam: wideCam, note: "establish the room and the window pool" },
  { id: "close", set: "study", from: BEATS.friendWalks - 36, to: BEATS.friendWalks + 44, cam: closeCam, enter: { t: "cut" }, note: "his face over the page" },
  { id: "two", set: "study", from: BEATS.friendWalks + 44, to: BEATS.turn, cam: twoCam, enter: { t: "cut" }, note: "the friend asks, he answers" },
  { id: "push", set: "study", from: BEATS.turn, to: BEATS.decide - 7, cam: pushCam, enter: { t: "glide", frames: 16 }, note: "the pivot: travel in, no cut" },
  { id: "out", set: "study", from: BEATS.decide - 7, to: FRAMES, cam: outCam, enter: { t: "dip", frames: 14, color: "#fff6e8" }, note: "he reads one line" },
];
