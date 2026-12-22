// Gera uma composição HyperFrames por projeto. As telas reais ficam num espaço 3D, a câmera viaja entre elas
// e, em cada parada, partes da interface se descolam da tela (recortes da própria imagem, nada redesenhado).
import { writeFileSync, mkdirSync } from "node:fs";

const DUR = 10;
// tela: arquivo, tamanho original, posição, giro, largura; pecas: recortes [x, y, w, h, altura, raio] em px da imagem; furo: cor que fica no lugar da peça
// câmera: [x, y, z, giroX, giroY, giroZ] (z maior = mais perto)
const cenas = {
  otilc: {
    fundo: ["#4a4844", "#1d1c1b"], brilho: 0.16, telas: [
      { src: "otilc-1.png", w: 1440, h: 900, x: 0, y: 0, z: 0, ry: 0, larg: 1180, pecas: [] },
      { src: "otilc-2.png", w: 1440, h: 900, x: 1360, y: 190, z: -280, ry: -18, larg: 1180, pecas: [] },
      { src: "otilc-3.png", w: 1440, h: 900, x: 2680, y: -90, z: -60, ry: 14, larg: 1180, furo: "#080808", pecas: [[108, 139, 616, 761, 130, 12], [796, 686, 536, 55, 100, 40]] },
    ],
    camera: [[0, 0, -110, 7, -15, 0.6], [1360, 130, 170, 5, 11, -0.8], [2790, -70, 190, 6, -9, 0.6]],
  },
  "otilc-landing": {
    fundo: ["#b3b9bc", "#6d7478"], brilho: 0.18, telas: [
      { src: "otilc-landing-1.png", w: 1440, h: 900, x: 0, y: 0, z: 0, ry: 0, larg: 1180, pecas: [] },
      { src: "otilc-landing-2.png", w: 1440, h: 900, x: 90, y: 860, z: 60, ry: 0, larg: 1180, furo: "#0e0e0e", pecas: [[733, 459, 287, 358, 130], [1046, 459, 286, 358, 200]] },
    ],
    camera: [[0, 20, -150, 13, 17, -0.6], [235, -20, 360, 7, 6, 0.8], [150, 930, 0, 17, -16, -0.8]],
  },
  myfinpocket: {
    fundo: ["#17a57a", "#0a5a43"], brilho: 0.1, telas: [
      { src: "my-finpocket-1.png", w: 1901, h: 907, x: 0, y: 0, z: 0, ry: 0, larg: 1240, furo: "#030517", pecas: [[358, 342, 363, 143, 90], [738, 342, 363, 143, 130], [1119, 342, 363, 143, 170]] },
      { src: "my-finpocket-3.png", w: 536, h: 823, x: 760, y: 90, z: 260, ry: -14, larg: 330, pecas: [] },
    ],
    camera: [[190, 20, -330, 9, 16, 0.6], [-70, -30, 330, 7, -13, -0.7], [650, 60, 300, 4, 10, 0.7]],
  },
  "neo-estech": {
    fundo: ["#ff8f52", "#d9541f"], brilho: 0, telas: [
      { src: "neo-estech-1.png", w: 1440, h: 900, x: 0, y: 0, z: 0, ry: 0, larg: 1200, pecas: [] },
      { src: "neo-estech-2.png", w: 1440, h: 900, x: 1400, y: 0, z: 0, ry: -18, larg: 1200, furo: "#f4f4f4", pecas: [[653, 102, 374, 112, 80], [264, 238, 568, 403, 120], [848, 238, 568, 403, 190]] },
    ],
    camera: [[0, 0, -170, 12, -19, 0.6], [-60, 30, 260, 9, -5, -0.7], [1440, -50, 10, 9, 8, 0.7]],
  },
};
// Em qual parada cada tela é a protagonista.
const paradaDaTela = { otilc: [0, 1, 2], "otilc-landing": [0, 2], myfinpocket: [1, 2], "neo-estech": [0, 2] };

const compor = (id, c, escala) => {
  const W = 1280 * escala, H = 800 * escala, base = escala === 1 ? id : `${id}-g`;
  const telas = c.telas.map((t, i) => {
    const k = t.larg / t.w, alt = t.h * k;
    const pecas = t.pecas.map(([x, y, w, h, , raio = 9], j) =>
      `<div class="furo" style="left:${x * k}px;top:${y * k}px;width:${w * k}px;height:${h * k}px;border-radius:${raio}px;background:${t.furo}"></div><div class="peca" id="p-${i}-${j}" style="left:${x * k}px;top:${y * k}px;width:${w * k}px;height:${h * k}px;border-radius:${raio}px;background-image:url(../telas/${t.src});background-size:${t.larg}px ${alt}px;background-position:${-x * k}px ${-y * k}px"></div>`).join("");
    return `<div class="tela" style="width:${t.larg}px;height:${alt}px;margin:${-alt / 2}px 0 0 ${-t.larg / 2}px;transform:translate3d(${t.x}px,${t.y}px,${t.z}px) rotateY(${t.ry}deg)"><div class="vidro"><img src="../telas/${t.src}" alt="" /><div class="brilho" id="b-${i}"></div></div>${pecas}</div>`;
  }).join("\n        ");
  const lista = c.telas.flatMap((t, i) => t.pecas.map((p, j) => ({ id: `#p-${i}-${j}`, alt: p[4], j, parada: paradaDaTela[id][i] })));
  return [base, `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=${W}, height=${H}" />
<script src="../vendor/gsap.min.js"></script>
<style>
  body { margin: 0; }
  #root { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: radial-gradient(circle at 50% 38%, ${c.fundo[0]}, ${c.fundo[1]} 78%); }
  #palco { position: absolute; left: 0; top: 0; width: 1280px; height: 800px; transform: scale(${escala}); transform-origin: 0 0; perspective: 1500px; }
  #giro, #mundo { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform-style: preserve-3d; }
  #mundo { left: 0; top: 0; }
  .tela { position: absolute; left: 0; top: 0; transform-style: preserve-3d; }
  .vidro { position: absolute; inset: 0; border-radius: 14px; overflow: hidden; box-shadow: 0 60px 110px rgba(0, 0, 0, .42); }
  .vidro img { display: block; width: 100%; height: 100%; }
  .brilho { position: absolute; top: -20%; bottom: -20%; left: 0; width: 45%; background: linear-gradient(90deg, transparent, rgba(255, 255, 255, ${c.brilho}) 50%, transparent); }
  .furo { position: absolute; transform: translateZ(0.2px); }
  .peca { position: absolute; background-repeat: no-repeat; }
</style>
</head>
<body>
<div id="root" data-composition-id="${base}" data-start="0" data-duration="${DUR}" data-width="${W}" data-height="${H}" data-fps="60">
  <div id="palco">
    <div id="giro">
      <div id="mundo">
        ${telas}
      </div>
    </div>
  </div>
</div>
<script>
  const cam = ${JSON.stringify(c.camera)}, passo = ${DUR} / cam.length, viagem = 1.3;
  const tl = gsap.timeline({ paused: true });
  const mundo = ([x, y, z]) => ({ x: -x, y: -y, z: z });
  const giro = ([, , , rx, ry, rz]) => ({ rotationX: rx, rotationY: ry, rotationZ: rz });
  // Em cada parada a câmera deriva; entre paradas ela viaja. A última volta à primeira: o loop não tem emenda.
  const deriva = ([x, y, z, rx, ry, rz]) => [x + 34, y - 10, z + 70, rx - 2, ry * 0.45, rz * 0.2];
  gsap.set("#mundo", mundo(cam[0])); gsap.set("#giro", giro(cam[0])); gsap.set(".brilho", { xPercent: -130, skewX: -12 });
  cam.forEach((k, i) => {
    const t = i * passo, fim = deriva(k), prox = cam[(i + 1) % cam.length], parado = passo - viagem;
    for (const [alvo, f] of [["#mundo", mundo], ["#giro", giro]]) {
      tl.fromTo(alvo, f(k), { ...f(fim), duration: parado, ease: "sine.out", immediateRender: i === 0 }, t);
      tl.fromTo(alvo, f(fim), { ...f(prox), duration: viagem, ease: "expo.inOut", immediateRender: false }, t + parado);
    }
  });
  const paradas = ${JSON.stringify(paradaDaTela[id])};
  paradas.forEach((p, i) => tl.fromTo("#b-" + i, { xPercent: -130 }, { xPercent: 330, duration: 1.6, ease: "sine.inOut", immediateRender: false }, p * passo + 0.15));
  // As peças sobem da tela com sombra e voltam antes de a câmera sair.
  const chao = { z: 0.5, boxShadow: "0px 0px 0px rgba(0,0,0,0)" };
  for (const { id, alt, j, parada } of ${JSON.stringify(lista)}) {
    const t = parada * passo;
    gsap.set(id, chao);
    tl.to(id, { z: alt, boxShadow: "0px " + alt * 0.3 + "px " + alt * 0.55 + "px rgba(0,0,0,.45)", duration: 0.9, ease: "back.out(1.5)" }, t + 0.05 + j * 0.12);
    tl.to(id, { ...chao, duration: 0.5, ease: "power2.in" }, t + passo - viagem - 0.4 + j * 0.05);
  }
  window.__timelines = window.__timelines || {};
  window.__timelines["${base}"] = tl;
</script>
</body>
</html>
`];
};

mkdirSync(new URL("./cenas/", import.meta.url), { recursive: true });
for (const [id, c] of Object.entries(cenas))
  for (const escala of id === "otilc" ? [1, 1.25] : [1]) {
    const [nome, html] = compor(id, c, escala);
    writeFileSync(new URL(`./cenas/${nome}.html`, import.meta.url), html);
  }
