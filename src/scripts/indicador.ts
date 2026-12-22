// Mostra em que capítulo a rolagem está. Os capítulos são os elementos com data-cap, na ordem da página.
import { gsap, ScrollTrigger } from './motor';

export default function indicador() {
  const caixa = document.querySelector<HTMLElement>('.indicador')!;
  const lua = caixa.querySelector<HTMLElement>('.fase i')!, n = caixa.querySelector('.n')!, nome = caixa.querySelector('.nome')!;
  const caps = [...document.querySelectorAll<HTMLElement>('[data-cap]')];
  let topos: number[] = [], atual = -1;
  const mede = () => (topos = caps.map((c) => c.getBoundingClientRect().top + scrollY));
  const mostra = () => {
    const y = scrollY + innerHeight * 0.4;
    const i = topos.findLastIndex((t) => t <= y);
    if (i !== atual) {
      atual = i;
      caixa.classList.toggle('ativo', i >= 0);
      if (i >= 0) {
        n.textContent = String(i + 1);
        nome.textContent = caps[i].dataset.cap!;
        gsap.fromTo(nome, { y: 9, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' });
      }
    }
    if (i < 0) return;
    const fim = topos[i + 1] ?? document.documentElement.scrollHeight - innerHeight * 0.6;
    lua.style.transform = `translateX(${(-104 * gsap.utils.clamp(0, 1, (y - topos[i]) / (fim - topos[i]))).toFixed(1)}%)`;
  };
  ScrollTrigger.addEventListener('refresh', () => { mede(); mostra(); });
  addEventListener('scroll', mostra, { passive: true });
  mede();
  mostra();
}
