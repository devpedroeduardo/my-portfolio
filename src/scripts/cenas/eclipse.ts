// Sob outra luz: o eclipse nasce do cursor do nome (fim da abertura), vai para a direita e um facho de luz
// varre o texto. No fim o sol escapa pela borda e toma a tela: é a cortina do capítulo 1.
import { montarEclipse } from '../eclipse-gl';
import { filmar, gsap, noPalco, ScrollTrigger, type Quadro } from '../motor';

export default function eclipse({ raiz, larga }: Quadro) {
  const canvas = raiz.querySelector('canvas')!, palco = raiz.querySelector<HTMLElement>('.palco')!;
  const cortina = raiz.querySelector<HTMLElement>('.cortina')!;
  const cursor = document.querySelector<HTMLElement>('.inicio .cursor')!;
  const c = { p: 0, raio: 0.02, x: 0, y: 0, facho: 0, angulo: larga ? -0.2 : -0.5, furo: 0 };
  const alvo = larga ? { x: 0.47, y: -0.03, raio: 0.3 } : { x: 0.02, y: -0.44, raio: 0.34 };
  // Posição do cursor na medida do shader: fração do menor lado, a partir do centro, com y para cima.
  let W = 1, H = 1, px = 0, py = 0;
  const mede = () => {
    W = palco.clientWidth;
    H = palco.clientHeight;
    const p = noPalco(cursor, document.querySelector<HTMLElement>('.inicio .palco')!);
    px = p.x;
    py = p.y;
    // A cortina cresce de onde o sol escapa: a borda da lua, em cima à direita.
    const m = Math.min(W, H);
    cortina.style.left = `${W / 2 + (alvo.x + 0.72 * alvo.raio) * m}px`;
    cortina.style.top = `${H / 2 - (alvo.y + 0.69 * alvo.raio) * m}px`;
  };
  mede();
  const menor = () => Math.min(W, H);
  const buraco = () => Math.pow(c.furo, 1.9) * Math.hypot(W, H);
  const nasce = { x: () => (px - W / 2) / menor(), y: () => (H / 2 - py) / menor() };

  const gl = montarEclipse(canvas, {
    progresso: () => c.p,
    // A lua nunca é maior que um terço da abertura: a coroa aparece em volta dela desde o primeiro quadro.
    raio: () => (c.furo > 0.999 ? c.raio : Math.min(c.raio, (buraco() / menor()) * 0.34)),
    centro: () => [c.x, c.y],
    facho: () => [c.facho, c.angulo],
  });
  if (!gl) raiz.classList.add('semgl');

  // O palco inteiro abre de um círculo no cursor. Coberto ou fora de cena, o canvas não desenha.
  const abre = () => {
    const cheio = c.furo > 0.999;
    palco.style.clipPath = cheio ? 'none' : `circle(${buraco().toFixed(1)}px at ${px.toFixed(1)}px ${py.toFixed(1)}px)`;
    palco.style.pointerEvents = c.furo > 0.4 ? 'auto' : 'none';
  };
  const vigia = ScrollTrigger.create({ trigger: raiz, start: 'top top', end: 'bottom top', onToggle: (s) => (canvas.style.display = s.isActive ? 'block' : 'none') });
  canvas.style.display = vigia.isActive ? 'block' : 'none';

  const palavras = [...raiz.querySelectorAll<HTMLElement>('.w')];
  const titulo = palavras.filter((w) => w.closest('h2')), falas = [...raiz.querySelectorAll('.falas p')];
  const texto = falas.map((f) => f.querySelectorAll('.w'));
  gsap.set(titulo, { opacity: 0 });
  texto.forEach((t) => gsap.set(t, { opacity: 0 }));
  const tl = filmar(raiz, { onRefresh: () => { mede(); abre(); } });
  tl.eventCallback('onUpdate', abre);
  tl.to(c, { furo: 1, duration: 4 }, 0)
    .fromTo(c, { x: nasce.x, y: nasce.y, raio: alvo.raio * 0.72 }, { raio: alvo.raio * 0.74, duration: 2.4, immediateRender: false }, 0)
    .to(c, { x: alvo.x, y: alvo.y, duration: 5, ease: 'power2.inOut' }, 1.2)
    .to(c, { raio: alvo.raio, duration: 4, ease: 'power1.inOut' }, 2.4)
    // O facho acende no alto e desce varrendo o texto; as palavras acendem com ele.
    .to(c, { facho: 1, duration: 2.6, ease: 'power1.out' }, 4)
    .to(c, { angulo: larga ? -0.56 : -0.92, duration: 18, ease: 'power1.inOut' }, 4)
    .fromTo(titulo, { opacity: 0, y: 46 }, { opacity: 1, y: 0, duration: 2, stagger: 0.55, ease: 'power3.out' }, 5)
    .to(texto[0], { opacity: 1, duration: 1.1, stagger: 0.17 }, 7)
    .to(falas[0], { opacity: 0, y: -22, duration: 1, ease: 'power1.in' }, 14)
    .to(texto[1], { opacity: 1, duration: 1.1, stagger: 0.14 }, 15)
    // O sol escapa, a luz cresce a partir dele e cobre tudo.
    .to(c, { p: 1, duration: 6, ease: 'power1.in' }, 22)
    .to(c, { facho: 0, duration: 3 }, 25)
    .fromTo(cortina, { scale: 0 }, { scale: 1, duration: 4.6, ease: 'power3.in' }, 26.6)
    .to({}, { duration: 0.4 }, 31.2);
  abre();
  return () => {
    gl?.destruir();
    raiz.classList.remove('semgl');
    palco.removeAttribute('style');
    // Um canvas que perdeu o contexto não volta: troca por um novo para a próxima montagem.
    const novo = canvas.cloneNode() as HTMLCanvasElement;
    novo.removeAttribute('style');
    canvas.replaceWith(novo);
    gsap.set([palavras, falas], { clearProps: 'all' });
  };
}
