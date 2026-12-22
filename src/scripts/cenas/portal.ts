// Cena 5: anéis e poeira em profundidade, desenhados em canvas 2D. Tudo sai da posição da câmera (cam.z),
// então a cena anda para frente e para trás com a rolagem e não roda sozinha.
import { filmar, gsap, type Quadro } from '../motor';

export default function portal({ raiz, larga }: Quadro) {
  const tela = raiz.querySelector('canvas')!;
  const g = tela.getContext('2d', { alpha: false })!;
  const cam = { z: 0, luz: 0.32 };
  const acaso = gsap.utils.random;
  const aneis = Array.from({ length: larga ? 16 : 12 }, (_, i) => ({ z: 1.1 + i * 0.62, a: i * 1.7 }));
  const po = Array.from({ length: larga ? 220 : 110 }, () => {
    const a = acaso(0, Math.PI * 2), r = acaso(0.35, 1.7);
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: acaso(0.3, 11), t: acaso(0.6, 1.7) };
  });
  let W = 0, H = 0, F = 0;
  const mede = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = tela.width = Math.round(tela.clientWidth * d);
    H = tela.height = Math.round(tela.clientHeight * d);
    F = Math.min(W, H) * 0.62;
  };
  // O túnel faz uma curva leve: quanto mais longe o anel, mais o centro dele se desloca.
  const curva = (z: number) => [Math.sin(z * 0.42) * 0.16 - Math.sin(cam.z * 0.42) * 0.16, Math.cos(z * 0.33) * 0.1 - Math.cos(cam.z * 0.33) * 0.1];

  const desenha = () => {
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#050b10';
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    // Luz no fim do túnel.
    const [fx, fy] = curva(11);
    const cx = W / 2 + fx * F * 0.3, cy = H / 2 + fy * F * 0.3;
    const longe = Math.max(0.6, 11.4 - cam.z);
    const rl = (F * 2.4) / longe;
    const b = g.createRadialGradient(cx, cy, 0, cx, cy, rl * 2.4);
    b.addColorStop(0, `rgba(255,240,205,${0.95 * cam.luz})`);
    b.addColorStop(0.3, `rgba(255,190,60,${0.5 * cam.luz})`);
    b.addColorStop(1, 'rgba(255,178,26,0)');
    g.fillStyle = b;
    g.fillRect(0, 0, W, H);

    for (const p of po) {
      const d = p.z - cam.z;
      if (d < 0.06 || d > 9) continue;
      const [ox, oy] = curva(p.z);
      const x = W / 2 + ((p.x + ox) * F) / d, y = H / 2 + ((p.y + oy) * F) / d;
      // Rastro na direção do movimento, mais longo de perto.
      const d2 = d + 0.05 + 0.1 / (d + 0.4);
      const x2 = W / 2 + ((p.x + ox) * F) / d2, y2 = H / 2 + ((p.y + oy) * F) / d2;
      g.strokeStyle = `rgba(255,226,170,${Math.min(0.85, 0.9 / d) * Math.min(1, d * 2)})`;
      g.lineWidth = (p.t * W * 0.0011) / Math.max(0.5, d * 0.55);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x2, y2);
      g.stroke();
    }
    for (let i = aneis.length - 1; i >= 0; i--) {
      const { z, a } = aneis[i];
      const d = z - cam.z;
      if (d < 0.12 || d > 10) continue;
      const [ox, oy] = curva(z);
      const x = W / 2 + (ox * F) / d, y = H / 2 + (oy * F) / d, r = F / d;
      const forca = Math.min(1, 1.5 / d) * Math.min(1, (d - 0.12) * 2.2);
      // Cada anel tem um lado mais aceso, como a borda de um eclipse.
      const luz = g.createLinearGradient(x + Math.cos(a) * r, y + Math.sin(a) * r, x - Math.cos(a) * r, y - Math.sin(a) * r);
      luz.addColorStop(0, `rgba(255,236,190,${forca})`);
      luz.addColorStop(0.45, `rgba(255,178,26,${forca * 0.75})`);
      luz.addColorStop(1, `rgba(255,140,20,${forca * 0.16})`);
      g.strokeStyle = luz;
      for (const [l, o] of [[0.13, 0.12], [0.05, 0.25], [0.014, 1]]) {
        g.globalAlpha = o;
        g.lineWidth = r * l;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
  };

  const frase = raiz.querySelector('.frase')!, clarao = raiz.querySelector('.clarao')!;
  // A cena é vista de 0 (o último painel do método começa a sair) até o mural abrir por cima.
  const tl = filmar(raiz, { onRefresh: () => { mede(); desenha(); } });
  tl.eventCallback('onUpdate', desenha);
  tl.to(cam, { z: 4.6, duration: 6 }, 0)
    .to(cam, { z: 11, luz: 1, duration: 3.4, ease: 'power2.in' }, 5)
    .fromTo(frase, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 3.6, ease: 'power2.out' }, 0.8)
    .to(frase, { scale: larga ? 1.12 : 1.04, duration: 1.5, ease: 'none' }, 4.4)
    .to(frase, { scale: 7, duration: 1.6, ease: 'power2.in' }, 5.9)
    .to(frase, { opacity: 0, duration: 0.8 }, 6.1)
    .fromTo(clarao, { opacity: 0, scale: 0.6 }, { opacity: 0.92, scale: 1.5, duration: 1, ease: 'power2.in' }, 6.7)
    .to(clarao, { opacity: 0, duration: 1.8 }, 7.8);
  mede();
  desenha();
}
