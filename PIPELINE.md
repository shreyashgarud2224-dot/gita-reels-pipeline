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
