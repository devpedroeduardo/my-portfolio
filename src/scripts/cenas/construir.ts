// Capítulo 6: as peças chegam amontoadas no chão da cena, abaixo da seção anterior, e só se mexem quando ela
// já saiu da tela. Cada uma salta do monte para o seu lugar, a fileira de baixo primeiro.
import { filmar, gsap, noPalco, type Quadro } from '../motor';

export default function construir({ raiz, larga }: Quadro) {
  const [cima, baixo] = [...raiz.querySelectorAll('.fileira')].map((f) => [...f.children] as HTMLElement[]);
  const palco = raiz.querySelector<HTMLElement>('.palco')!, bola = raiz.querySelector<HTMLElement>('.bola'), chao = raiz.querySelector('.chao');
  const todas = [...baixo, ...cima], N = todas.length;
  // O monte: três camadas, a de baixo mais larga. Sempre o mesmo desenho.
  const camadas = larga ? [0.5, 0.33, 0.17] : [0.45, 0.33, 0.22];
  const nivel = (i: number) => (i < N * camadas[0] ? 0 : i < N * (camadas[0] + camadas[1]) ? 1 : 2);
  const monte = (p: HTMLElement) => {
    const i = (todas.indexOf(p) * 5) % N, n = nivel(i);
    const antes = Array.from({ length: i }, (_, k) => k).filter((k) => nivel(k) === n).length;
    const quantas = Array.from({ length: N }, (_, k) => k).filter((k) => nivel(k) === n).length;
    const lado = p.offsetWidth, alto = p.offsetHeight, c = noPalco(p, palco);
    const x = palco.clientWidth / 2 + (antes - (quantas - 1) / 2) * lado * 1.13;
    const y = innerHeight * 0.98 - alto * (0.55 + n * 0.86);
    return { x: x - c.x, y: y - c.y, rotate: ((i * 47) % 64) - 32 };
  };
  gsap.set(chao, { scaleX: 0 });
  const tl = filmar(raiz);
  const salta = (pecas: HTMLElement[], de: number, passo: number) =>
    pecas.forEach((p, i) => {
      const t = de + ((i * 5 + 2) % pecas.length) * passo; // ordem embaralhada, sempre a mesma
      tl.fromTo(p, { x: () => monte(p).x, rotate: () => monte(p).rotate }, { x: 0, rotate: 0, duration: 1.9, ease: 'power1.inOut', immediateRender: true }, t)
        .fromTo(p, { y: () => monte(p).y }, { y: () => -p.offsetWidth * 0.55, duration: 1.2, ease: 'power2.out', immediateRender: true }, t)
        .to(p, { y: 0, duration: 0.7, ease: 'power2.in' }, t + 1.2)
        .set(p, { zIndex: 2 }, t);
    });
  tl.to(chao, { scaleX: 1, duration: 2, ease: 'power2.out' }, 0);
  salta(baixo, 0.2, 2.6 / baixo.length);
  salta(cima, 3, 2.2 / cima.length);
  if (bola) tl.fromTo(bola, { x: () => innerWidth * 0.6, rotate: 540 }, { x: 0, rotate: 0, duration: 2.8, ease: 'power2.out' }, 4.4);
  tl.to({}, { duration: 1.4 });
}
