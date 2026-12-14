# What this fork adds to cartoon-shorts-kit

Upstream (WinkLore/cartoon-shorts-kit, MIT) proves **one ~10 s shot**: a set, two characters, one continuous
camera, checkers that measure contacts and the camera without rendering. It says plainly what it does not have:

> **No production layer yet:** there is no system for a whole short's shot list, transitions, beats or captions.
> **Outdoor, nautical sets only.** There is no kit for interiors, city streets or crowds.

A Reel is several shots cut to a voice, mostly indoors. So this fork adds the two missing pieces, and keeps
everything upstream already does well (the character skeleton, the ink, the light, the checkers).

## 1 · The production layer — `kit/production/`

| File | What it does |
|---|---|
| `words.ts` | The voice is the clock. Converts `voice_prep.py`'s word timings to frames, groups them into caption lines and sentences, and gives `say("word")` → the frame that word lands on. Every beat and cut in a short is written in terms of `say(...)`, so re-recording the voice re-times the edit instead of breaking it. |
| `shots.ts` | A shot: an id, a set, a frame span, and a camera that is a **pure function of the frame**. Plus `push()` and `creep()`, because a camera that holds still reads as a freeze. |
| `sequence.ts` | The shot list → a timeline. Validates it (no gaps, no overlaps, no glide between two different sets), and resolves three transitions: `cut`, `glide` (the camera travels out of one shot into the next — no cut at all, which is what the measured reference grammar does most of the time) and `dip` (a fade through a colour, the only transition that works between two different sets on one canvas). |
| `Captions.tsx` | Word-by-word captions driven by the word timings, not by hand-typed arrays. |
| `Short.tsx` | The component upstream does not have: plays a whole multi-shot short. Mounts every set, shows the active one, places the shot camera, updates the light, rebuilds only the actors that are in this shot, and lays the captions and the dip over the top. |

A short's own folder now only supplies data: `layout.ts` (numbers), `cast.ts` (styles), `acting.ts` (poses),
`world.ts` (the set), `spec.ts` (ties them together). The kit supplies all of the plumbing.

## 2 · Interiors — `kit/sets/room.ts`

`buildRoom()` makes a room with real walls, rectangular openings cut into them (windows and doors), skirting, a
dado band, frames and sills — merged into one mesh per material, and inked like the rest of the world.

`windowLight()` is the part that makes an interior read as an interior: it aims the key light in through an
opening and lays a bright quad on the floor where the sun lands.

**No downloaded assets.** Interiors use the kit's painted sky shader instead of a Poly Haven HDRI, so an interior
set needs nothing fetched.

## 3 · `checkers/sequence_check.ts`

Measures the **edit** without rendering: shot lengths, how many breaks (and whether each declared hard cut is a
real jump the camera checker can see), how far the camera travels in each shot, roll, field of view, the pace of
the voice in words per second, and whether the captions overlap, overrun the short or get too wide.

Like every checker upstream, it warns with a number and never fixes anything.

## 4 · `audio/draft_words.py`

The whole pipeline is timed to `words.json`, which normally only exists once the voice is recorded — so you could
not block out an edit first. This writes a `words.json` of the same shape from the script alone, at a chosen pace,
weighted by syllables with pauses at punctuation. Build and check the edit, then drop the real voice in.

```
python3 audio/draft_words.py shorts/<name>/script.txt --out shorts/<name>/voice/words.json --wps 3.7
```

## 5 · `shorts/testbed/`

A placeholder short that exercises all of it: 5 shots, 2 hard cuts, 1 glide, 1 dip, 2 characters, an interior set,
captions from word timings, 20 s. **Its script is a deliberately generic test story — it is not teaching content
and is not for publication.** Its only job is to prove the pipeline end to end.

```
npm run check:testbed     # 24 measurements, no render   → RESULT: PASS
npm run render:testbed    # 620 frames at 540x960
```

## 6 · `scripts/placeholder_assets.py`

Generates stand-in versions of the Poly Haven files (gradient HDR skies and a linen texture) so the pirate example
renders on a machine that cannot reach `dl.polyhaven.org`. **For testing only** — run `npm run fetch-assets` for
the real CC0 assets.

---

Upstream's licence and credits are kept unchanged in `LICENSE`, `LICENSE-mr-omi` and `NOTICE.md`.

## 7 · Sound cues from the animation — `kit/production/cues.ts`

The kit's `audio/sound.py` mixes a voice, timed effects and a music bed from a `cues.json`, but says the cue times
"come from the animation code, never typed by hand" — without giving you a way to get them out. This does that:

- `stepCues(plan)` reads the same `StepPlan` the legs are posed from, so re-timing a walk re-times its footsteps;
- `breakCues(seq)` puts a sound on every shot change straight from the sequence;
- `cueGaps()` reports stretches over 4 s with no effect before you mix, which is the warning `sound.py` gives
  you only afterwards.

```
npm run cues:testbed      # writes shorts/testbed/audio/cues.json and prints it as a spot sheet
```

## 8 · `checkers/tear_scan.py` — torn frames

Remotion's `--concurrency=2` renders frames in parallel browser tabs. A three.js canvas caught mid-redraw is
captured as two halves of two different draws: the top of the picture repeats lower down, split by a hard seam.
**Measured on the testbed short: 74 of 620 frames torn at concurrency 2, 0 at concurrency 1.** It never shows when
scrubbing in the studio, only in the rendered file.

Every `render*` script in `package.json` now uses `--concurrency=1`, `references/known_errors.md` describes it,
and `tear_scan.py` catches it. `flaw_scan.py` does not: a torn frame is not black, white, frozen or a pop.

```
npm run tear:testbed      # TEAR RESULT: PASS
```

## 9 · Voice — `audio/tts_voice.py`, `audio/take_check.py`

Two ways to get a narration, and both end in the same pair: `shorts/<n>/voice/voice.wav` + `words.json`.

**Synthetic (Piper, open source, offline).** `audio/tts_voice.py` speaks the script one line at a time and takes
the word timings **from the synthesiser itself**: Piper reports how many audio samples every phoneme took, so each
word's start and end are known to the sample. No aligner model, no network. Checked against the audio's own
energy: sentence onsets land within about a frame (±40 ms), and the audio inside the word spans is five times
louder than outside them. Output is 48 kHz, one fixed gain to −18 LUFS, true peak under −1 dBTP.

```
npm run fetch-voice -- en_US-norman-medium  # clear for commercial use; see references/VOICES.md
pip install piper-tts onnx scipy pillow    # onnx: lets Piper report its alignments
npm run voice:testbed                      # writes voice.wav AND words.json, together
npm run check:testbed                      # the edit has re-timed itself to the real delivery
npm run render:testbed && npm run mix:testbed   # → out/testbed_sound.mp4
```

**A take is a pair.** Piper's durations are random by default — one line measured 75 776, 77 312 and
79 104 samples on three runs — so a second run is a different take. `words.json` records the SHA-1 of its WAV and
`audio/take_check.py` (first step of `mix:<short>`) refuses to lay a voice over a picture timed from another take.
`--steady` switches the duration noise off: identical timings every run, flatter delivery.

**Licence — read `references/VOICES.md` before publishing.** All 31 English Piper voices checked: what decides it
is the licence of the voice's recordings AND the voice it was fine-tuned from. Six are clear in any copy
(norman, john, kristin, cori-high, ljspeech-high; libritts-high with credit). **`norman` is the default narrator**
(chosen 2026-12-14) and `voice:testbed` uses it.
Eight more, including `arctic` speaker `ksp` (Indian English), are clear only in the November 2026 retrain on
huggingface.co. `ryan` and `lessac`, used in the first voice test, are not cleared for commercial use.

For ksp: put the retrained `en_US-arctic-medium.onnx` + `.onnx.json` in `voices/en_US-arctic-medium/` (download
them by hand where huggingface.co is blocked, then check the build — VOICES.md says how), and run
`npm run voice:testbed:ksp` instead of `voice:testbed`. The CMU licence's conditions (keep the copyright notice,
mark changes, keep the authors' names) attach to the voice files; keep `voices/en_US-arctic-medium/MODEL_CARD` with them.

**A voice from outside the pipeline — `audio/voice_import.py`.** Piper gives word timings free; Chatterbox, most
diffusion TTS and a human in a room give none. This brings such a take in: it resamples to 48 kHz, lays one gain
to −18 LUFS with the peak under −1 dBTP, splits the take into its lines, times the words, and writes words.json
with the WAV's SHA-1 so `take_check.py` still pairs them.

**The script stays the truth.** The transcriber only says WHEN a word was spoken, never WHAT it was: every word
in words.json is a word you wrote, spelled as you wrote it, so `say("Arjuna")` keeps working even when the model
hears "Arjun". Words it missed are timed by syllables across the gap their matched neighbours leave, and the run
reports how many words were timed by the model rather than guessed.

A take built by concatenation splits exactly: `narrate.py` pads between lines with digital silence, so the joins
are found to the sample — but it pads after the LAST line too, and that tail gap is exactly as long as the real
joins, so silence touching either end of the take is never counted as a join. A line may name its speaker
(`NARRATOR:`, `ARJUNA:`); the name is not spoken, and each line's role and times are kept under `"lines"`.

```
python audio/voice_import.py take.wav --script script.txt \
    --wav shorts/<n>/voice/voice.wav --words shorts/<n>/voice/words.json
# --timing even spreads each line's words by syllable count: no model, rough, enough to block out an edit
```

`--timing whisper` (the default) needs `pip install faster-whisper`, whose model comes from huggingface.co — so
that step runs on your own machine, not in the cloud container.

**Two traps in faster-whisper, both silent** — each one hands you a plausible words.json that is simply wrong,
and both were hit on the first real take:

- **It reads a raw array as 16 kHz whatever it actually is.** Given our 48 kHz take it heard a voice three times
  slower and well over an octave down, transcribed gibberish, and reported every time ×3. It matched 14 of 131
  words and the rest were quietly filled in by syllables. `whisper_words()` resamples to 16 kHz first.
- **`initial_prompt` is not a hint about the words**, it is text pretended to have come just before the audio.
  Priming it with the script made it skip the first 14 seconds as though already spoken: 91 words instead of 131.
  It is off by default; `--prompt` turns it on.

Measured on the 131-word idea 5 take once both were fixed: **122 of 131 words timed from the audio**, the other
nine spread by syllables inside their own line, all 14 lines found, no overlapping words. Always read the
"N/M words timed by the transcriber" line — a low number there means something upstream is wrong, not that the
take is hard to hear.

**Recorded.** `audio/voice_prep.py` (upstream) levels and tightens a real take, then gets word timings from
faster-whisper — which downloads its model from huggingface.co, so that step runs on your own machine.

**Mix.** `audio/sound.py` (upstream) lays the voice, the effects, the music and a room's ambience to −14 LUFS /
−1 dBTP, from the short's `cues.json` and our own library (section 11). `npm run mix:testbed:voice` still mixes the
voice alone (`voice_only.json`, an empty cue list).

## 10 · Ready-made sets — `kit/sets/office.ts`, `kit/sets/kurukshetra.ts`

A Gita Reel has two halves: a hook that happens today and a payoff that often goes back to the field. One set for
each, built so a short only has to name it: `sets: { office: mountOffice, field: mountKurukshetra }`. Each file
exports its marks (`OFFICE`, `KURU`: where people sit or stand, where the furniture is) for staging and cameras.

| set | what is in it | the bright things |
|---|---|---|
| `office` | room with a painted city skyline in both windows, desk buried in paper, two monitors, phone, mugs, cabinets with box files, printer, whiteboard, a clock at five to twelve, plants, a waste bin overflowing | the windows, the lit screens |
| `field` | open plain in low golden light; a chariot with canopy and standard, four white horses; an army across the horizon (spears, shields, elephants, chariots, standards) fading into dust; a second army behind the camera for the reverse | the sky, the sun (in the reverse) |
| `home` | Indian kitchen along the back wall (granite, tiles, stove, pressure cooker, plate rack, fridge, filter), dining table, ceiling fan, shrine shelf, calendar (`kit/sets/home.ts`, `HOME`) | the window, the shrine lamp |
| `grove` | a calm open place away from the war: soft morning light, a grassy floor, distant trees fading into a cool haze, low hills (`kit/sets/grove.ts`, `GROVE`). Built 2026-12-14 as the renunciates' set, so Narada and Hanuman are shown set apart from the battlefield, not standing in it | the sky |

The clutter is reusable on its own: `props_modern.ts` (`officeKit`, `screenPlate`, `ceilingPanel`) and
`props_epic.ts` (`epicKit`: chariot, horse, elephant, soldier, banner, army, litter), seeded like `props.ts`.
`stance()` moved to `kit/production/stance.ts`, with `seated()` beside it, so any short can stand or sit someone.

Each set parents its own lights and sky to its root and sets the scene's environment and fog in `update()`, so a
short can cut between sets: before this, every mounted set's sun stayed on together.

**Looking at a set while building it.** `node scripts/stills.mjs <entry> <comp> <outdir> <frames...>` renders a few
frames with ONE bundle (~5 s a frame, against ~20 s for each `remotion still`), and
`python3 references/measure_still.py <pngs>` measures them against the reference look. `shorts/sets/` is a silent
gallery of both sets with stand-ins for scale (`Sets` composition). Measured over its whole render: luma mean 0.227
(target 0.21), std 0.197 (0.18), p98 0.735 (0.80), saturation mean 0.305 (0.38), p90 0.52 (0.57).

## 11 · Our own sounds — `audio/synth.py`, `audio/make_sounds.py`

Every effect, ambience and music bed is made from code: modal synthesis (a sum of decaying partials) for anything
struck — wood, steel, bells, drums; noise shaped in the STFT domain for anything airy — whooshes, cloth, paper, wind,
steam; additive partials with a moving emphasis for the tanpura's buzzing bloom and the conch. **Nothing is
downloaded, so nothing carries anyone else's licence**, and every sound is seeded: the same name and seed give the
same samples, so the folder is never committed.

```
npm run sounds            # → sounds/library/<group>/<name>.wav + index.json, sounds/music/<bed>.wav (~15 s)
npm run sounds:sampler    # the same, plus sounds/sampler.wav: every sound in a row, sampler.txt lists the times
```

| group | sounds (each in 2-6 takes) |
| --- | --- |
| footsteps | `step_floor` (indoor), `step_dirt` (ground) |
| whoosh | `whoosh`, `whoosh_fast`, `whoosh_soft` (for a dip), `riser` |
| impact | `thud`, `boom`, `hit_wood`, `table_slam` |
| cloth / paper / clock | `cloth`; `page_turn`, `page_flick`; `tick`, `clock_ticking_loop` |
| kitchen / phone / ui | `cooker_whistle`, `clink`, `sizzle`; `phone_buzz`, `notification`, `keyboard`; `pop`, `click` |
| battle / divine | `conch`, `war_drum`, `metal_clash`; `temple_bell`, `shimmer` |
| ambience | `room_tone`, `office`, `home_kitchen`, `battlefield`, `night_crickets` (24 s, loop seamlessly) |
| music | `tension` (the hook: drone with a flat Re, heartbeat), `calm` (the answer: tanpura on C#, warm pad), `tanpura` alone, `rise` (12 s into the answer, ends on a bell) |

A cue names a sound by words that must all appear in its group + name: `"step floor"`, `"whoosh soft"`,
`"page flick"`. Pass `seed` to pick another take (stepCues already does, per step).

**The music follows the story.** A cue `{ f: BEATS.turn, music: "calm" }` changes the bed on that frame: the new
bed's first note lands on it while the old one fades out over 1.5 s (`--music-xf`). `--music FILE@WHEN` does the
same from the command line. The testbed's hook sits on `tension` and turns to `calm` on "You see, …".

Built for a phone speaker, which plays almost nothing under ~150 Hz: the thud, boom, war drum and the tension
bed's heartbeat each have a knock in the mids, not only a sub; ambiences are high-passed at 70-80 Hz. Every struck
sound ends inside a fade (a partial still ringing when its buffer ran out clicked). The testbed mix measures
−14.0 LUFS, −1.2 dBTP, music ~20 LU under the voice after ducking. `sound.py` now measures a gap from the end of an
effect, so a ticking clock fills its stretch.

## 12 · The first real short — `shorts/idea5/`

Episode 1, idea 5: *"Krishna didn't give this to a monk."* 43.8 s, 131 words, 14 shots, narrated with Chatterbox
and brought in with `voice_import.py`. It builds no scenery of its own: it cuts between `kit/sets/office.ts` and
`kit/sets/kurukshetra.ts`, and uses the approved Krishna and Arjuna from `cast/gita.ts`.

```
npm run check:idea5     # the edit, camera and contacts, without rendering
npm run cues:idea5      # the spot sheet (also run by mix:idea5)
npm run render:idea5    # 540x960 review copy      · render:idea5:full for 1080x1920
npm run tear:idea5      # no torn frames
npm run mix:idea5       # voice + music + effects onto the picture
```

**Narada and Hanuman are in the cast now (`cast/gita.ts`).** The script names two renunciates the Gita was *not*
given to, and Shreyash asked for them on screen rather than only in the narration (2026-12-14). Both are built from
the same parts as Krishna and Arjuna, with the markers that read in half a second: Narada is the saffron sage with
the veena and no crown, Hanuman is the vanara — a red-orange face with a pale muzzle, side-set ears, a tail over the
shoulder and the mace. New `Style3` pieces carry the props (`ears`, `tail`, `mace`, `veena`), and `FaceInk.muzzle`
draws the muzzle under the mouth. Review compositions: `NewCast`, `NewFaces`, `LineUp` in `shorts/sets`. Both have
five expressions each; Hanuman's rest is `devoted`, not ferocity. Draft sheet is `pipeline-tests/characters-newcast/`.

**The chariot's canopy stands on four gold posts** at x = ±0.70, z = ±0.62. A camera not aimed between the near
pair puts a post through somebody's face, and a post landing BETWEEN two faces splits the frame in half. Every
field camera in `layout.ts` is placed to avoid both; where it cannot, the second person is left out of frame.
From the side, Krishna simply hides Arjuna, so the two-shot is taken from well back on +z.

**Beats come from the take, not a stopwatch.** `voice_import.py` writes a `"lines"` array with each spoken line's
start and end, so `layout.ts` cuts on `L[i] - 4` — four frames early, so the picture is already there when the
word lands. Re-narrating the script re-times the whole edit.

**The room changes with the picture.** `sound.py` takes several ambience beds the same way it takes music beds, so
the office tone and the battlefield wind swap on the cut: `{ f, ambience: "battlefield" }` in `cues.ts`. A bare name
like that is looked up in `--ambience-lib`, which defaults to `<--sfx-lib>/ambience` — not in `--music-lib`, where it
used to look, which made every room change stop the mix with `file not found: sounds/music/office.wav`.

## 13 · Idea 5, revision 2 — "make it alive" (Shreyash, 2026-12-14)

Shreyash watched the first idea 5 cut and asked for two things: **more transitions**, and the picture to **narrate
the script visually** line by line, instead of moving the camera around just the office and the battlefield.

**Built (branch `idea5-make-it-alive`, `check:idea5` PASS; not yet rendered — the cloud session that built it has no
browser for Remotion and no `voice.wav`, so render + mix happen on the Mac):**

1. **Four worlds.** `spec.ts` mounts `office`, `field`, `home` and `grove`. The cast is filtered per set as before.
2. **Narada and Hanuman shown** on their lines, in the grove (`narada`, `hanuman` shots): each opens on the whole
   figure and pushes in to the face on the second half of the line. Poses are the `newcast.ts` drafts given some life
   (`naradaPose`, `hanumanPose` in `acting.ts`), standing at `NARADA_AT` / `HANUMAN_AT` in `layout.ts`.
   **Still drafts** — the designs await sign-off on `pipeline-tests/characters-newcast/narada-hanuman-v1.png`.
3. **The home.** "So why a stressed family man" plays at home: the office worker (`busy-home`, same BUSY design) hunched
   at his table, his wife over his shoulder (`wife`: the sets gallery's PARENT placeholder, **also a draft**). The
   line then cuts to Arjuna's grief close on "in the middle of a crisis".
4. **The montage** on "a man with a family, a kingdom and a war": hard cuts home → field wide → behind the chariot to
   the other army, one shot per word, each ≥ 24 f, with a conch and a war drum on the last two.
5. **Pace and transitions.** 19 shots, 17 jumps + 1 glide in 43.8 s ≈ 23 jumps a minute (was 18). Transitions now
   carry meaning: warm white dip between the main worlds, dawn-coloured dip into the grove, a 6-frame white flash into
   the home, a dark dip after the crisis, hard cuts inside a world and across the montage, and the glide kept for
   Krishna's answer (now split on "pull").
6. **Blocking.** Krishna's right hand comes off the reins towards Arjuna on "chose" and goes back as he answers; the
   family man looks up at his wife on "a family"; the wife's raised hand keeps time; Narada turns knowing on "a
   lifelong celibate", Hanuman lowers his eyes on "renounced the world".
7. **Checks and sound.** `checks.ts` raises the sequence break limit to 20 and the camera's to 19, and adds contacts for
   the home (hands on the table, the wife's feet) and the grove (each sage's feet). `cues.ts` swaps the ambience with
   each world (`night_crickets` stands in for the grove until a dawn-birds bed exists) and re-spots the thud and drums.

**Not done yet / to look at in the render:** the office is still "head down at the desk" (no extra paper props); the
Krishna gesture is set by numbers only, so check his hand and rein in frames around f960-1070; no new kit transitions
(whip, zoom, wipe, iris) — the kit still has cut / glide / dip only; no Himalaya or palace sets.

## 14 · New transitions and idea 1 — "The Law of Attraction is a half-truth" (Shreyash, 2026-12-14)

Shreyash asked for **more transitions and more visual storytelling** than idea 5 had, on content idea 1 from the
Episode 5 notes (Law of Attraction < Law of Karma < Law of Love). Branch `idea1-law-of-attraction`.

**Four new transitions in the kit** (`kit/production/shots.ts`, `sequence.ts`, `Transitions.tsx`, drawn by
`Short.tsx`). One canvas renders one shot, so each is 2D compositing over a hard change of shot, centred on the cut:

| `enter`                                 | what it is                                             | counts as |
|-----------------------------------------|--------------------------------------------------------|-----------|
| `{ t: "whip", frames, dir }`            | the picture slides and blurs sideways, with streaks    | a cut     |
| `{ t: "zoom", frames }`                 | punch in with blur and a warm flash                    | a cut     |
| `{ t: "wipe", frames, color, dir }`     | a colour band sweeps across (up/down/left/right)       | a dip     |
| `{ t: "iris", frames, color, at }`      | a circle closes on a point and opens on the next shot  | a dip     |

`FrameState.fx` carries the one in progress (`p` runs -1 → 0 → 1 across the cut). Idea 5 uses none of them and
renders as before (`check:idea5` still PASS).

**`ShortSpec.overlay(F, st)`**: a screen-space layer (1080 x 1920) drawn inside the picture, under the captions, so
whips and zooms carry it with the frame. Keep it above y ≈ 1260 (the caption band is just under that).

**`draft_words.py`** now reads `NAME:` speaker tags the same way `voice_import.py` does (the name is not a word) and
writes the `lines` array too, plus `--gap` for an extra pause between lines.

**`shorts/idea1/`** — 17 lines, about a minute, NARRATOR (rms voice) and SEEKER (Chatterbox built-in voice).
29 shots, 28 jumps in about 62 s. Every transition has a job: zoom on a big word, whip for a comic jump in time or
temper, wipe UP when the map climbs a level and ACROSS for a comparison, iris into the map (gold for Love), dips for
the serious beats. `Graphics.tsx` tells the story on top: vision-board stickers, "6 MONTHS LATER" and cobwebs, the
phone left on "Seen", the three-level pyramid in the grove's sky, the gears of past actions, the want meter, the
order stuck at 99 %, things raining on the friend, the KARMA stamp over MANIFESTING, a rain cloud, the golden hand
turning the gear, ACT / OFFER / LET LOVE DECIDE, and the full map with THE SECRET on level one.
**Draft:** the college friend (`FRIEND` in `cast.ts`) is a new design awaiting sign-off.
**Checked here:** typecheck, `check:idea1` PASS, `cues:idea1` (no silent stretch). **Not checked here:** the render,
the tear scan and the mix (the cloud has no Remotion browser and no voice), and the real voice timing.

## The full loop for one short

```
python3 audio/draft_words.py shorts/<n>/script.txt --out shorts/<n>/voice/words.json   # block out before recording
npm run check:testbed        # the edit, the camera and every contact, without rendering
npm run studio:testbed       # scrub it
npm run cues:testbed         # the spot sheet for the mix
npm run render:testbed       # 540x960 test
npm run tear:testbed         # no torn frames
# then the real voice — npm run voice:<n> (synthetic) or voice_prep.py (recorded) — overwrites words.json,
# everything re-times itself, final render, then npm run mix:<n> checks the take and lays the sound on
```
