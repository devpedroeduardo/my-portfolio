// Cena 7: a posição de cada tela é uma mistura de quatro formações (espalhada, linha, círculo, arco).
// A linha do tempo só anda com os pesos; o desenho é uma conta por quadro.
import { adianta, filmar, gsap, type Quadro } from '../motor';

export default function coroa({ raiz, larga }: Quadro) {
  adianta(raiz);
  const um = (s: string) => raiz.querySelector(s) as HTMLElement;
  const telas = [...raiz.querySelectorAll<HTMLElement>('.tela')].filter((t) => t.checkVisibility());
  const N = telas.length, meio = (N - 1) / 2;
  const m = { linha: 0, roda: 0, arco: 0, giro: 0, solta: 0, desliza: 0, cai: 0 };
  let W = innerWidth, H = innerHeight, L = 200;

  // Espalhadas: posições fixas, longe do centro, com profundidades diferentes.
  const solto = telas.map((_, i) => {
    const a = i * 2.4 + 0.5, r = 0.1 + 0.4 * Math.sqrt((i + 0.4) / N);
    return { x: Math.cos(a) * r * 1.05, y: Math.sin(a) * r * 1.02, g: ((i * 47) % 50) - 25, e: 1.05 + ((i * 0.37) % 0.75), v: 0.5 + ((i * 0.53) % 1) };
  });
  const mix = gsap.utils.interpolate as (a: number, b: number, t: number) => number;
  const rad = Math.PI / 180;
  // Na linha as telas crescem e viram duas tiras de filme, uma para cada lado.
  const cheia = larga ? 1.3 : 2.6;

  const desenha = () => {
    telas.forEach((el, i) => {
      const s = solto[i], k = i - meio;
      // 1. Espalhada, vindo de perto da câmera.
      const ex = mix(1.9, 1, m.solta);
      let x = s.x * W * ex, y = (s.y * ex - (m.solta - 1) * 0.1 * s.v) * H, g = s.g, e = s.e * mix(1.8, 1, m.solta);
      // 2. Linha, atravessando a tela.
      const lado = i % 2 ? 1 : -1;
      const lx = k * L * cheia * 0.56 + m.desliza * W * lado;
      const ly = lado * L * cheia * 0.37;
      // Cada tela troca de formação um pouco depois da anterior.
      const atraso = (w: number) => gsap.utils.clamp(0, 1, w * 1.35 - (i / N) * 0.35);
      const wl = atraso(m.linha), wr = atraso(m.roda), wa = m.arco;
      x = mix(x, lx, wl); y = mix(y, ly + Math.sin(k * 0.9 + m.desliza * 6) * L * 0.05, wl); g = mix(g, 0, wl); e = mix(e, cheia, wl);
      // 3. Círculo em volta do eclipse e 4. arco: o mesmo círculo, maior e com o centro abaixo da tela.
      const raio = mix(larga ? H * 0.385 : Math.min(W * 0.385, H * 0.27), larga ? W * 0.62 : W * 1.05, wa);
      const cy = mix(0, larga ? H * 0.5 + W * 0.62 - L * 0.62 : H * 0.5 + W * 1.05 - L * 0.9, wa);
      const passo = mix(360 / N, larga ? 13.5 : 17, wa);
      const ang = k * passo + m.giro;
      const rx = Math.sin(ang * rad) * raio, ry = cy - Math.cos(ang * rad) * raio;
      x = mix(x, rx, wr); y = mix(y, ry, wr); g = mix(g, ang, wr); e = mix(e, mix(larga ? 0.62 : 0.86, larga ? 1.02 : 1.1, wa), wr);
      y += m.cai * H * 0.6;
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${g.toFixed(2)}deg) scale(${e.toFixed(3)})`;
      el.style.zIndex = String(wr > 0.5 ? 1 : Math.round(s.e * 10));
    });
  };
  const mede = () => { W = innerWidth; H = um('.palco').clientHeight; L = telas[0].offsetWidth; };

  const palco = um('.palco'), disco = um('.eclipse-css'), frase = um('.meio'), abre = um('.abre');
  const tl = filmar(raiz, { onRefresh: () => { mede(); desenha(); } });
  tl.eventCallback('onUpdate', desenha);
  gsap.set(frase, { yPercent: -50 });
  // O fundo escurece o mural e as telas "descolam" dele.
  tl.fromTo(palco, { opacity: 0 }, { opacity: 1, duration: 1 }, 0.15)
    .set(palco, { pointerEvents: 'auto' }, 0.6)
    .to(m, { solta: 1, duration: 2.2, ease: 'power2.out' }, 0.1)
    .to(m, { linha: 1, duration: 1.5, ease: 'power2.inOut' }, 2)
    .fromTo(m, { desliza: larga ? 0.3 : 0.7 }, { desliza: larga ? -0.3 : -0.7, duration: 3 }, 2)
    .to(m, { roda: 1, duration: 1.7, ease: 'power2.inOut' }, 4)
    .fromTo(m, { giro: -230 }, { giro: 0, duration: 4.4, ease: 'power1.out' }, 4)
    .fromTo(disco, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.3, ease: 'power3.out' }, 4.3)
    .fromTo(frase, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'power2.out' }, 5)
    .to(frase, { opacity: 0, scale: 0.9, duration: 0.5 }, 7.6)
    .to(m, { arco: 1, duration: 1.7, ease: 'power2.inOut' }, 7.8)
    .to(disco, { y: () => H * (larga ? 0.62 : 0.55), scale: larga ? 1.7 : 1.5, duration: 1.7, ease: 'power2.inOut' }, 7.8)
    .fromTo(abre, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 8.7)
    // Saída: o arco afunda e o sol sobe para o centro, onde vira o disco do filme (cena 8).
    .to(m, { cai: 1, duration: 0.95, ease: 'power2.in' }, 10.1)
    .to(abre, { y: () => -H * 0.6, duration: 0.95, ease: 'power2.in' }, 10.1)
    .to(disco, { y: 0, scale: () => (0.4 * Math.min(W, H)) / disco.offsetWidth, duration: 0.95, ease: 'power2.inOut' }, 10.1)
    .to({}, { duration: 0.35 }, 11.4);
  mede();
  desenha();
  return () => telas.forEach((el) => el.removeAttribute('style'));
}
