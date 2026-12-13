#!/usr/bin/env bash
# Fetch a Piper voice into voices/<name>/ from the Piper project's GitHub release (github.com is reachable from
# the cloud container; huggingface.co, where newer Piper voices live, is not).
#   scripts/fetch_voice.sh en-us-ryan-high
# READ voices/<name>/MODEL_CARD BEFORE PUBLISHING: a voice is only as free as the recordings it was trained on.
# en-us-ryan-high is trained on CC BY-NC-SA 4.0 data (non-commercial); lessac is a research licence.
set -euo pipefail
name="${1:?usage: fetch_voice.sh <voice name, e.g. en-us-ryan-high>}"
dir="voices/$name"
if [[ -f "$dir/$name.onnx" ]]; then echo "already there: $dir"; exit 0; fi
mkdir -p "$dir"
tmp="$(mktemp -d)"
curl -fL --retry 3 -o "$tmp/v.tar.gz" "https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-$name.tar.gz"
tar xzf "$tmp/v.tar.gz" -C "$dir"
rm -rf "$tmp"
echo "fetched $dir:"; ls -la "$dir"
echo; echo "---- licence ----"; cat "$dir/MODEL_CARD"
