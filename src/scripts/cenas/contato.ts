// Cena 12: o cartão de visita inclina e reflete com o ponteiro. No toque, a inclinação vem da rolagem.
import { gsap, SCRUB, type Quadro } from '../motor';

export default function contato({ raiz }: Quadro) {
  const mesa = raiz.querySelector<HTMLElement>('.mesa-cartao')!, cartao = raiz.querySelector<HTMLElement>('[data-cartao]')!;
  const luz = (x: number, y: number) => {
    cartao.style.setProperty('--mx', `${x * 100}%`);
    cartao.style.setProperty('--my', `${y * 100}%`);
  };
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) {
    gsap.fromTo(cartao, { rotateX: 14, rotateY: -10 }, { rotateX: -6, rotateY: 8, ease: 'none', scrollTrigger: { trigger: mesa, start: 'top bottom', end: 'bottom top', scrub: SCRUB, onUpdate: (s) => luz(1.1 - s.progress * 1.2, s.progress) } });
    return;
  }
  const solta = { duration: 0.6, ease: 'power3.out' };
  const rx = gsap.quickTo(cartao, 'rotateX', solta), ry = gsap.quickTo(cartao, 'rotateY', solta);
  const move = (e: PointerEvent) => {
    const r = mesa.getBoundingClientRect();
    const x = gsap.utils.clamp(-0.3, 1.3, (e.clientX - r.left) / r.width), y = gsap.utils.clamp(-0.3, 1.3, (e.clientY - r.top) / r.height);
    ry((x - 0.5) * 18);
    rx((0.5 - y) * 14);
    luz(x, y);
  };
  gsap.set(cartao, { rotateX: 5, rotateY: -8 });
  raiz.addEventListener('pointermove', move);
  return () => {
    raiz.removeEventListener('pointermove', move);
    cartao.removeAttribute('style');
  };
}
