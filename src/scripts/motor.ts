// Motor do filme: um relógio só (Lenis no ticker do GSAP) e as cenas conduzidas pela rolagem.
// As cenas ficam presas por CSS (position: sticky dentro de um trilho mais alto que a tela), então
// montar uma cena tarde não muda o layout, e o menu atravessa qualquer uma.
// Sem JS, com movimento reduzido ou em tela baixa demais, nada disto existe: a página é estática.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { comMovimento } from './movimento';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/** A mesma condição está no script do <head> (MainLayout), que põe a classe antes da primeira pintura. */
export const FILME = comMovimento ? '(min-height: 560px)' : '(min-width: 99999px)'; // a segunda nunca é verdadeira
export const LARGA = '(min-width: 1024px)';

export interface Quadro {
  raiz: HTMLElement;
  larga: boolean;
}
export type Montar = (q: Quadro) => void | (() => void);

export let lenis: Lenis | null = null;
const mm = gsap.matchMedia();
const montadas = new Set<string>();
const fila = new Map<string, () => Promise<void>>();

/** Registra uma cena. O módulo só é baixado e montado quando ela chega perto da tela. */
export function cena(seletor: string, carregar: () => Promise<{ default: Montar }>) {
  const raiz = document.querySelector<HTMLElement>(seletor);
  if (!raiz) return;
  const montar = async () => {
    if (montadas.has(seletor)) return;
    montadas.add(seletor);
    const { default: fazer } = await carregar();
    mm.add({ filme: FILME, larga: LARGA }, (ctx) => {
      const { filme, larga } = ctx.conditions as { filme: boolean; larga: boolean };
      if (filme) return fazer({ raiz, larga });
    });
  };
  fila.set(seletor, montar);
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting || !matchMedia(FILME).matches) return;
      io.disconnect();
      montar();
    },
    { rootMargin: '120% 0px' },
  );
  io.observe(raiz);
}

/** A inércia da página é uma só, a do Lenis. A cena acompanha quase direto: isto só alisa o degrau da roda. */
export const SCRUB = 0.15;

/** Linha do tempo de uma cena presa: do momento em que ela prende até soltar. */
export function filmar(raiz: HTMLElement, extra: ScrollTrigger.Vars = {}) {
  // Animação contínua e camada promovida (will-change) só existem com a cena por perto: é a classe "viva".
  ScrollTrigger.create({ trigger: raiz, start: 'top bottom', end: 'bottom top', toggleClass: { targets: raiz, className: 'viva' } });
  return gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: raiz, start: 'top top', end: 'bottom bottom', scrub: SCRUB, invalidateOnRefresh: true, ...extra },
  });
}

/** Centro de um elemento dentro de um ancestral, sem contar transformações. */
export function noPalco(el: HTMLElement, ate: HTMLElement) {
  let x = el.offsetWidth / 2, y = el.offsetHeight / 2;
  for (let e: HTMLElement | null = el; e && e !== ate; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y };
}

/** Leva as animações com inércia direto ao ponto atual (depois de um salto). */
function assenta() {
  ScrollTrigger.update();
  ScrollTrigger.getAll().forEach((s) => {
    const t = s.getTween?.() as unknown as gsap.core.Tween | undefined;
    if (typeof t?.progress === 'function') t.progress(1);
  });
}

export function saltar(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo({ top: y, behavior: 'instant' });
  assenta();
}

/** Onde a rolagem precisa estar para um elemento aparecer. Dentro de um trilho, vale o ponto da cena. */
export function lugarDe(el: HTMLElement, ponto?: string): number {
  const trilho = el.closest<HTMLElement>('.trilho');
  const p = ponto ?? el.dataset.ponto;
  if (trilho && p !== undefined) {
    const topo = trilho.getBoundingClientRect().top + scrollY;
    return topo + Number(p) * (trilho.offsetHeight - innerHeight);
  }
  const folga = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const barra = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  return el.getBoundingClientRect().top + scrollY - folga - barra;
}

let iris: ((troca: () => void) => void) | null = null;
export const usarIris = (f: typeof iris) => (iris = f);

/** Menu: perto, rola; longe, corta para a seção (não faz a pessoa atravessar o filme inteiro). */
async function irPara(alvo: HTMLElement) {
  // Monta tudo antes, para a cena de destino já chegar pronta.
  await Promise.all([...fila.values()].map((m) => m()));
  const y = Math.max(0, Math.min(lugarDe(alvo), document.documentElement.scrollHeight - innerHeight));
  const chega = () => {
    alvo.tabIndex = -1;
    alvo.focus({ preventScroll: true });
  };
  if (Math.abs(y - scrollY) < innerHeight * 1.6) lenis?.scrollTo(y, { duration: 1.1, onComplete: chega });
  else if (iris) iris(() => { saltar(y); chega(); });
  else { saltar(y); chega(); }
}

function aoClicarAncora(e: MouseEvent) {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
  const alvo = a && document.querySelector<HTMLElement>(a.hash);
  if (!a || !alvo) return;
  e.preventDefault();
  history.pushState(null, '', a.hash);
  irPara(alvo);
}

/** Tab: se o elemento focado está coberto ou fora de cena, leva a rolagem até o ponto em que ele aparece. */
function aoFocar(e: FocusEvent) {
  const el = e.target as HTMLElement;
  if (!el.matches(':focus-visible') || el.closest('dialog, header')) return;
  const dono = el.closest<HTMLElement>('[data-foco]');
  requestAnimationFrame(() => {
    const r = el.getBoundingClientRect();
    const topo = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    const visivel = !!topo && (el.contains(topo) || topo.contains(el)) && r.top > 60 && r.bottom < innerHeight;
    const contato = el.closest<HTMLElement>('#contact');
    if (contato) {
      // O mergulho se desfaz por cima do contato: antes do topo dele, os campos ainda estão cobertos.
      const topo = lugarDe(contato);
      if (!visivel || scrollY < topo - 2) saltar(Math.max(topo, r.top + scrollY - innerHeight * 0.4));
    } else if (dono) {
      const y = lugarDe(dono, dono.dataset.foco);
      if (!visivel || Math.abs(y - scrollY) > innerHeight * 0.5) saltar(y);
    } else if (!visivel) saltar(r.top + scrollY - innerHeight * 0.4);
  });
}

export function ligar() {
  mm.add(FILME, () => {
    const l = (lenis = new Lenis({ autoRaf: false, lerp: 0.12, stopInertiaOnNavigate: true }));
    l.on('scroll', ScrollTrigger.update);
    const relogio = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(relogio);
    gsap.ticker.lagSmoothing(0);

    // Fontes, imagens e o formulário mudam a altura da página: refaz as medidas uma vez, com folga.
    let espera = 0, altura = document.body.scrollHeight;
    const ro = new ResizeObserver(() => {
      if (document.body.scrollHeight === altura) return;
      altura = document.body.scrollHeight;
      clearTimeout(espera);
      espera = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(document.body);

    // O estudo de caso para a rolagem da página enquanto está aberto.
    const modal = document.querySelector('dialog');
    const olho = new MutationObserver(() => (modal?.open ? l.stop() : l.start()));
    if (modal) olho.observe(modal, { attributes: true, attributeFilter: ['open'] });

    document.addEventListener('click', aoClicarAncora);
    document.addEventListener('focusin', aoFocar);
    return () => {
      document.removeEventListener('click', aoClicarAncora);
      document.removeEventListener('focusin', aoFocar);
      olho.disconnect();
      ro.disconnect();
      clearTimeout(espera);
      gsap.ticker.remove(relogio);
      l.destroy();
      lenis = null;
    };
  });
}

/** As imagens da cena começam a baixar quando ela é montada, não quando já estão na tela. */
export const adianta = (raiz: HTMLElement) =>
  raiz.querySelectorAll('img').forEach((i) => {
    i.loading = 'eager';
    i.decode().catch(() => {});
  });

export { gsap, ScrollTrigger };
