// Cena 6: o disco do túnel abre no mural. As fileiras correm com a rolagem e, com a velocidade, escorregam
// e entortam um pouco; quando a rolagem para, voltam.
import { adianta, filmar, gsap, lenis, type Quadro } from '../motor';

export default function mural({ raiz, larga }: Quadro) {
  adianta(raiz);
  const um = (s: string) => raiz.querySelector(s) as HTMLElement;
  const palco = um('.palco'), plano = um('.plane'), frase = um('.phrase');
  const fileiras = [...raiz.querySelectorAll<HTMLElement>('.row')];

  const tl = filmar(raiz);
  // Abre só depois do clarão do túnel. Antes disso o mural existe, mas não aparece.
  tl.set(palco, { opacity: 1, pointerEvents: 'auto' }, 0.7)
    .fromTo(palco, { clipPath: 'circle(0vmin at 50% 50%)' }, { clipPath: 'circle(125vmin at 50% 50%)', duration: 1.9, ease: 'power2.in' }, 0.7)
    .fromTo(um('.aro'), { scale: 0 }, { scale: 12.5, duration: 1.9, ease: 'power2.in' }, 0.7)
    .set(um('.aro'), { opacity: 0 }, 2.6)
    .set(palco, { clipPath: 'none' }, 2.6)
    .fromTo(plano, { rotateX: 58, rotateZ: -24, scale: 1.5 }, { rotateX: 0, rotateZ: 0, scale: 1.02, duration: 9 }, 0.9)
    .fromTo(frase, { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease: 'power3.out' }, 1.9)
    .to(frase, { y: -60, opacity: 0, duration: 1 }, 7.6)
    .to({}, { duration: 0.1 }, 9.9);
  fileiras.forEach((f) => {
    const d = Number(f.dataset.dir);
    tl.fromTo(f, { xPercent: -13 * d }, { xPercent: 13 * d, duration: 10 }, 0);
  });

  if (!larga) return;
  const mola = { duration: 0.5, ease: 'power3.out' };
  const puxa = fileiras.map((f) => ({ x: gsap.quickTo(f, 'x', mola), k: gsap.quickTo(f, 'skewX', mola), d: Number(f.dataset.dir) }));
  let parada = 0;
  const aoRolar = ({ velocity = 0 }: { velocity?: number }) => {
    if (!tl.scrollTrigger?.isActive) return;
    const v = gsap.utils.clamp(-60, 60, velocity);
    puxa.forEach((p) => { p.x(v * 2.4 * p.d); p.k(v * -0.09 * p.d); });
    clearTimeout(parada);
    parada = window.setTimeout(() => puxa.forEach((p) => { p.x(0); p.k(0); }), 90);
  };
  const l = lenis;
  l?.on('scroll', aoRolar);
  return () => { clearTimeout(parada); l?.off('scroll', aoRolar); };
}
