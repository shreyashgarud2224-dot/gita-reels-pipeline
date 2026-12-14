# Piper English voices — which are safe to publish commercially

Checked 2026-12-14 against each voice's MODEL_CARD in the official Piper voice repository
(huggingface.co/rhasspy/piper-voices), all 31 English voices (22 US, 9 UK). Not legal advice. Piper's own
maintainer says the same: he links each voice's original licence and leaves the judgement to the user.

**Two things decide it, not one.** The licence of the voice's own recordings, AND the voice it was
fine-tuned from. A voice fine-tuned from `lessac` (research-only data) or `ryan` (non-commercial data) still
carries weights learned from that data, whatever its own recordings allow. Whether that restriction legally
carries over is unsettled; this sheet treats it as "avoid".

**Version matters.** In November 2026 the Piper maintainers retrained a batch of voices onto two clean bases,
`hifi_tts_92` (CC BY 4.0, trained from scratch, explicitly "replacing lessac") and `rdh` (CC0). Only the
current files on huggingface.co are the clean retrains. Older copies — the sherpa-onnx GitHub mirror, the
Piper v0.0.2 GitHub release — are the earlier builds: their bundled MODEL_CARDs for `vctk` and `arctic` say
"Finetuned from U.S. English lessac voice". Same name, different lineage.

## A · Clear, and downloadable from GitHub today

From-scratch voices on public-domain or CC BY recordings: no restricted base anywhere in their history,
so any copy is the clean one.

| voice | who | recordings | lineage | credit needed |
|---|---|---|---|---|
| `en_US-norman-medium` | male, US | public domain (LibriVox) | trained from scratch | no |
| `en_US-john-medium` | male, US | public domain (LibriVox) | fine-tuned from kristin (below) | no |
| `en_US-kristin-medium` | female, US | public domain (LibriVox) | trained from scratch | no |
| `en_GB-cori-high` | female, UK | public domain (LibriVox) | trained from scratch | no |
| `en_US-ljspeech-high` | female, US | public domain (LJ Speech) | trained from scratch | no |
| `en_US-libritts-high` | 904 US readers | CC BY 4.0 | trained from scratch | yes |

## B · Clear only in the November 2026 retrain (huggingface.co only)

| voice | who | recordings | base | credit needed |
|---|---|---|---|---|
| `en_US-arctic-medium` | 18 speakers; **use only the 7 originals** awb, bdl, clb, jmk, **ksp**, rms, slt | CMU licence: "free for use for any purpose (commercial or otherwise)", keep the notice; the other 11 have no licence statement | hifi_tts_92 | keep CMU notice |
| `en_GB-vctk-medium` | 109 speakers, several accents incl. Indian English | CC BY 4.0 | hifi_tts_92 | yes |
| `en_US-hifi_tts_92-medium` | female, US | CC BY 4.0 | trained from scratch | yes |
| `en_GB-alba-medium` | female, Scottish | CC BY 4.0 | hifi_tts_92 | yes |
| `en_US-kathleen-medium` | female, US | CC0 | hifi_tts_92 | no |
| `en_US-joe-medium` | male, US | CC0 | rdh (CC0) | no |
| `en_US-mike-medium` | male, US | CC0 | rdh (CC0) | no |
| `en_GB-northern_english_male-medium` | male, N. England | CC BY-SA 4.0 | rdh (CC0) | yes, share-alike |

**`ksp` is a male Indian-English speaker** (the CMU ARCTIC README: "KSP, a male Indian English speaker").
VCTK also has Indian-English speakers; confirm their ids from the corpus speaker list before using one.

**Telling a retrain from an old build.** Where huggingface.co is blocked (the cloud container), download the
`.onnx` and `.onnx.json` by hand from the voice's huggingface.co folder and put them in `voices/<name>/`. Then
check you got the retrain, not a mirror copy. For `en_US-arctic-medium` (checked 2026-12-14):

| | Nov 2026 retrain (clean) | 2023 build (lessac base) |
|---|---|---|
| `.onnx` SHA-1 | `7eea9d2c…` | `2ce445ef…` |
| exported with | PyTorch 2.7.0 | PyTorch 2.0.0 |
| `.onnx.json` `piper_version` | 1.5.0, has vowel clusters | 1.0.0, none |
| `.onnx.json` `inference` | noise_scale 0.5, noise_w 0.333 | noise_scale 0.667, noise_w 0.8 |

The speaker list is identical in both (ksp = 3), so it does not tell them apart. The lineage itself is stated
only in the MODEL_CARD on huggingface.co, not inside the model file.

## C · Unclear — avoid until resolved

| voice | why |
|---|---|
| `en_US-bryce-medium` | public-domain recordings, but fine-tuned from an unreleased voice of unknown lineage |
| `en_US-amy` | clean base, but its recordings' licence is only "see URL" (Mycroft mimic3) |

## D · Not clear — built on a restricted base (even where their own recordings are free)

Fine-tuned from `lessac` (research only): `en_GB-alan`, `en_GB-aru` (CC BY 4.0 data), `en_GB-jenny_dioco`,
`en_US-kusal`, `en_US-libritts_r` (CC BY 4.0 data), `en_US-reza_ibrahim` (CC0 data), `en_US-sam` (Apache-2.0 data).
Fine-tuned from `ryan` (non-commercial): `en_GB-southern_english_female`, `en_US-danny`.

## E · Not clear — restricted recordings

`en_US-ryan` (CC BY-NC-SA 4.0), `en_US-lessac` (Blizzard 2013, research only), `en_GB-semaine` (CC BY-NC-SA 4.0),
`en_US-hfc_female` and `en_US-hfc_male` (Hi-Fi Captain, CC BY-NC-SA 4.0), `en_US-l2arctic` (CC BY-NC 4.0, and a lessac base).

## One more open question

Piper turns text into phonemes with espeak-ng, which is GPL. The maintainer said he does not know whether
that affects the audio it produces. The usual reading is that a program's licence does not reach what it
outputs, but that is a reading, not a ruling.

## Sources

- Each voice's MODEL_CARD under https://huggingface.co/rhasspy/piper-voices (en/en_US, en/en_GB), and the
  `tree` pages showing the November 2026 commits "Retrain voices from the rdh and hifi_tts_92 bases" and
  "Regenerate en_GB vctk … (hifi_tts_92 retrains)".
- Licensing discussion with the maintainer: https://github.com/rhasspy/piper/discussions/271
- CMU ARCTIC ksp README: https://grok.dragonflybsd.org/xref/dports/audio/festvox-cmu_us_ksp_arctic/cmu_us_ksp_arctic/README
- The bundled MODEL_CARDs inside the sherpa-onnx GitHub mirror archives (the older builds).
