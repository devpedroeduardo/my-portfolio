// Experiência: o fio de ouro desce com a leitura e, em cada item, a lua sai de cima do sol até a fase dele.
import { gsap, SCRUB, type Quadro } from '../motor';

export default function experiencia({ raiz }: Quadro) {
  gsap.fromTo(raiz.querySelector('.fill'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: raiz.querySelector('.timeline'), start: 'top 60%', end: 'bottom 75%', scrub: SCRUB } });
  raiz.querySelectorAll<HTMLElement>('.phase').forEach((f) => {
    gsap.fromTo(f, { '--cover': 1 }, { '--cover': Number(f.dataset.cover), ease: 'none', scrollTrigger: { trigger: f, start: 'top 98%', end: 'top 55%', scrub: SCRUB } });
  });
}
