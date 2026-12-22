// Como eu trabalho: quatro painéis caem um sobre o outro. A rolagem é medida nas marcas paradas (.mark),
// porque os painéis ficam presos. Em cada linha do tempo, 0 a 100 = o painel entrar e ser coberto.
import { gsap, SCRUB, type Quadro } from '../motor';

export default function metodo({ raiz }: Quadro) {
  const paineis = [...raiz.querySelectorAll<HTMLElement>('[data-panel]')];
  const marcas = [...raiz.querySelectorAll<HTMLElement>('.mark')];

  // Em tela estreita o texto vai quase até a borda: o painel gira menos e pelo centro, para nenhuma letra sair.
  const solto = innerWidth >= 1280;
  if (!solto) gsap.set(paineis, { transformOrigin: '50% 50%' });

  paineis.forEach((painel, i) => {
    const lado = i % 2 ? -1 : 1;
    // Cai girando e assenta.
    gsap.fromTo(painel, { rotate: (solto ? 11 : 2.4) * lado }, {
      rotate: 0,
      ease: 'power1.in',
      scrollTrigger: { trigger: marcas[i], start: 'top bottom', end: 'top top', scrub: SCRUB },
    });
    if (i < 3) {
      const rec = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: marcas[i + 1], start: 'top bottom', end: 'top top', scrub: SCRUB } });
      rec.to(painel.querySelector('.face'), { scale: 0.9, rotate: -2 * lado, duration: 1 }, 0)
        .to(painel.querySelector('.penumbra'), { opacity: 0.6, duration: 1 }, 0);
    }
  });

  const filme = (i: number) =>
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: marcas[i], start: 'top bottom', end: 'bottom top', scrub: SCRUB } });
  const $ = gsap.utils.selector(raiz);
  const um = (s: string) => raiz.querySelector(s)!;
  const fim = (tl: gsap.core.Timeline) => tl.to({}, { duration: 0.01 }, 99.99);

  // 1. O nó corre pela própria linha até virar o contorno; o produto aparece dentro.
  const a = filme(0);
  const fio = um('.novelo') as unknown as SVGPathElement;
  const total = fio.getTotalLength(), no = (total * Number(fio.dataset.no)) / (Number(fio.dataset.no) + Number(fio.dataset.janela));
  const t = { de: 0, ate: no };
  const risca = () => {
    fio.setAttribute('stroke-dasharray', `${Math.max(1, t.ate - t.de).toFixed(1)} ${(total * 2).toFixed(1)}`);
    fio.setAttribute('stroke-dashoffset', (-t.de).toFixed(1));
  };
  risca();
  a.eventCallback('onUpdate', risca);
  a.to(t, { de: no, duration: 26, ease: 'power1.inOut' }, 26)
    .to(t, { ate: total, duration: 20, ease: 'power1.inOut' }, 28)
    .from($('.papel, .topo, .bolas'), { opacity: 0, duration: 4 }, 46)
    .from($('.peca'), { scale: 0, transformOrigin: '50% 50%', duration: 5, stagger: 1.3, ease: 'back.out(1.5)' }, 47)
    .fromTo($('.certo'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 55)
    .fromTo($('.certo'), { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 3.5 }, 55);
  fim(a);

  // 2. A pilha se abre, a luz desce acendendo cada camada e volta.
  const b = filme(1);
  const planos = $('.camada') as unknown as SVGGElement[];
  planos.forEach((c) => b.fromTo(c, { y: 520 - Number(c.dataset.y) }, { y: 0, duration: 20, ease: 'power2.out' }, 22));
  const porOrdem = [...planos].sort((x, y) => Number(x.dataset.n) - Number(y.dataset.n));
  b.fromTo($('.pulso'), { opacity: 0 }, { opacity: 1, duration: 2 }, 34)
    .fromTo($('.pulso'), { attr: { cy: 60 } }, { attr: { cy: 750 }, duration: 16, ease: 'none' }, 36)
    .fromTo($('.raio'), { attr: { y2: 60 } }, { attr: { y2: 750 }, duration: 16, ease: 'none' }, 36)
    .to($('.pulso'), { attr: { cy: 60 }, duration: 12, ease: 'power1.inOut' }, 55);
  porOrdem.forEach((c, i) => b.fromTo(c.querySelector('.plano'), { stroke: '#f6fbfb', strokeWidth: 5 }, { stroke: '#ffb21a', strokeWidth: 14, duration: 1.6 }, 40.4 + i * 5.2));
  fim(b);

  // 3. Dez correm, uma entra, nove voltam.
  const c = filme(2);
  const corre = $('.buyer') as HTMLElement[];
  corre.forEach((el, n) => {
    const volta = parseFloat(el.style.getPropertyValue('--volta'));
    c.fromTo(el, { x: 430 }, { x: 0, duration: 22, ease: 'power2.in' }, 22);
    if (n) c.to(el, { x: volta, duration: 22, ease: 'power3.out' }, 44);
    else c.to(el, { x: -268, duration: 9 }, 44).to(el, { opacity: 0, duration: 1 }, 53);
  });
  gsap.set($('.wins'), { opacity: 1 });
  c.fromTo($('.dot'), { opacity: 1 }, { opacity: (i) => (i ? 0 : 1), duration: 5 }, 44);
  c.fromTo($('.tail'), { opacity: 0.45 }, { opacity: 0, duration: 5 }, 40);
  c.fromTo($('.wave'), { opacity: 0, scale: 1, svgOrigin: '710 500' }, { opacity: 0.8, duration: 0.5 }, 44).to($('.wave'), { opacity: 0, scale: 1.9, duration: 16, ease: 'power2.out' }, 44.5);
  c.fromTo($('.sold'), { scale: 0, svgOrigin: '710 500' }, { scale: 0.29, duration: 1 }, 52.5).to($('.sold'), { scale: 1, duration: 13, ease: 'back.out(1.6)' }, 53.5);
  fim(c);

  // 4. Pensar risca, construir encaixa as cunhas, entregar acende. Cada palavra acende na sua vez.
  const d = filme(3);
  const palavras = paineis[3].querySelectorAll('.ln');
  d.fromTo(palavras, { opacity: 0.5 }, { opacity: 1, duration: 3, stagger: 11 }, 22);
  d.fromTo($('.planta > *'), { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 9, stagger: 1.6, ease: 'power1.inOut' }, 18);
  $('.cunha').forEach((el, i) => {
    const ang = (Number((el as HTMLElement).dataset.ang) - 90) * (Math.PI / 180);
    const de = 32 + ((i * 5) % 12) * 0.95;
    d.fromTo(el, { x: Math.cos(ang) * 420, y: Math.sin(ang) * 420, opacity: 0 }, { x: 0, y: 0, duration: 6, ease: 'power3.in' }, de).to(el, { opacity: 1, duration: 1.5 }, de);
  });
  d.fromTo($('.aceso'), { opacity: 0 }, { opacity: 1, duration: 3 }, 49);
  d.to($('.planta'), { opacity: 0, duration: 4 }, 49);
  d.fromTo($('.corona'), { opacity: 0, scale: 0.7, svgOrigin: '690 500' }, { opacity: 1, scale: 1, duration: 8, ease: 'power2.out' }, 49);
  // Saída: o painel vira e deixa ver o túnel por trás.
  if (solto) d.to(paineis[3], { rotate: -5, duration: 38, ease: 'power1.in' }, 58);
  fim(d);
}
