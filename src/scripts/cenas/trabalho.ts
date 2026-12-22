// Capítulo 2: riscar, depois construir. A luz corre pelo título e, atrás dela, o traço vira letra cheia.
import { filmar, gsap, type Quadro } from '../motor';

export default function trabalho({ raiz }: Quadro) {
  const um = (s: string) => raiz.querySelector(s) as HTMLElement;
  const cheio = um('.cheio'), traco = um('.traco'), luz = um('.luz'), guias = raiz.querySelectorAll('.guia');
  // A largura que interessa é a da linha mais comprida do título, não a da caixa.
  let larg = 0;
  const mede = () => {
    const r = document.createRange();
    r.selectNodeContents(cheio.querySelector('span')!);
    larg = r.getBoundingClientRect().width + 12;
  };
  const e = { x: 0 };
  const corre = () => {
    const x = e.x * larg;
    cheio.style.clipPath = e.x > 0.999 ? 'none' : `inset(-10% calc(100% - ${x.toFixed(1)}px) -20% -5%)`;
    traco.style.clipPath = `inset(-10% -10% -20% ${x.toFixed(1)}px)`;
    luz.style.transform = `translateX(${x.toFixed(1)}px)`;
  };
  // As linhas de construção chegam antes de a cena prender.
  gsap.fromTo(guias, { scaleX: 0 }, { scaleX: 1, ease: 'power1.inOut', stagger: 0.15, scrollTrigger: { trigger: raiz, start: 'top 75%', end: 'top top', scrub: 0.15 } });
  const tl = filmar(raiz, { onRefresh: () => { mede(); corre(); } });
  tl.eventCallback('onUpdate', corre);
  tl.to(luz, { opacity: 1, duration: 0.3 }, 0.3)
    .to(e, { x: 1, duration: 3, ease: 'power1.inOut' }, 0.4)
    .to(luz, { opacity: 0, duration: 0.4 }, 3.1)
    .to(guias, { opacity: 0, duration: 0.8 }, 3)
    .to({}, { duration: 0.1 }, 9.9);
  mede();
  corre();
  return () => [cheio, traco, luz].forEach((el) => el.removeAttribute('style'));
}
