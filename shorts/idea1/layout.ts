// IDEA 1 (Episode 5) · "The Law of Attraction is a half-truth. Here's the full map." · LAYOUT: every number of this
// short in one place — the beats taken from the voice, where everybody stands, and the camera of each shot. The scene
// reads it to place things; `checks.ts` reads the SAME numbers to measure the edit without rendering it.
//
// Space: metres. x right, z towards the camera, y up from the floor. Characters work in D (head widths).
//
// Four worlds, all already in kit/sets, so this short builds no scenery: the HOME (the seeker and his vision board,
// the funny half), the OFFICE (wanting it with everything; the college friend who never tried), the GROVE (outdoors,
// under the open sky, where the three-level map is drawn) and the FIELD (Krishna, for the Law of Love).
// The map itself is drawn over the sky in screen space by graphics.tsx.

import rawVoice from "./voice/words.json";
import { cueOf, linesFrom, voiceEnd, wordsFromSeconds, type RawWord } from "../../kit/production/words";
import { keys, type ShotCam, type ShotDef } from "../../kit/production/shots";
import { OFFICE } from "../../kit/sets/office";
import { HOME } from "../../kit/sets/home";

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// ---------------- the voice is the clock ----------------
export interface VoiceLine { role: string | null; text: string; start: number; end: number }
const RAW = rawVoice as { words: RawWord[]; lines: VoiceLine[] };

export const WORDS = wordsFromSeconds(RAW.words, FPS);
export const LINES = linesFrom(WORDS, { fps: FPS, maxWords: 2, maxChars: 16 });
export const say = cueOf(WORDS);
export const VOICE_END = voiceEnd(WORDS);
/** the last picture (the whole map) holds a little longer than idea 5 did: it is the frame people screenshot */
export const FRAMES = VOICE_END + 45;

export const SCRIPT = RAW.lines;
if (SCRIPT.length !== 17) throw new Error(`idea1 layout: words.json has ${SCRIPT.length} lines, the script has 17 — re-run the voice import`);
/** first and last frame of each spoken line, straight from the take */
export const L = SCRIPT.map((l) => Math.round(l.start * FPS));
export const LE = SCRIPT.map((l) => Math.round(l.end * FPS));
/** a cut lands a few frames BEFORE its line, so the picture is already there when the word arrives */
const B = (i: number) => L[i] - 4;
/** the same inside a line, on a word */
const W = (word: string, nth = 1) => say(word, nth) - 4;

// ---------------- who is where ----------------
/** the seeker standing in his room: clear floor between the window wall and the table */
export const SEEK_STAND: [number, number] = [-1.15, 0.75];
/** the same man at his table (HOME.seat), at his desk (OFFICE.seat), and out under the sky in the grove */
export const SEEK_GROVE: [number, number] = [0, 0];
export { HOME, OFFICE };

// ---------------- the camera ----------------
const C = (pos: [number, number, number], target: [number, number, number], fov: number, roll = 0): ShotCam => ({ pos, target, fov, roll });
const [SX, SZ] = SEEK_STAND;

// ---- the home: the vision board ----
/** HOOK — "Dear universe. Big house. Fast car." Close and a little low: both arms up, shouting at the ceiling. */
export const hookClose = keys([
  { f: 0, cam: C([SX + 0.62, 1.40, SZ + 1.32], [SX, 1.50, SZ], 38, -1.6) },
  { f: 30, cam: C([SX + 0.56, 1.41, SZ + 1.20], [SX, 1.51, SZ], 36, -1.0), over: 22 },
]);
/** "Dream job. I am …" The whole room: the man, his arms, the stickers round him. */
export const visionWide = keys([
  { f: 0, cam: C([2.30, 1.35, 3.60], [-0.90, 1.12, 0.50], 46, 0.8) },
  { f: 24, cam: C([2.12, 1.33, 3.32], [-0.90, 1.13, 0.50], 45, 0.4), over: 20 },
]);
/** "… manifesting!" Punched in on his face, from the front. */
export const manifestPunch = keys([
  { f: 0, cam: C([SX + 0.18, 1.47, SZ + 1.05], [SX, 1.44, SZ], 31, -2.0) },
  { f: 20, cam: C([SX + 0.16, 1.47, SZ + 0.96], [SX, 1.44, SZ], 30, -1.2), over: 18 },
]);
/** "Six months later." At his table, slumped, from the right. */
export const sixMonths = keys([
  { f: 0, cam: C([2.15, 1.38, 2.55], [0.38, 1.02, -0.30], 40, 0.6) },
  { f: 30, cam: C([1.98, 1.36, 2.30], [0.38, 1.03, -0.30], 39, 0.3), over: 26 },
]);
/** "Universe? Hello? … left me on read?" Close on his face, from the front left: the phone is drawn over it. */
export const onRead = keys([
  { f: 0, cam: C([-0.35, 1.28, 1.50], [0.38, 1.22, -0.32], 31, -0.5) },
  { f: 40, cam: C([-0.28, 1.28, 1.36], [0.38, 1.22, -0.32], 30, -0.2), over: 30 },
]);
/** "Great. So where's my car?" Standing again, hands out. */
export const myCar = keys([
  { f: 0, cam: C([SX + 1.05, 1.42, SZ + 1.70], [SX, 1.30, SZ], 38, 1.2) },
  { f: 20, cam: C([SX + 0.95, 1.41, SZ + 1.55], [SX, 1.31, SZ], 37, 0.6), over: 16 },
]);
/** "… not on how badly you want it now." Fists clenched, from his other side. */
export const wantNow = keys([
  { f: 0, cam: C([SX + 1.00, 1.50, SZ + 1.50], [SX, 1.36, SZ], 36, 1.2) },
  { f: 26, cam: C([SX + 0.86, 1.49, SZ + 1.30], [SX, 1.37, SZ], 34, 0.6), over: 22 },
]);
/** "And that guy from college …" Arms folded, a long side look. */
export const sideEye = keys([
  { f: 0, cam: C([SX + 1.30, 1.52, SZ + 1.20], [SX, 1.42, SZ], 30, 0.8) },
  { f: 24, cam: C([SX + 1.18, 1.51, SZ + 1.08], [SX, 1.43, SZ], 29, 0.4), over: 18 },
]);
/** "That is so unfair." At the table: his head goes down onto it. From his right, the -x side. */
export const unfair = keys([
  { f: 0, cam: C([-0.70, 1.36, 1.95], [0.42, 0.98, -0.40], 40, -0.8) },
  { f: 16, cam: C([-0.60, 1.30, 1.70], [0.42, 0.96, -0.40], 38, -0.3), over: 14 },
]);
/** "So stop shouting at the universe." At the table, calm, hands folded. */
export const stopShouting = keys([
  { f: 0, cam: C([-0.75, 1.32, 2.20], [0.35, 1.16, -0.32], 34, -0.3) },
  { f: 30, cam: C([-0.66, 1.31, 1.96], [0.35, 1.17, -0.32], 33, 0.0), over: 26 },
]);
/** "… offer Him the results," The shrine shelf on the right wall: the lamp, the garland. */
export const offerShrine = keys([
  { f: 0, cam: C([1.62, 1.52, -0.48], [2.78, 1.46, -1.45], 36, 0.0) },
  { f: 20, cam: C([1.75, 1.51, -0.62], [2.78, 1.46, -1.45], 34, 0.0), over: 18 },
]);

// ---- the office ----
/** "You visualized it." Back at his desk, head down. */
export const visualized = keys([
  { f: 0, cam: C([2.90, 2.00, 2.60], [0.10, 1.02, -1.25], 52, 0.6) },
  { f: 30, cam: C([2.65, 1.96, 2.30], [0.11, 1.03, -1.25], 51, 0.3), over: 26 },
]);
/** "Some people want it with everything they have, and it never comes." Across the desk, close, a slow push. */
export const neverComes = keys([
  { f: 0, cam: C([-1.90, 1.62, 0.95], [0.22, 1.20, -1.58], 38, -0.4) },
  { f: 40, cam: C([-1.72, 1.60, 0.74], [0.22, 1.21, -1.58], 37, -0.2), over: 34 },
  { f: 100, cam: C([-1.58, 1.58, 0.56], [0.22, 1.22, -1.58], 36, 0.0), over: 34 },
]);
/** "… who never even tried?" The friend, leaning right back in the same chair, things raining down on him. */
export const friend = keys([
  { f: 0, cam: C([-1.45, 1.55, 0.85], [0.30, 1.18, -1.62], 44, -0.5) },
  { f: 24, cam: C([-1.30, 1.52, 0.62], [0.30, 1.19, -1.62], 42, -0.1), over: 20 },
]);
/** "Act as He instructs," At the desk again, head up now, working. */
export const actDesk = keys([
  { f: 0, cam: C([2.20, 1.55, 0.60], [0.25, 1.22, -1.60], 36, 0.4) },
  { f: 20, cam: C([2.06, 1.54, 0.45], [0.25, 1.22, -1.60], 35, 0.1), over: 16 },
]);

// ---- the grove: out under the sky ----
const [GX, GZ] = SEEK_GROVE;
/** "You trusted the universe." In front of him, low: arms open, looking up at the sky. */
export const trusted = keys([
  { f: 0, cam: C([GX + 0.90, 0.70, GZ + 3.40], [GX, 1.35, GZ], 36, 0.5) },
  { f: 24, cam: C([GX + 0.80, 0.72, GZ + 3.10], [GX, 1.36, GZ], 35, 0.2), over: 20 },
]);
/** "It didn't come." High and far: one small man on a lot of grass. */
export const didntCome = keys([
  { f: 0, cam: C([GX - 5.50, 3.20, GZ + 9.50], [GX, 0.70, GZ], 38, -0.6) },
  { f: 20, cam: C([GX - 5.70, 3.40, GZ + 9.90], [GX, 0.70, GZ], 37, -0.3), over: 24 },
]);
/** THE MAP: tilted up into the open sky, where graphics.tsx draws the three levels. A slow drift keeps it alive. */
const skyA = C([GX + 1.00, 1.60, GZ + 6.00], [GX - 0.6, 9.00, GZ - 8.00], 44, 0.0);
const skyB = C([GX + 0.70, 1.65, GZ + 5.40], [GX - 0.5, 9.20, GZ - 8.00], 43, 0.4);
const skyE = C([GX + 0.40, 1.70, GZ + 4.90], [GX - 0.4, 9.40, GZ - 8.00], 42, 0.1);
export const mapSky = keys([{ f: 0, cam: skyA }, { f: 40, cam: skyB, over: 36 }, { f: 110, cam: skyE, over: 44 }]);
/** a second sky angle for the map's close-ups, far enough round that the cut is a real jump */
const skyC = C([GX - 4.20, 1.40, GZ + 4.00], [GX + 3.5, 8.40, GZ - 9.50], 40, -0.6);
const skyD = C([GX - 4.00, 1.45, GZ + 3.60], [GX + 3.4, 8.60, GZ - 9.50], 39, -0.2);
export const mapClose = keys([{ f: 0, cam: skyC }, { f: 30, cam: skyD, over: 26 }]);
/** "Level one … you, the soul, can desire anything." Low in front of him, his wishes rising off him into the sky. */
export const levelOne = keys([
  { f: 0, cam: C([GX + 3.20, 0.50, GZ + 2.60], [GX, 2.40, GZ - 0.6], 48, 0.4) },
  { f: 40, cam: C([GX + 2.95, 0.52, GZ + 2.40], [GX, 2.42, GZ - 0.6], 47, 0.1), over: 34 },
  { f: 110, cam: C([GX + 2.70, 0.56, GZ + 2.15], [GX, 2.50, GZ - 0.6], 46, -0.2), over: 40 },
]);
/** "… and let Love decide what's best." Wide and gentle: hands folded, the morning light. */
export const letLove = keys([
  { f: 0, cam: C([GX + 3.40, 1.30, GZ + 5.40], [GX, 1.10, GZ], 34, 0.6) },
  { f: 40, cam: C([GX + 3.10, 1.28, GZ + 4.90], [GX, 1.11, GZ], 33, 0.2), over: 36 },
]);

// ---- the field: the Law of Love (cameras from idea 5, already placed clear of the canopy posts) ----
/** "The Law of Love." Krishna, close. */
export const krishnaClose = keys([
  { f: 0, cam: C([3.10, 2.88, 1.60], [0.45, 2.84, 0.10], 29, -0.1) },
  { f: 24, cam: C([2.98, 2.88, 1.40], [0.45, 2.85, 0.10], 28, 0.1), over: 22 },
]);
/** "He can give what your karma never held," The two of them; Krishna's hand opens towards Arjuna. */
export const giveTwo = keys([
  { f: 0, cam: C([1.60, 2.95, 5.40], [0.05, 2.55, 0.00], 27, 0.3) },
  { f: 24, cam: C([1.50, 2.93, 5.00], [0.06, 2.57, 0.00], 26, 0.0), over: 20 },
]);
/** "… and remove what would pull you away from Him." Arjuna's face, lifting. */
export const removeArjuna = keys([
  { f: 0, cam: C([0.12, 2.72, 2.20], [-0.38, 2.57, -0.12], 27, 0.4) },
  { f: 30, cam: C([-0.10, 2.66, 1.60], [-0.39, 2.58, -0.12], 25, 0.0), over: 26 },
]);

// ---------------- the edit ----------------
/** beats inside lines, named so acting, graphics and cues share them */
export const EDIT = {
  // line 0, the hook: the stickers pop on their words, the cut to wide lands on "Dream", the punch on "manifesting"
  house: say("house"), car: say("car"), job: say("job"),
  wide: W("dream"), punch: W("manifesting"),
  hello: say("hello"), read: say("read"),
  trusted: W("trusted"), didnt: W("didn't"),
  half: say("half"), fullMap: say("full"),
  desire: say("desire"),
  pastActions: W("what"), notNow: W("not"),
  who: W("who"),
  karmaStamp: say("karma", 2), notManifesting: say("manifesting", 2),
  lawOfLove: W("law", 4),
  override: say("override"),
  remove: W("remove"),
  act: W("act"), offer: W("offer"), letLove: W("let"),
  secret: say("secret"), otherTwo: say("other"),
};

const WARM = "#fff6e8", DAWN = "#f4f1dc", DUSK = "#2a1d14", GOLD = "#f2c14e", INK = "#1d1712", SKY_BLUE = "#2b3f6b";

// 29 shots in about a minute. Every transition says something:
//   zoom   — a punch on a big word (manifesting, level one, karma, the whole map)
//   whip   — a comic jump in time or in temper (six months later, where's my car, so unfair)
//   wipe   — UP when the map climbs a level, ACROSS for a comparison (him / the friend who never tried)
//   iris   — the eye closing on the old idea and opening on the map; gold for the Law of Love
//   dip    — warm or dark, between the serious beats
//   cut    — inside a world
export const SHOTS: ShotDef[] = [
  { id: "hook", set: "home", from: 0, to: EDIT.wide, cam: hookClose, note: "Dear universe — arms up, shouting" },
  { id: "vision", set: "home", from: EDIT.wide, to: EDIT.punch, cam: visionWide, enter: { t: "cut" }, note: "the vision board round him" },
  { id: "manifest", set: "home", from: EDIT.punch, to: B(1), cam: manifestPunch, enter: { t: "zoom", frames: 10 }, note: "I am manifesting!" },
  { id: "six-months", set: "home", from: B(1), to: B(2), cam: sixMonths, enter: { t: "whip", frames: 12, dir: 1 }, note: "six months later" },
  { id: "on-read", set: "home", from: B(2), to: B(3), cam: onRead, enter: { t: "cut" }, note: "left on read" },
  { id: "visualized", set: "office", from: B(3), to: EDIT.trusted, cam: visualized, enter: { t: "wipe", frames: 12, color: INK, dir: "left" }, note: "you visualized it" },
  { id: "trusted", set: "grove", from: EDIT.trusted, to: EDIT.didnt, cam: trusted, enter: { t: "cut" }, note: "you trusted the universe" },
  { id: "didnt-come", set: "grove", from: EDIT.didnt, to: B(4), cam: didntCome, enter: { t: "cut" }, note: "it didn't come" },
  { id: "map-half", set: "grove", from: B(4), to: B(5), cam: mapSky, enter: { t: "iris", frames: 16, color: INK, at: [0.5, 0.62] }, note: "only half the truth: the full map" },
  { id: "level-one", set: "grove", from: B(5), to: B(6), cam: levelOne, enter: { t: "zoom", frames: 10 }, note: "level one: you can desire anything" },
  { id: "my-car", set: "home", from: B(6), to: B(7), cam: myCar, enter: { t: "whip", frames: 12, dir: -1 }, note: "so where's my car?" },
  { id: "level-two", set: "grove", from: B(7), to: EDIT.pastActions, cam: mapSky, enter: { t: "wipe", frames: 14, color: SKY_BLUE, dir: "up" }, note: "level two: the Law of Karma" },
  { id: "gears", set: "grove", from: EDIT.pastActions, to: EDIT.notNow, cam: mapClose, enter: { t: "cut" }, note: "your past actions" },
  { id: "want-now", set: "home", from: EDIT.notNow, to: B(8), cam: wantNow, enter: { t: "cut" }, note: "not how badly you want it now" },
  { id: "never-comes", set: "office", from: B(8), to: B(9), cam: neverComes, enter: { t: "dip", frames: 12, color: DUSK }, note: "wants it with everything; never comes" },
  { id: "side-eye", set: "home", from: B(9), to: EDIT.who, cam: sideEye, enter: { t: "cut" }, note: "and that guy from college" },
  { id: "friend", set: "office", from: EDIT.who, to: B(10), cam: friend, enter: { t: "wipe", frames: 12, color: GOLD, dir: "right" }, note: "who never even tried (DRAFT design)" },
  { id: "karma-stamp", set: "grove", from: B(10), to: B(11), cam: mapClose, enter: { t: "zoom", frames: 10 }, note: "karma, not manifesting" },
  { id: "unfair", set: "home", from: B(11), to: B(12), cam: unfair, enter: { t: "whip", frames: 12, dir: 1 }, note: "so unfair" },
  { id: "level-love", set: "grove", from: B(12), to: EDIT.lawOfLove, cam: mapSky, enter: { t: "iris", frames: 16, color: GOLD, at: [0.5, 0.2] }, note: "a level above karma" },
  { id: "krishna", set: "field", from: EDIT.lawOfLove, to: B(13), cam: krishnaClose, enter: { t: "dip", frames: 10, color: WARM }, note: "the Law of Love" },
  { id: "override", set: "grove", from: B(13), to: B(14), cam: mapClose, enter: { t: "dip", frames: 10, color: WARM }, note: "He can override even your karma" },
  { id: "give", set: "field", from: B(14), to: EDIT.remove, cam: giveTwo, enter: { t: "dip", frames: 10, color: WARM }, note: "give what your karma never held" },
  { id: "remove", set: "field", from: EDIT.remove, to: B(15), cam: removeArjuna, enter: { t: "cut" }, note: "remove what pulls you away" },
  { id: "stop", set: "home", from: B(15), to: EDIT.act, cam: stopShouting, enter: { t: "dip", frames: 10, color: WARM }, note: "stop shouting at the universe" },
  { id: "act", set: "office", from: EDIT.act, to: EDIT.offer, cam: actDesk, enter: { t: "cut" }, note: "act as He instructs" },
  { id: "offer", set: "home", from: EDIT.offer, to: EDIT.letLove, cam: offerShrine, enter: { t: "cut" }, note: "offer Him the results" },
  { id: "let-love", set: "grove", from: EDIT.letLove, to: B(16), cam: letLove, enter: { t: "dip", frames: 10, color: DAWN }, note: "let Love decide" },
  { id: "full-map", set: "grove", from: B(16), to: FRAMES, cam: mapSky, enter: { t: "zoom", frames: 10 }, note: "the Secret told you level one" },
];

/** every shot start where the camera really jumps: everything but a glide (this short has none) */
export const JUMPS = SHOTS.filter((s) => s.enter && s.enter.t !== "glide").map((s) => s.from);
export const shotById = (id: string) => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`idea1: no shot "${id}"`);
  return s;
};

/** which shots each figure is in */
export const IN = {
  stand: ["hook", "vision", "manifest", "my-car", "want-now", "side-eye"],
  table: ["six-months", "on-read", "unfair", "stop"],
  desk: ["visualized", "never-comes", "act"],
  friend: ["friend"],
  grove: ["trusted", "didnt-come", "level-one", "let-love"],
  field: SHOTS.filter((s) => s.set === "field").map((s) => s.id),
};

// ---------------- beats the acting and the music hang on ----------------
export const BEATS = {
  seekerLines: SCRIPT.map((l, i) => (l.role === "SEEKER" ? [L[i], LE[i]] as [number, number] : null)).filter((x): x is [number, number] => !!x),
  turnSerious: L[1],        // "Six months later." — the music turns tense
  love: EDIT.lawOfLove,     // the Law of Love — the music turns calm
  giveHand: L[14] + 6,      // Krishna's hand opens towards Arjuna
};
