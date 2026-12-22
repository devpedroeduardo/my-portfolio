// Serviços: a régua. A rolagem escolhe o serviço; arrastar, clicar num nome ou usar as setas leva a rolagem até ele.
import { filmar, gsap, lugarDe, saltar, type Quadro } from '../motor';

const FOLGA = 0.35; // a mesma de src/components/Services.astro
const suave = gsap.parseEase('power2.inOut');

export default function servicos({ raiz, larga }: Quadro) {
  const um = <T extends HTMLElement>(s: string) => raiz.querySelector(s) as T;
  const fita = um('.fita'), conta = um('.conta b'), voz = um('.voz');
  const nomes = [...raiz.querySelectorAll<HTMLElement>('.nome')];
  const fichas = [...raiz.querySelectorAll<HTMLElement>('.ficha')];
  const riscos = [...raiz.querySelectorAll<HTMLElement>('.riscos i')];
  const n = nomes.length, limite = gsap.utils.clamp(0, n - 1);
  const passos = larga ? 30 : 20; // riscos entre dois serviços: múltiplo de 5, para o risco maior parar na agulha
  const est = { pos: 0 };
  let u = 20, ativo = -1, alvo = 0, arrasto: { x: number; pos: number; andou: boolean; i?: string } | null = null;

  const desenha = () => {
    const passo = u * passos;
    nomes.forEach((el, i) => {
      const d = i - est.pos, a = Math.abs(d);
      const perto = Math.max(0, 1 - a);
      el.style.visibility = a > 1.7 ? 'hidden' : 'visible';
      el.style.opacity = (0.32 + 0.68 * perto ** 1.5).toFixed(3);
      el.style.transform = `translate(-50%,-50%) translateX(${(d * passo).toFixed(1)}px) scale(${(0.7 + 0.3 * perto).toFixed(4)})`;
    });
    const x = -((est.pos * passo) % (u * 5));
    riscos.forEach((r) => (r.style.transform = `translateX(${x.toFixed(1)}px)`));
    const i = Math.round(limite(est.pos));
    if (i === ativo) return;
    ativo = i;
    conta.textContent = String(i + 1);
    fichas.forEach((f, k) => {
      f.classList.toggle('ativo', k === i);
      f.querySelector('a')!.tabIndex = k === i ? 0 : -1;
    });
  };
  const vai = (p: number, duration = 0.45) => {
    alvo = p;
    gsap.to(est, { pos: p, duration, ease: 'power3.out', overwrite: true, onUpdate: desenha });
  };

  // Cada serviço descansa no centro por um trecho da rolagem antes de dar lugar ao próximo.
  const relogio = { p: 0 };
  const tl = filmar(raiz, {
    onRefresh: () => {
      u = Math.max(larga ? 16 : 15, Math.round((innerWidth * (larga ? 0.47 : 0.88)) / passos));
      fita.style.setProperty('--u', `${u}px`);
      desenha();
    },
  });
  tl.to(relogio, { p: 1, duration: 1 }, 0);
  tl.eventCallback('onUpdate', () => {
    if (arrasto) return;
    const t = limite(relogio.p * (n - 1 + 2 * FOLGA) - FOLGA), i = Math.floor(t);
    const p = i + suave(gsap.utils.clamp(0, 1, (t - i - 0.28) / 0.44));
    if (Math.abs(p - alvo) > 0.0005) vai(p);
  });

  const escolhe = (i: number) => {
    const k = (i + n) % n;
    saltar(lugarDe(fichas[k], fichas[k].dataset.foco));
    vai(k, 0.7);
  };

  const ac = new AbortController(), { signal } = ac;
  raiz.querySelectorAll<HTMLButtonElement>('[data-passo]').forEach((b) =>
    b.addEventListener('click', () => {
      const k = (Math.round(alvo) + Number(b.dataset.passo) + n) % n;
      escolhe(k);
      voz.textContent = nomes[k].textContent;
    }, { signal }),
  );
  fita.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    arrasto = { x: e.clientX, pos: est.pos, andou: false, i: (e.target as HTMLElement).dataset.i };
    fita.setPointerCapture(e.pointerId);
    fita.classList.add('pega');
  }, { signal });
  fita.addEventListener('pointermove', (e) => {
    if (!arrasto) return;
    const dx = e.clientX - arrasto.x;
    if (Math.abs(dx) > 6) arrasto.andou = true;
    if (arrasto.andou) vai(gsap.utils.clamp(-0.3, n - 0.7, arrasto.pos - dx / (u * passos)), 0.2);
  }, { signal });
  const solta = (e: PointerEvent) => {
    if (!arrasto) return;
    const { x, pos, andou, i } = arrasto;
    arrasto = null;
    fita.classList.remove('pega');
    if (andou) {
      // Um empurrão curto já basta para passar ao vizinho.
      const p = pos - (e.clientX - x) / (u * passos);
      escolhe(limite(Math.round(p + Math.sign(p - pos) * 0.3)));
    } else if (e.type === 'pointerup' && i !== undefined) escolhe(Number(i));
  };
  fita.addEventListener('pointerup', solta, { signal });
  // No celular, o navegador cancela o toque quando o gesto vira rolagem vertical.
  fita.addEventListener('pointercancel', solta, { signal });

  desenha();
  return () => {
    ac.abort();
    gsap.killTweensOf(est);
    [...nomes, ...riscos].forEach((el) => el.removeAttribute('style'));
    fichas.forEach((f) => f.querySelector('a')!.removeAttribute('tabindex'));
  };
}
