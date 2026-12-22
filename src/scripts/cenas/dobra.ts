// Capítulo 5: a linha de ouro é o anel do capítulo anterior, deitado. A folha acende em volta dela, a frase
// nasce dela, a folha dobra e a página de baixo aparece.
import { filmar, gsap, type Quadro } from '../motor';

export default function dobra({ raiz }: Quadro) {
  const um = (s: string) => raiz.querySelector(s) as HTMLElement;
  const cima = um('.cima'), baixo = um('.baixo'), linha = um('.linha'), palco = um('.palco');
  const a = cima.querySelector('.display'), b = baixo.querySelector('.display'), cap = um('.cap');
  gsap.set(a, { yPercent: 130 });
  gsap.set(b, { yPercent: -130 });
  gsap.set(cap, { opacity: 0, y: 30 });
  const tl = filmar(raiz);
  tl.fromTo(palco, { opacity: 0 }, { opacity: 1, duration: 0.7 }, 0)
    .to(a, { yPercent: 0, duration: 2.4, ease: 'power3.out' }, 0.5)
    .to(b, { yPercent: 0, duration: 2.4, ease: 'power3.out' }, 0.8)
    .to(cap, { opacity: 1, y: 0, duration: 1.4, ease: 'power2.out' }, 1.6)
    .to([a, b], { scale: 1.05, duration: 2.4 }, 3)
    .to(cima, { '--fio': 1, duration: 0.6 }, 4.7)
    .to(baixo, { '--fio': 1, duration: 0.6 }, 5.7)
    .to(cima, { rotateX: 88, duration: 2.8, ease: 'power2.in' }, 4.8)
    .to(cima.querySelector('.sombra'), { opacity: 0.45, duration: 2.4 }, 5)
    .to(baixo, { rotateX: 88, duration: 2.8, ease: 'power2.in' }, 6)
    .to(baixo.querySelector('.sombra'), { opacity: 0.35, duration: 2.4 }, 6.2)
    .to(linha, { opacity: 0, scaleX: 1.6, duration: 1 }, 8.8)
    .set(palco, { visibility: 'hidden' }, 9.9)
    .to({}, { duration: 0.1 }, 9.9);
}
