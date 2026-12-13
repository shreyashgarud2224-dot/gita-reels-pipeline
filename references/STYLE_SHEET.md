# Measured style sheet

Measured from three reference Reels Shreyash chose, frame by frame at 30 fps, on 2026-12-13.
Every number here came out of `references/measure_reference.py`, not out of someone's impression.
The captions are masked out before any colour statistic, because white text with a dark outline skews all of them.

**The references are for the LOOK, never for the content.** No script, character, shot or frame of theirs is copied.

| | r01 "night" | r02 "dusk/dust" | r03 "bright day" |
|---|---|---|---|
| format | 1080x1920, 30 fps, 59.1 s | 720x1280, 30 fps, 66.7 s | 720x1280, 30 fps, 59.5 s |

All three are the same visual family: flat 2D stick characters with a big round head, in a detailed 3D world.

## Colour (linear luminance; captions masked)

| measure | r01 | r02 | r03 | **target (median)** |
|---|---|---|---|---|
| luma mean | 0.105 | 0.305 | 0.214 | **0.21** |
| luma std | 0.153 | 0.255 | 0.175 | **0.18** |
| luma p2 | 0.012 | 0.005 | 0.015 | **0.012** (real darks, never lifted) |
| luma p98 | 0.80 | 0.911 | 0.705 | **0.80** (real highlights) |
| saturation mean | 0.382 | 0.394 | 0.281 | **0.38** |
| saturation p90 | 0.571 | 0.713 | 0.557 | **0.57** |
| top eighth, median RGB | 42, 51, 75 | 127, 135, 172 | 79, 83, 82 | sky, not wall |
| bottom quarter, median RGB | 69, 46, 40 | 94, 61, 61 | 105, 94, 73 | warm ground |

The shape of it: **a wide range, not a bright picture.** Deep darks (p2 ≈ 0.01) and real highlights (p98 ≈ 0.8)
with a fairly dark average. A frame that is mid-grey everywhere reads as cheap however bright it is.

## Camera — the biggest single difference

| measure | r01 | r02 | r03 | **target** |
|---|---|---|---|---|
| frames moving less than 0.5 px/f | 57 % | 60 % | 64 % | **~60 %** |
| p90 of motion (px/f at 1280 high) | 9.6 | 13.3 | 11.3 | **~11** |

The camera **holds, then moves hard**. It is still for more than half the running time, and when it moves it
moves at 10-13 px per frame. A camera that creeps slowly through every shot is the opposite pattern, and reads as
dead even though it is technically never still. Use `burst()` in `kit/production/shots.ts`, not a uniform `push()`.

## Cuts

| measure | r01 | r02 | r03 | **target** |
|---|---|---|---|---|
| cuts per minute | 10.2 | 9.0 | 25.2 | **9-25**, 10-12 is typical |
| median shot | 3.33 s | 0.77 s | 1.50 s | **0.8-3.3 s** |
| shortest shot | 0.13 s | 0.13 s | 0.13 s | 4-frame flash cuts exist |

## Captions (measured on a full-resolution 1080x1920 frame)

| measure | value |
|---|---|
| words on screen | **1-2 at a time**, never a whole sentence |
| cap height | 67 px at 1080x1920 = **3.5 % of frame height** |
| centre of the text | **70.6 % of frame height** |
| width used | 39 % of frame width, centred |
| glyph colour | #FDFCFE (pure white) |
| dark outline | **10 px at 1080 wide** |
| face | heavy rounded sans (Montserrat ExtraBold or similar) |

## Characters (measured on the same frame)

| measure | value |
|---|---|
| face plate width | 310 px at 1080 wide = **28.7 % of the frame width** in a medium shot |
| build | big near-circular head, dark hair cap wrapping the top and sides, cream face plate inset |
| torso | a narrow capsule, roughly **half the head's width**, in one saturated garment colour with soft fold lines |
| limbs | dark strokes **18-21 px at 1080** ≈ **0.06 of the head width** — far thinner than the kit's default |
| figure height | **~3.2 head-heights**, so the head is about a third of the figure |
| face | dot or half-lidded eyes, angled brows, a small mouth; no blush, no eye highlights |

These match the proportions in the two upstream style bibles (`STYLE_BIBLE.md` quotes 3.5 head-heights and limbs
at 0.055 of head width), which is a useful cross-check: two independent measurements of the same style family.

## Our testbed, measured the same way (2026-12-13, before the corrective pass)

| measure | reference | ours | gap |
|---|---|---|---|
| luma mean | 0.214 | 0.279 | **+0.065 — brighter on average** |
| luma p98 | 0.80 | 0.648 | **−0.152 — no highlights at all** |
| saturation mean | 0.382 | 0.255 | **−0.127 — a third less colour** |
| camera p90 motion | 11.3 px/f | 0.0 | **the camera never visibly moves** |
| frames nearly still | ~60 % | 94.6 % | **+35 points** |
| top of frame | sky | wall, RGB 163,168,161 | no sky in any shot |
| caption | 1-2 words, 3.5 % high, centre at 70.6 % | up to 5 words, 4 % high, centre at 66 % | too much text, too high |

Read together, those say the same thing three ways: **our picture is flat.** Brighter on average yet with no
highlights, a third less colour, and a camera that technically moves but never visibly. Fixing the average
brightness is not the job; widening the range is.

## The ranked fix list

1. **Camera.** Hold, then burst to ~11 px/f. Replace uniform `push()` glides with `burst()`.
2. **Highlights.** Something genuinely bright in frame: a sky through a window, a lamp, a fire. p98 must reach 0.8.
3. **Saturation.** Push albedos up by about a third; the reference is saturated, not muted.
4. **Captions.** 1-2 words, 3.5 % cap height, centre at 70.6 %, 10 px stroke at 1080.
5. **Character proportions.** Bigger head, much thinner limbs, narrower torso. This is a change inside
   `kit/character/`, so it is the largest job of the five and is not done yet.

---

## After the first corrective pass (same day, measured the same way)

| measure | target | before | after |
|---|---|---|---|
| luma mean | 0.214 | 0.279 | **0.267** |
| luma std | 0.175 | 0.193 | **0.188** |
| luma p98 | 0.80 | 0.648 | **0.705** |
| saturation mean | 0.382 | 0.255 | **0.308** |
| saturation p90 | 0.571 | 0.61 | 0.773 — overshot, the colourful pixels are now too colourful |
| caption band | 0.69-0.717 | 0.648-0.673 | **0.690-0.721** — matches |
| frames nearly still (`camera_check`) | ~60 % | 94.6 % | **54.9 %** |
| p90 camera motion (`camera_check`, at 1920) | ~17 (11 px/f at 1280) | 0 | **22.4** |

**A caution about the camera numbers.** `measure_reference.py` still reports our motion as near zero, while
`camera_check` — which reads the camera path itself rather than guessing it from pixels — reports a rhythm that
matches the reference. The pixel method under-reads a dolly, and most of our movement is dollying. Our own cut
detector firing more often after the change is independent evidence that the picture really is moving more.
For our own shots, `camera_check` is the instrument to trust.

**One contradiction found in the kit.** `checkers/camera_check.ts` fails any camera still for more than 8 % of
frames. The references it documents are still for 55-64 % of frames. Our `checks.ts` raises that limit to 70 %
with this measurement as the reason.

## What is still clearly short

1. **Character proportions — the largest remaining gap.** The reference head is a big near-circle with a dark
   hair cap and a cream face plate, on hairline limbs, at ~3.2 head-heights. Ours is a smaller bean head with
   limbs several times too thick and a torso that is too wide. This is a change inside `kit/character/`
   (`skeleton.ts` DIM, `build.ts`, `paint.ts`), not a per-short setting, and it is the next job.
2. **Set detail.** The reference worlds have real trees, vehicles, buildings and interiors with beams and
   clutter. Our room is bare, which no amount of colour tuning fixes.
3. **Saturation p90** overshot; the strongest colours need pulling back while the average comes up.

---

## Second corrective pass — the face plate, 2026-12-13

### What was wrong with my first reading

I told Shreyash the characters' **proportions** were the biggest gap ("head too small, limbs several
times too thick"). That was wrong. Read against `references/character_sheet.md`, the kit's `DIM` in
`kit/character/skeleton.ts` already matches what I measured on the reference Reels:

| | sheet | kit `DIM` |
|---|---|---|
| head height | 0.93 D | 0.93 ✓ |
| torso width | 0.65–0.85 D | 0.73 ✓ |
| limb stroke | 0.055–0.063 D | 0.062 ✓ |
| leg length | ~1.30 D | 1.30 ✓ |
| hand | 0.16 D | 0.16 ✓ |

The skeleton did not need changing. What actually differed was **colour**.

### The measured difference: the face plate

Cream test (`min(RGB) > 190` and `max−min < 45`) over the head region:

| | reference | ours (before) |
|---|---|---|
| daylight shot | 214, 210, 214 | 179, 189, 208 |
| night shot | 249, 246, 245 | 139, 139, 167 |
| dusk shot | 241, 229, 217 | 155, 164, 183 |

**The reference keeps the face plate near-white in every scene, including a night shot.** It reads as a
graphic element laid over the world, not as a lit surface; only the costume and the set take the light.
Ours was taking the site light like everything else, so it went dark and blue.

### The fix, and the trap in it

First attempt: brighten the whole site light until the plate came out white. It worked on the plate and
ruined everything else — `luma_mean` went 0.267 → **0.294** (target 0.21), the costumes washed out, and
the kit's lavender default ambient turned a cream tunic violet.

The real fix is structural, and is now in the kit:

- `kit/character/build.ts` marks the head ball `userData.plate = true`.
- `kit/character/paint.ts` — `SiteLight` gains an optional `plate: { color, ambient }`; `applySiteLight`
  gives any mesh marked `plate` that light instead of the site light. Leave it out and nothing changes.
- `kit/production/Short.tsx` — `SiteEnv.character.plate` carries it per set.

So the plate stays near-white while the room goes dark, which is exactly what the reference does.

### Room palette

With the plate independent, the room could go to the measured brightness. Halving the kit's daylight
palette overshot badly (`luma_mean` 0.105) and produced a new artefact worth recording:

> **A dark surface that keeps its hue reads as fully saturated.** The floor in shadow landed at RGB
> 33, 22, 6 — all but black to the eye, but HSV saturation 0.82. That alone pushed `sat_p90` to 0.794.
> Chasing a saturation number without looking at the value it sits at will send you the wrong way.

The palette now sits halfway between, with the floor and wood held under 0.55 saturation.

### Where the numbers landed

| | reference target | before this pass | after |
|---|---|---|---|
| luma mean | 0.21 | 0.294 | **0.184** |
| luma std | 0.18 | 0.209 | **0.189** |
| luma p2 | 0.012 | 0.011 | **0.008** |
| luma p98 | 0.80 | 0.711 | 0.708 |
| sat mean | 0.38 | 0.318 | 0.271 |
| sat p90 | 0.571 | 0.739 | **0.533** |
| cuts / min | 9–25 | 20.3 | **17.4** |
| median shot | 0.77–3.33 s | 2.69 s | **2.67 s** |

`sat_mean` is the one that moved the wrong way, and it will not be fixed by tinting: the reference gets
its mid-range colour from **dense, varied props** — trees, vehicles, crowds, cluttered interiors. Our room
has a desk, a stool, a shelf and nine books. That is a set-building job, not a colour one.

`luma_p98` is a little under target because the only bright thing in this set is the window; the reference
usually has a second (a lamp, a fire, the moon).

Verified on this pass: `npm run typecheck` clean, `npm run check:testbed` PASS (24 measurements),
620-frame render completes, `npm run tear:testbed` PASS (0 torn frames).

---

## Third pass — set detail, 2026-12-13

The one number the colour work could not move was **overall saturation**: 0.271 against a reference of 0.38.
It does not come from tinting. The references fill a frame with many small, varied, saturated objects against
calm walls — a tent interior in r01 has a patterned rug, a wall hanging, a brazier, bottles, a screen, a
standing figure and a weapon rack, all in one shot. A correct but bare room cannot measure the same.

### What was built

`kit/sets/props.ts` — a reusable clutter layer, the thing the kit was missing. Everything draws into a
`Builder` (a hundred props still cost one mesh per material) and everything is a pure function of a **seed**,
never `Math.random`, so a set builds identically on every render and in the studio.

`propKit(B, mats)` gives: `pot`, `bowl`, `basket`, `sack`, `crate`, `bookStack`, `bookRow`, `scroll`,
`plant`, `cushion`, `hanging`, `wallArt`, `stand`, `shelf` (fills a run end to end with mixed clutter) and
`scatter` (n things between two floor corners, never closer than a gap). It is set-agnostic: the kitchen,
village street and battlefield will draw on the same calls.

`lampPlate()` — an unlit sprite for a lamp, a fire, a glowing window.

### Two things learned building it

- **The references almost always have a SECOND bright thing besides the sky** — a lamp, a fire, the moon —
  and that is what holds their luma p98 at 0.80. A room lit only by its window tops out at 0.71 however the
  palette is tuned. The desk lamp alone moved ours from 0.711 to 0.792.
- **A flat rectangle reads as a slab, not an object.** The first plant used a box for each leaf and came out
  as a green panel stuck to the wall. Flattened balls read as leaves. Same for the rug: three nested
  rectangles of flat colour read as a hole in the floor, not as a rug, until the brightest one came out.

### Where the numbers landed

| | reference target | bare room | with props |
|---|---|---|---|
| luma mean | 0.21 | 0.184 | **0.193** |
| luma std | 0.18 | 0.189 | 0.209 |
| luma p2 | 0.012 | 0.008 | 0.008 |
| luma p98 | 0.80 | 0.708 | **0.792** |
| sat mean | 0.38 | 0.271 | **0.369** |
| sat p90 | 0.571 | 0.533 | 0.619 |

Four of six on target. `luma_std` and `sat_p90` sit a little high, which is the same thing said twice: the
room now has more contrast and a few more strongly coloured objects than the references do. Props were
capped at 0.58 saturation to get `sat_p90` down from 0.662; the walls carry the mid-range instead, since
they are what fills the frame.

Verified: `npm run typecheck` clean, `npm run check:testbed` PASS, 620-frame render completes,
`npm run tear:testbed` PASS.

**Still thinner than the references.** Their worlds have crowds, vehicles, buildings and depth behind the
action; ours has one room's worth of objects. Closing that fully is a per-set job, not another pass here.
