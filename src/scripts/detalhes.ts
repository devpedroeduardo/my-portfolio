// Detalhes que atravessam a página. A abertura é só CSS; aqui ficam a íris do menu, o progresso, a luz e o ímã.
import { FILME, gsap, usarIris } from './motor';

export default function detalhes() {
  const um = (s: string) => document.querySelector<HTMLElement>(s)!;

  gsap.matchMedia().add(FILME, () => {
    const cortina = um('.iris-salto');
    usarIris((troca) => {
      gsap.killTweensOf(cortina);
      cortina.classList.add('ativa');
      gsap.timeline()
        .fromTo(cortina, { '--furo': '75vmax' }, { '--furo': '0vmax', duration: 0.3, ease: 'power2.in', onComplete: troca })
        .to(cortina, { '--furo': '75vmax', duration: 0.45, ease: 'power2.inOut', onComplete: () => cortina.classList.remove('ativa') }, '+=0.12');
    });
    gsap.fromTo(um('.fio'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
    return () => {
      usarIris(null);
      cortina.classList.remove('ativa');
    };
  });

  // Só com mouse: no toque não há ponteiro para acompanhar.
  gsap.matchMedia().add(`${FILME} and (hover: hover) and (pointer: fine)`, () => {
    const luz = um('.luz-cursor');
    const segue = { duration: 0.5, ease: 'power3.out' };
    const x = gsap.quickTo(luz, 'x', segue), y = gsap.quickTo(luz, 'y', segue);
    const move = (e: PointerEvent) => {
      if (!luz.classList.contains('viva')) {
        luz.classList.add('viva');
        gsap.set(luz, { x: e.clientX, y: e.clientY });
      }
      x(e.clientX);
      y(e.clientY);
    };
    addEventListener('pointermove', move, { passive: true });

    // Ímã: o botão principal acompanha o ponteiro por poucos pixels e volta com mola.
    const soltar = [...document.querySelectorAll<HTMLElement>('main .btn-sol, main .btn-noite')].map((b) => {
      const mola = { duration: 0.8, ease: 'elastic.out(1, 0.45)' };
      const bx = gsap.quickTo(b, 'x', mola), by = gsap.quickTo(b, 'y', mola);
      const puxa = (e: PointerEvent) => {
        const r = b.getBoundingClientRect();
        bx((e.clientX - r.left - r.width / 2) * 0.16);
        by((e.clientY - r.top - r.height / 2) * 0.28);
      };
      const larga = () => { bx(0); by(0); };
      b.addEventListener('pointermove', puxa);
      b.addEventListener('pointerleave', larga);
      return () => { b.removeEventListener('pointermove', puxa); b.removeEventListener('pointerleave', larga); };
    });
    return () => {
      removeEventListener('pointermove', move);
      luz.classList.remove('viva');
      soltar.forEach((f) => f());
    };
  });
}
