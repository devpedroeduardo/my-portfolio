#!/usr/bin/env bash
# Renderiza os filmes com o HyperFrames e gera os arquivos leves que o site usa (public/motion).
# Uso: MOTION_MODULES=... HYPERFRAMES_FFMPEG_PATH=... HYPERFRAMES_FFPROBE_PATH=... bash motion/render.sh [eclipse|otilc|...]
set -euo pipefail
cd "$(dirname "$0")"
HF="${MOTION_MODULES:?}/.bin/hyperframes"; FF="${HYPERFRAMES_FFMPEG_PATH:-ffmpeg}"; OUT=../public/motion
bash preparar.sh; mkdir -p renders "$OUT"
filmes=("$@"); [ $# -gt 0 ] || filmes=(eclipse otilc otilc-g otilc-landing myfinpocket neo-estech)
for f in "${filmes[@]}"; do
  # Projetos: captura a 240 fps e junta de 4 em 4 quadros, o que dá desfoque de movimento de câmera de verdade em 60 fps.
  if [ "$f" = eclipse ]; then "$HF" render eclipse -o "renders/$f.mp4" --quiet; crf=27; larg=1000; capa=6; vf=""
  else "$HF" render projetos -c "cenas/$f.html" -f 240 -o "renders/$f.mp4" --quiet; crf=29; larg=1120; capa=0.4; vf="tmix=frames=4,fps=60,"; fi
  [ "$f" = otilc-g ] && larg=1600
  "$FF" -y -loglevel error -i "renders/$f.mp4" -an -vf "${vf}scale=$larg:-2:flags=lanczos" -c:v libx264 -preset slow -crf $crf -pix_fmt yuv420p -movflags +faststart "$OUT/$f.mp4"
  "$FF" -y -loglevel error -ss $capa -i "$OUT/$f.mp4" -frames:v 1 -c:v libwebp -quality 80 "$OUT/$f.webp"
done
ls -la "$OUT"
