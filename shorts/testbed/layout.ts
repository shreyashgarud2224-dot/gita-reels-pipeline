// TESTBED · LAYOUT: every number of this short in one place — marks on the floor, the furniture, the beats taken
// from the voice, and the camera of each shot. The scene reads it to place things; `checks.ts` reads the SAME
// numbers to measure the edit without rendering it.
//
// Space: metres. x to the right, z towards the camera, y up from the floor; the middle of the room is [0, 0, 0].
// Characters work in D (head widths): 1 D = D_SCALE m.

import rawWords from "./voice/words.json";
import { cueOf, linesFrom, voiceEnd, wordsFromSeconds, type RawWord } from "../../kit/production/words";
import { creep, push, type ShotCam, type ShotDef } from "../../kit/production/shots";

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
/** 1 D = 0.5 m: a standing character is ~3.3 D = 1.65 m */
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// ---------------- the voice is the clock ----------------
export const WORDS = wordsFromSeconds((rawWords as { words: RawWord[] }).words, FPS);
export const LINES = linesFrom(WORDS, { fps: FPS, maxWords: 5, maxChars: 26 });
export const say = cueOf(WORDS);
export const VOICE_END = voiceEnd(WORDS);
/** the picture holds a beat after the last word */
export const FRAMES = VOICE_END + 30;

// ---------------- the room ----------------
export const ROOM = { w: 5.2, d: 4.4, h: 2.9 };
/** the window on the back wall: the light pool on the floor is the reason the room reads as an interior */
export const WINDOW = { at: -0.75, w: 1.6, h: 1.45, sill: 0.95 };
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

/** 1 · WIDE: the whole room from the front-right corner, the window pool on the floor, him small at the desk. */
export const wideCam = push(C([2.25, 2.05, 2.05], [0.10, 1.00, -1.50], 53, -1.1), C([1.42, 1.82, 1.15], [0.16, 1.02, -1.50], 48, -0.5));
/** 2 · CLOSE: cut to the other side of the desk, low and near: his face over the page. */
export const closeCam = push(C([-1.05, 1.50, -0.20], [0.26, 1.44, -1.80], 41, -0.5), C([-0.72, 1.46, -0.52], [0.26, 1.43, -1.80], 39, 0.6));
/** 3 · TWO-SHOT: cut back across the room; the friend has come in, both in frame, the window behind them. */
export const twoCam = push(C([2.00, 1.80, 1.35], [0.80, 1.28, -1.35], 48, 0.6), C([1.58, 1.72, 0.80], [0.76, 1.30, -1.38], 45, -0.4));
/** 4 · PUSH: glides out of the two-shot onto him alone as the pivot lands. No cut. */
export const pushCam = push(C([1.52, 1.70, 0.68], [0.58, 1.36, -1.50], 45, -0.4), C([0.88, 1.56, -0.18], [0.30, 1.44, -1.68], 39, 0.5));
/** 5 · OUT: after a dip to warm white, back wide on the room with the line read. */
export const outCam = push(C([2.20, 2.02, 2.15], [0.35, 1.08, -1.45], 53, 0.5), C([1.62, 1.90, 1.42], [0.30, 1.06, -1.48], 50, -0.2));

export const SHOTS: ShotDef[] = [
  { id: "wide", set: "study", from: 0, to: BEATS.friendWalks - 36, cam: wideCam, note: "establish the room and the window pool" },
  { id: "close", set: "study", from: BEATS.friendWalks - 36, to: BEATS.friendWalks + 44, cam: closeCam, enter: { t: "cut" }, note: "his face over the page" },
  { id: "two", set: "study", from: BEATS.friendWalks + 44, to: BEATS.turn, cam: twoCam, enter: { t: "cut" }, note: "the friend asks, he answers" },
  { id: "push", set: "study", from: BEATS.turn, to: BEATS.decide - 7, cam: pushCam, enter: { t: "glide", frames: 16 }, note: "the pivot: travel in, no cut" },
  { id: "out", set: "study", from: BEATS.decide - 7, to: FRAMES, cam: outCam, enter: { t: "dip", frames: 14, color: "#fff6e8" }, note: "he reads one line" },
];
