// Rodapé: o nome gigante sobe de trás da curva do sol enquanto a página termina.
import { gsap, SCRUB, type Quadro } from '../motor';

export default function rodape({ raiz }: Quadro) {
  gsap.fromTo(raiz.querySelector('.giant'), { yPercent: -85 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: raiz, start: 'top bottom', end: 'max', scrub: SCRUB } });
}
