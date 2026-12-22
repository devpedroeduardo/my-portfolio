// Capítulo 5: a linha de ouro é o anel do capítulo anterior, deitado. A frase nasce dela e volta para ela; a linha
// fica de pé, abre a folha e encolhe até virar o fio da linha do tempo da experiência (cenas/experiencia.ts).
import { filmar, gsap, type Quadro } from '../motor';

export default function dobra({ raiz }: Quadro) {
  const um = (s: string) => raiz.querySelector(s) as HTMLElement;
  const folhas = um('.folhas'), linha = um('.linha'), borda = um('.borda'), palco = um('.palco'), cap = um('.cap');
  const a = um('.cima .display'), b = um('.baixo .display');
  const fio = document.querySelector<HTMLElement>('#experience .track')!, cheio = fio.querySelector<HTMLElement>('.fill')!;
  const c = { gira: 0, abre: 0 };
  let W = 1, H = 1, alvo = 0, cresce = 1;
  const mede = () => {
    W = palco.clientWidth;
    H = palco.clientHeight;
    const r = fio.getBoundingClientRect();
    alvo = r.left + r.width / 2;
    // De pé, a linha precisa passar das duas bordas da tela.
    cresce = Math.max(1, (H * 1.5) / W);
  };

  const desenha = () => {
    const mix = gsap.utils.interpolate as (x: number, y: number, t: number) => number;
    const comprido = W * mix(1, cresce, c.gira);
    linha.style.transform = `translateX(${((alvo - W / 2) * c.gira).toFixed(1)}px) rotate(${(90 * c.gira).toFixed(2)}deg) scaleX(${(comprido / W).toFixed(4)})`;
    if (c.abre <= 0) {
      folhas.style.clipPath = linha.style.clipPath = 'none';
      borda.style.opacity = '0';
      return;
    }
    // A folha se parte na linha: um vão que cresce para os dois lados.
    const esq = alvo * (1 - c.abre), dir = alvo + (W - alvo) * c.abre;
    folhas.style.clipPath = `polygon(0 0, ${esq}px 0, ${esq}px 100%, ${dir}px 100%, ${dir}px 0, 100% 0, 100% 100%, 0 100%)`;
    borda.style.transform = `translateX(${dir.toFixed(1)}px)`;
    borda.style.opacity = String(Math.min(1, c.abre * 6, (1 - c.abre) * 4));
    // As pontas correm até o trecho já aceso do fio de verdade.
    const topo = H / 2 - comprido / 2, k = gsap.utils.clamp(0, 1, c.abre * 7);
    const ini = gsap.utils.clamp(0, 1, (fio.getBoundingClientRect().top - topo) / comprido);
    const fim = gsap.utils.clamp(ini, 1, (cheio.getBoundingClientRect().bottom - topo) / comprido);
    const recua = gsap.utils.clamp(0, 1, (c.abre - 0.5) * 2);
    const brilho = `${(-3 * (1 - recua)).toFixed(2)}rem`;
    linha.style.clipPath = `inset(${brilho} ${((1 - mix(1, fim, recua)) * 100).toFixed(2)}% ${brilho} ${(ini * k * 100).toFixed(2)}%)`;
  };

  gsap.set(a, { yPercent: 130 });
  gsap.set(b, { yPercent: -130 });
  gsap.set(cap, { opacity: 0, y: 30 });
  const tl = filmar(raiz, { onRefresh: () => { mede(); desenha(); } });
  tl.eventCallback('onUpdate', desenha);
  tl.fromTo(palco, { opacity: 0 }, { opacity: 1, duration: 0.7 }, 0)
    .to(a, { yPercent: 0, duration: 2.2, ease: 'power3.out' }, 0.5)
    .to(b, { yPercent: 0, duration: 2.2, ease: 'power3.out' }, 0.8)
    .to(cap, { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out' }, 1.5)
    .to([a, b], { scale: 1.05, duration: 2 }, 2.9)
    .to(cap, { opacity: 0, y: 30, duration: 0.8 }, 4.9)
    .to(a, { yPercent: 130, duration: 1.4, ease: 'power2.in' }, 4.9)
    .to(b, { yPercent: -130, duration: 1.4, ease: 'power2.in' }, 4.9)
    .set([a, b], { opacity: 0 }, 6.35)
    .to(c, { gira: 1, duration: 1.7, ease: 'power2.inOut' }, 6)
    .to(c, { abre: 1, duration: 2, ease: 'power2.inOut' }, 7.5)
    .to(linha, { opacity: 0, duration: 0.4 }, 9.5)
    .set(palco, { visibility: 'hidden' }, 9.95)
    .to({}, { duration: 0.05 }, 9.95);
  mede();
  desenha();
  return () => [folhas, linha, borda].forEach((el) => el.removeAttribute('style'));
}
