#!/usr/bin/env bash
# Fetch a Piper voice into voices/<name>/.
#   scripts/fetch_voice.sh en_US-norman-medium
#
# Which voices are safe to publish commercially: references/VOICES.md. In short —
#   CLEAR, and any copy is the clean one (fetched here from the sherpa-onnx GitHub mirror):
#     en_US-norman-medium  en_US-john-medium  en_US-kristin-medium  en_GB-cori-high  en_US-ljspeech-high
#     en_US-libritts-high (CC BY 4.0: credit required)
#   CLEAR ONLY IN THE NOV 2026 RETRAIN — fetch from huggingface.co, never from a mirror (mirrors hold the older
#   lessac-based builds): arctic (speaker ksp = Indian English), vctk, hifi_tts_92, alba, kathleen, joe, mike,
#   northern_english_male.
#   Anything else: read references/VOICES.md first.
set -euo pipefail
name="${1:?usage: fetch_voice.sh <voice, e.g. en_US-norman-medium>}"
CLEAR_ANY_COPY=" en_US-norman-medium en_US-john-medium en_US-kristin-medium en_GB-cori-high en_US-ljspeech-high en_US-libritts-high "
HF_ONLY=" en_US-arctic-medium en_GB-vctk-medium en_US-hifi_tts_92-medium en_GB-alba-medium en_US-kathleen-medium en_US-joe-medium en_US-mike-medium en_GB-northern_english_male-medium "
dir="voices/$name"
if [[ -f "$dir/$name.onnx" ]]; then echo "already there: $dir"; exit 0; fi
mkdir -p "$dir"
if [[ "$HF_ONLY" == *" $name "* ]]; then
  # lang/region/speaker/quality path on the official repository
  IFS=- read -r loc spk q <<<"$name"; lang="${loc%%_*}"
  base="https://huggingface.co/rhasspy/piper-voices/resolve/main/$lang/$loc/$spk/$q"
  for f in "$name.onnx" "$name.onnx.json" MODEL_CARD; do
    if ! curl -fL --retry 3 -o "$dir/$f" "$base/$f"; then
      rm -rf "$dir"
      echo "Could not reach huggingface.co (blocked here?). Download these two by hand and put them in $dir/:" >&2
      echo "  $base/$name.onnx" >&2
      echo "  $base/$name.onnx.json" >&2
      echo "Then check it is the retrain, not an old copy: references/VOICES.md, 'Telling a retrain from an old build'." >&2
      exit 1
    fi
  done
else
  if [[ "$CLEAR_ANY_COPY" != *" $name "* ]]; then
    echo "WARNING: $name is not on the clear list in references/VOICES.md — fetching for TESTING ONLY." >&2
  fi
  tmp="$(mktemp -d)"
  curl -fL --retry 3 -o "$tmp/v.tar.bz2" "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-$name.tar.bz2"
  tar xjf "$tmp/v.tar.bz2" -C "$tmp"
  cp "$tmp/vits-piper-$name/$name.onnx" "$tmp/vits-piper-$name/$name.onnx.json" "$tmp/vits-piper-$name/MODEL_CARD" "$dir/"
  rm -rf "$tmp"
fi
echo "fetched $dir:"; ls -la "$dir"
echo; echo "---- licence ----"; cat "$dir/MODEL_CARD"
