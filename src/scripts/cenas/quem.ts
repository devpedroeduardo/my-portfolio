// Capítulo 1: chega no instante em que a tela já é toda sol. O título sobe, a lua entra por trás dele, cresce e
// escurece tudo: é o fundo da apresentação, que vem logo abaixo.
import { filmar, gsap, type Quadro } from '../motor';

export default function quem({ raiz, larga }: Quadro) {
  const lua = raiz.querySelector<HTMLElement>('.lua')!, blocos = raiz.querySelectorAll('.bloco');
  gsap.set(blocos, { y: () => innerHeight * 0.6 });
  // Raio em fração da diagonal; x e y em porcentagem da tela.
  const l = { x: -16, y: 82, r: larga ? 0.2 : 0.17 };
  const passa = () => (lua.style.clipPath = l.r > 1.15 ? 'none' : `circle(${(l.r * Math.hypot(innerWidth, innerHeight)).toFixed(1)}px at ${l.x.toFixed(2)}% ${l.y.toFixed(2)}%)`);
  passa();
  const tl = filmar(raiz);
  tl.eventCallback('onUpdate', passa);
  tl.set(raiz.querySelector('.palco'), { opacity: 1, pointerEvents: 'auto' }, 0.01)
    .to(blocos, { y: 0, duration: 1.7, ease: 'power3.out' }, 0)
    .to(l, { x: 74, y: 40, duration: 3.6, ease: 'sine.inOut' }, 1)
    .to(l, { r: 1.2, duration: 2, ease: 'power2.in' }, 3.4)
    .to({}, { duration: 0.1 }, 6.2);
}
