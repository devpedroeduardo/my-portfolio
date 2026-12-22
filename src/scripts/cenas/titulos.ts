// Títulos que sobem de uma máscara, linha a linha. O texto continua inteiro no HTML e para leitor de tela:
// só ganha spans por palavra.
import { gsap, type Quadro } from '../motor';

export default function titulos({ raiz }: Quadro) {
  const antes = new Map<HTMLElement, string>();
  raiz.querySelectorAll<HTMLElement>('[data-titulo]').forEach((h) => {
    antes.set(h, h.innerHTML);
    const palavras = (h.textContent ?? '').trim().split(/\s+/).map((p) => {
      const fora = document.createElement('span'), dentro = document.createElement('span');
      fora.className = 'palavra';
      dentro.textContent = p;
      fora.append(dentro);
      return fora;
    });
    h.replaceChildren(...palavras.flatMap((p, i) => (i ? [' ', p] : [p])));
    // Palavras com o mesmo topo são da mesma linha e sobem juntas.
    const topos = [...new Set(palavras.map((p) => p.offsetTop))];
    gsap.from(palavras.map((p) => p.firstElementChild), {
      yPercent: 115,
      duration: 0.9,
      ease: 'power4.out',
      delay: (i) => topos.indexOf(palavras[i].offsetTop) * 0.13,
      scrollTrigger: { trigger: h, start: 'top 88%' },
    });
  });
  return () => antes.forEach((html, h) => (h.innerHTML = html));
}
