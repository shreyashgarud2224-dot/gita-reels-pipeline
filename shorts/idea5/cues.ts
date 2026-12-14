// IDEA 5 · SOUND CUES: every time comes from the animation, not from a stopwatch.
//   npm run cues:idea5   → writes shorts/idea5/audio/cues.json for audio/sound.py
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { breakCues, cueGaps, cueList, type Cue } from "../../kit/production/cues";
import { sequence } from "../../kit/production/sequence";
import { BEATS, EDIT, FPS, FRAMES, L, SHOTS } from "./layout";

const SEQ = sequence(SHOTS);

const CUES: Cue[] = cueList([
  // ---- the music carries the argument: the problem is tense, the answer is not ----
  { f: 0, music: "tension", note: "the hook: too busy" },
  { f: BEATS.reveal, music: "calm", note: "the turn: and he's the one Krishna gave it to" },

  // ---- the room changes with the picture: four worlds (the 25-frame home shot in the montage keeps the field's air) ----
  { f: 0, ambience: "office", note: "strip lights, a far keyboard" },
  { f: L[1] - 4, ambience: "battlefield", note: "wind, a far army" },
  { f: L[5] - 4, ambience: "night_crickets", note: "the grove: crickets and a breath of wind (no dawn-birds bed in the library yet)" },
  { f: L[7] - 4, ambience: "home_kitchen", note: "the home: the fan, the fridge, traffic far off" },
  { f: EDIT.crisisCut, ambience: "battlefield", note: "the crisis, on the field" },
  { f: BEATS.excuses - 126, ambience: "office", note: "back indoors" },
  { f: BEATS.chose - 4, ambience: "battlefield" },
  { f: BEATS.lookUp - 4, ambience: "office" },

  // ---- the office ----
  // the clock runs under the whole opening: it is what "too busy" sounds like
  { f: 0, sfx: "clock ticking loop", db: -22, max: (L[1] - 10) / FPS, note: "time running out" },
  { f: 12, sfx: "page turn", db: -17, note: "another sheet off the pile" },
  { f: BEATS.excuses - 20, sfx: "keyboard", db: -21, max: 2.4, note: "still working through it" },
  { f: BEATS.lookUp + 6, sfx: "cloth", db: -19, note: "he sits up" },

  // ---- the field ----
  { f: L[2] + 4, sfx: "conch", db: -15, note: "the army he has to lead" },
  { f: L[2] + 26, sfx: "war drum", db: -18, note: "under the wide" },
  { f: L[3] + 10, sfx: "war drum", db: -20, seed: 1, note: "distant, keeps the field alive" },

  // ---- the grove and the home ----
  { f: L[5] + 2, sfx: "temple bell", db: -24, seed: 2, note: "far off: the grove is a holy place" },
  { f: L[7] + 6, sfx: "phone buzz", db: -20, note: "the family man's phone, on the table" },
  { f: L[7] + 30, sfx: "clink", db: -23, note: "a steel tumbler set down" },

  // ---- the two turns of the argument ----
  { f: BEATS.reveal, sfx: "shimmer", db: -16, note: "Krishna gave it to HIM" },
  { f: EDIT.crisisCut + 2, sfx: "thud", db: -17, note: "the crisis lands, on Arjuna's face" },
  { f: BEATS.chose, sfx: "temple bell", db: -17, note: "so Krishna chose him" },

  // ---- quiet detail, so the field is never silent for long ----
  // ---- the montage: one hit per world ----
  { f: EDIT.kingdom + 1, sfx: "conch", db: -19, seed: 1, note: "a kingdom" },
  { f: EDIT.war + 1, sfx: "war drum", db: -16, seed: 2, note: "and a war" },
  { f: L[6] + 24, sfx: "cloth", db: -22, seed: 2, note: "Hanuman's hand settles at his chest" },
  { f: BEATS.chose + 58, sfx: "cloth", db: -22, seed: 4, note: "Arjuna straightens up" },
  { f: L[11] + 10, sfx: "cloth", db: -22, seed: 3, note: "the reins move" },
  { f: L[12] + 16, sfx: "war drum", db: -21, seed: 1, note: "the armies are still there" },

  // every dip to white gets a soft whoosh; the hard cuts stay dry, as the reference grammar does
  ...breakCues(SEQ, { dip: "whoosh soft" }),
]);

const out = join(process.cwd(), "shorts", "idea5", "audio", "cues.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(CUES, null, 1) + "\n");

const gaps = cueGaps(CUES, FRAMES, FPS);
console.log(`${out}: ${CUES.length} cues over ${(FRAMES / FPS).toFixed(1)} s`);
for (const c of CUES)
  console.log(`  f${String(c.f).padStart(4)}  ${c.music ? "music  → " + c.music : c.ambience ? "room   → " + c.ambience : `${c.sfx ?? c.file}  ${c.db ?? -9} LU`}${c.note ? "   · " + c.note : ""}`);
if (gaps.length) {
  console.log(`\n${gaps.length} stretch(es) over 4 s with no effect — sound.py will warn about these:`);
  for (const g of gaps) console.log(`  f${g.from}-${g.to}  ${g.seconds} s`);
} else console.log("\nno silent stretch over 4 s");
