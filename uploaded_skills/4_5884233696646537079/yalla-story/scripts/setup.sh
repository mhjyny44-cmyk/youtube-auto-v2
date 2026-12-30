#!/usr/bin/env bash
# One-time setup. "bash scripts/setup.sh" = everything; "bash scripts/setup.sh light" skips the 640 MB speech model
# (then script.txt + pauses give the timing). The model goes to $POV_MODELS (default ~/pov-models).
set -euo pipefail; cd "$(dirname "$0")/.."; M="${POV_MODELS:-$HOME/pov-models}"; mkdir -p "$M"
npm install --no-audit --no-fund
PIP="python3 -m pip install -q"; $PIP -r requirements.txt 2>/dev/null || $PIP --break-system-packages -r requirements.txt
command -v ffmpeg >/dev/null || echo "!! install ffmpeg"
if [ "${1:-}" != light ]; then
  (python3 -m pip install -q sherpa-onnx 2>/dev/null || python3 -m pip install -q --break-system-packages sherpa-onnx) || echo "!! no speech package: using script.txt timing"
  [ -d "$M/sherpa-onnx-whisper-small" ] || curl -fL --retry 2 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2 | tar xj -C "$M" || echo "!! speech model could not be downloaded: using script.txt timing"
fi
echo "Ready."
