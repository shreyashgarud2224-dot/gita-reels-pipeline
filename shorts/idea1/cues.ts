// IDEA 1 · SOUND CUES: every time comes from the animation, not from a stopwatch.
//   npm run cues:idea1   → writes shorts/idea1/audio/cues.json for audio/sound.py
// The comic half is busy with little hits (pops, a phone, a stamp); the serious half thins out to bells and air.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { breakCues, cueGaps, cueList, type Cue } from "../../kit/production/cues";
import { sequence } from "../../kit/production/sequence";
import { BEATS, EDIT, FPS, FRAMES, L, SHOTS, shotById } from "./layout";

const SEQ = sequence(SHOTS);
const at = (id: string) => shotById(id).from;

/** the sets in this short and the room each one sounds like */
const ROOM: Record<string, string> = { home: "home_kitchen", office: "office", grove: "night_crickets", field: "battlefield" };
const rooms: Cue[] = SHOTS.filter((s, i) => i === 0 || SHOTS[i - 1].set !== s.set).map((s) => ({ f: s.from, ambience: ROOM[s.set], note: s.set }));

/** the new transitions each get their own sound: whips and zooms a fast whoosh, wipes a soft one, irises a riser */
const fxCues: Cue[] = SHOTS.filter((s) => s.enter && ["whip", "zoom", "wipe", "iris"].includes(s.enter.t)).map((s, i) => {
  const t = s.enter!.t;
  if (t === "iris") return { f: s.from - 14, sfx: "riser", db: -16, seed: i, note: `iris into ${s.id}` };
  if (t === "wipe") return { f: s.from - 6, sfx: "whoosh soft", db: -14, seed: i, note: `wipe into ${s.id}` };
  return { f: s.from - 4, sfx: "whoosh fast", db: -13, seed: i, note: `${t} into ${s.id}` };
});

const CUES: Cue[] = cueList([
  // ---- the music: playful, then tense when it doesn't come, then calm at the Law of Love, rising at the end ----
  { f: 0, music: "tanpura", note: "the hook: manifesting" },
  { f: BEATS.turnSerious, music: "tension", note: "six months later" },
  { f: BEATS.love, music: "calm", note: "the Law of Love" },
  { f: FRAMES - 360, music: "rise", note: "the full map" },

  ...rooms,
  ...fxCues,

  // ---- the vision board ----
  { f: EDIT.house, sfx: "pop", db: -12, seed: 0, note: "BIG HOUSE sticker" },
  { f: EDIT.car, sfx: "pop", db: -12, seed: 1, note: "FAST CAR sticker" },
  { f: EDIT.job, sfx: "pop", db: -12, seed: 2, note: "DREAM JOB sticker" },
  { f: EDIT.punch + 2, sfx: "shimmer", db: -16, note: "I am manifesting!" },

  // ---- six months later ----
  { f: at("six-months") + 4, sfx: "clock ticking loop", db: -22, max: 2.0, note: "time passing" },
  { f: at("on-read") + 4, sfx: "notification", db: -16, note: "the phone opens" },
  { f: L[2] + 32, sfx: "click", db: -17, note: "message sent" },
  { f: L[2] + 50, sfx: "pop", db: -19, seed: 3, note: "Seen" },
  { f: at("visualized") + 10, sfx: "page turn", db: -19, note: "his desk" },
  { f: at("didnt-come") + 16, sfx: "thud", db: -20, note: "...nothing" },

  // ---- the map ----
  { f: at("map-half") + 6, sfx: "boom", db: -14, note: "the map appears" },
  { f: EDIT.fullMap, sfx: "shimmer", db: -15, seed: 1, note: "the full map" },
  { f: at("level-one") + 4, sfx: "pop", db: -16, seed: 4, note: "LEVEL 1" },
  { f: at("level-one") + 20, sfx: "pop", db: -20, seed: 5, note: "wishes floating up" },
  { f: at("my-car") + 8, sfx: "click", db: -16, seed: 1, note: "empty parking" },
  { f: at("level-two") + 6, sfx: "pop", db: -16, seed: 6, note: "LEVEL 2" },
  { f: at("gears") + 2, sfx: "clock ticking loop", db: -18, seed: 1, max: (shotById("gears").to - at("gears")) / FPS, note: "the gears of karma" },
  { f: at("want-now") + 6, sfx: "riser", db: -20, seed: 1, note: "the want meter climbs" },
  { f: at("never-comes") + 20, sfx: "keyboard", db: -22, max: 1.6, note: "working for it" },
  { f: at("friend") + 6, sfx: "pop", db: -15, seed: 7, note: "good things raining on him" },
  { f: at("friend") + 16, sfx: "pop", db: -15, seed: 8 },
  { f: at("friend") + 26, sfx: "pop", db: -15, seed: 9 },
  { f: EDIT.karmaStamp, sfx: "table slam", db: -11, note: "the KARMA stamp" },
  { f: L[11] + 12, sfx: "thud", db: -15, seed: 1, note: "head on the table: so unfair" },

  // ---- the Law of Love ----
  { f: at("level-love") + 8, sfx: "temple bell", db: -15, note: "level three lights up" },
  { f: at("krishna") + 6, sfx: "shimmer", db: -18, seed: 2, note: "Krishna" },
  { f: EDIT.override, sfx: "shimmer", db: -15, seed: 3, note: "He can override even your karma" },
  { f: BEATS.giveHand, sfx: "cloth", db: -21, note: "Krishna's hand opens" },
  { f: at("remove") + 20, sfx: "temple bell", db: -21, seed: 1, note: "Arjuna's face lifts" },
  { f: at("stop") + 6, sfx: "pop", db: -18, seed: 10, note: "the crossed-out megaphone" },
  { f: at("act") + 4, sfx: "pop", db: -19, seed: 11, note: "ACT" },
  { f: at("offer") + 4, sfx: "temple bell", db: -18, seed: 2, note: "the lamp at the shrine" },
  { f: at("let-love") + 6, sfx: "shimmer", db: -17, seed: 4, note: "let Love decide" },
  { f: EDIT.secret, sfx: "pop", db: -15, seed: 12, note: "THE SECRET sticker" },
  { f: EDIT.otherTwo + 6, sfx: "boom", db: -15, seed: 1, note: "LEVEL 1 OF 3" },

  // every dip gets a soft whoosh, as in idea 5
  ...breakCues(SEQ, { dip: "whoosh soft" }),
]);

const out = join(process.cwd(), "shorts", "idea1", "audio", "cues.json");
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
