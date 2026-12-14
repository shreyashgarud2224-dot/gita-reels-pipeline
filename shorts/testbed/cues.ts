// TESTBED · SOUND CUES: every time comes from the animation code, not from a stopwatch.
//   npm run cues:testbed   → writes shorts/testbed/audio/cues.json for audio/sound.py
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { breakCues, cueGaps, cueList, stepCues, type Cue } from "../../kit/production/cues";
import { sequence } from "../../kit/production/sequence";
import { BEATS, FPS, FRAMES, SHOTS } from "./layout";
import { FRIEND_WALK } from "./acting";

const SEQ = sequence(SHOTS);

const CUES: Cue[] = cueList([
  // the music: the hook sits on the tense bed, the answer on the calm tanpura, changing on the turn
  { f: 0, music: "tension", note: "the hook" },
  { f: BEATS.turn, music: "calm", note: "the turn: \"You see, …\"" },
  { f: BEATS.turn, sfx: "shimmer", db: -17, note: "a lift under the turn" },
  // the opening lands with a sound: a clock ticking off-screen while the page wins, until he slumps
  { f: 0, sfx: "clock ticking loop", db: -21, max: BEATS.slump / FPS, note: "time running out" },
  // the friend's footsteps, taken from the same StepPlan his legs are posed from (a shoe on the room's floor)
  ...stepCues(FRIEND_WALK, { sfx: "step floor", db: -17 }),
  // the dip to white gets a soft whoosh just before it; the hard cuts get nothing (the reference grammar cuts dry)
  ...breakCues(SEQ, { dip: "whoosh soft" }),
  // the beats that have a sound in the picture
  { f: BEATS.slump, sfx: "cloth", db: -18, note: "he sinks over the page" },
  { f: BEATS.lift, sfx: "page flick", db: -15, note: "he looks up" },
  { f: BEATS.decide, sfx: "page turn", db: -13, note: "he reads one line" },
]);

// esbuild bundles this file into out/, so import.meta.url is not where the short lives: anchor on the working copy
const out = join(process.cwd(), "shorts", "testbed", "audio", "cues.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(CUES, null, 1) + "\n");

const gaps = cueGaps(CUES, FRAMES, FPS);
console.log(`${out}: ${CUES.length} cues over ${(FRAMES / FPS).toFixed(1)} s`);
for (const c of CUES)
  console.log(`  f${String(c.f).padStart(4)}  ${c.music ? "music → " + c.music : `${c.sfx ?? c.file}  ${c.db ?? -9} LU`}${c.note ? "   · " + c.note : ""}`);
if (gaps.length) {
  console.log(`\n${gaps.length} stretch(es) over 4 s with no effect — sound.py will warn about these:`);
  for (const g of gaps) console.log(`  f${g.from}-${g.to}  ${g.seconds} s`);
} else console.log("\nno silent stretch over 4 s");
