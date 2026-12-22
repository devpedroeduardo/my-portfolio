// Cena 11: uma câmera só anda para a frente. Cada tela tem uma distância; o tamanho é 1 / distância que falta.
import { adianta, filmar, gsap, type Quadro } from '../motor';

export default function mergulho({ raiz }: Quadro) {
  adianta(raiz);
  const um = (s: string) => raiz.querySelector(s) as HTMLElement;
  const palco = um('.palco'), sol = um('.sol'), brilho = um('.brilho');
  const telas = [...raiz.querySelectorAll<HTMLElement>('.voa')]
    .filter((el) => getComputedStyle(el).display !== 'none')
    .map((el) => ({ el, x: Number(el.dataset.x), y: Number(el.dataset.y), z: Number(el.dataset.z) }));
  const cam = { z: 0 };
  let W = innerWidth, H = innerHeight;

  const desenha = () => {
    for (const t of telas) {
      const d = t.z - cam.z;
      if (d < 0.22) {
        t.el.style.visibility = 'hidden';
        continue;
      }
      const e = 1 / d;
      // Perto demais da câmera, a tela some; longe, chega apagada.
      const o = Math.min(1, (d - 0.22) * 3) * gsap.utils.clamp(0.25, 1, 1.9 - d * 0.28);
      t.el.style.visibility = 'visible';
      t.el.style.opacity = o.toFixed(3);
      t.el.style.zIndex = String(Math.round(100 - d * 10));
      t.el.style.transform = `translate(${(t.x * W * 1.7 * e).toFixed(1)}px,${(t.y * H * 1.7 * e).toFixed(1)}px) scale(${e.toFixed(4)})`;
    }
  };
  const tl = filmar(raiz, { onRefresh: () => { W = innerWidth; H = palco.clientHeight; desenha(); } });
  tl.eventCallback('onUpdate', desenha);
  tl.to(cam, { z: 5.6, duration: 7.4, ease: 'power1.in' }, 0)
    .fromTo(sol, { scale: 0.17 }, { scale: 0.34, duration: 5, ease: 'power1.in' }, 0)
    .to(sol, { scale: 1.45, duration: 2.8, ease: 'power2.in' }, 5)
    .fromTo(brilho, { scale: 0.75 }, { scale: 1.5, duration: 6 }, 0)
    .to(brilho, { scale: 3.4, duration: 1.8, ease: 'power2.in' }, 6)
    .to(palco, { autoAlpha: 0, duration: 1.3 }, 7.9)
    .to({}, { duration: 0.2 }, 9.8);
  desenha();
  return () => telas.forEach(({ el }) => el.removeAttribute('style'));
}
