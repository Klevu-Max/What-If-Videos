#!/usr/bin/env bash
# One-time setup in a fresh cloud session: Python packages and the narrator voice model (from GitHub).
set -e
pip install --break-system-packages -q kokoro-onnx soundfile scipy playwright pocketsphinx 2>&1 | grep -v WARNING || true
M=~/whatif-models; mkdir -p $M
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -s $M/$f ] || curl -sL --max-time 600 -o $M/$f https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f
done
ls -la $M; command -v google-chrome && command -v ffmpeg && python3 -c "import kokoro_onnx, playwright, pocketsphinx; print('ready')"
