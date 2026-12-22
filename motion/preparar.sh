#!/usr/bin/env bash
# Copia para as composições o que elas usam (GSAP, fonte e telas). Nada disso vai para o git.
# Uso: MOTION_MODULES=/caminho/node_modules bash motion/preparar.sh
set -euo pipefail
cd "$(dirname "$0")"
M="${MOTION_MODULES:?aponte para um node_modules com hyperframes, gsap e @fontsource-variable/archivo}"
mkdir -p eclipse/vendor projetos/vendor projetos/telas
cp "$M/gsap/dist/gsap.min.js" eclipse/vendor/; cp "$M/gsap/dist/gsap.min.js" projetos/vendor/
cp "$M/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2" eclipse/vendor/archivo.woff2
cp ../src/assets/{otilc-?,otilc-landing-?,my-finpocket-?,neo-estech-?}.png projetos/telas/
node projetos/gerar-cenas.mjs
sed 's#\.\./##g' projetos/cenas/otilc.html > projetos/index.html
