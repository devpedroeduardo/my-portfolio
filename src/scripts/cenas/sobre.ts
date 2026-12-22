// Quem é o Pedro: a lua desliza de cima da foto, a coroa acende em volta e a frase acende palavra por palavra.
import { gsap, SCRUB, type Quadro } from '../motor';

export default function sobre({ raiz }: Quadro) {
  const retrato = raiz.querySelector('.retrato'), lead = raiz.querySelector('.lead');
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: retrato, start: 'top 85%', end: 'center 50%', scrub: SCRUB } })
    .fromTo(raiz.querySelector('.lua'), { xPercent: 0, yPercent: 0 }, { xPercent: 88, yPercent: -62, duration: 1, ease: 'power1.inOut' }, 0)
    .fromTo(raiz.querySelector('.halo'), { opacity: 0.35, scale: 0.86 }, { opacity: 1, scale: 1, duration: 1 }, 0);
  gsap.fromTo(raiz.querySelectorAll('.w'), { opacity: 0.3 }, { opacity: 1, ease: 'none', stagger: 0.12, duration: 0.5, scrollTrigger: { trigger: lead, start: 'top 82%', end: 'bottom 52%', scrub: SCRUB } });
  gsap.from(raiz.querySelectorAll('.fatos > div'), { y: 36, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: raiz.querySelector('.fatos'), start: 'top 88%' } });
}
