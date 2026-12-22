// Capítulo 4: do solto à formação, da formação ao núcleo, do núcleo a um anel só. O anel se deita e vira a
// linha de ouro em que a folha do capítulo 4 dobra (cenas/dobra.ts).
import { filmar, gsap, type Quadro } from '../motor';
import { montarOrbitas, type Regencia } from '../orbitas-gl';

export default function ia({ raiz, larga }: Quadro) {
  const canvas = raiz.querySelector('canvas')!;
  const alto = larga ? 0.09 : 0.2;
  const e: Regencia = { ordem: 0, uniao: 0, nucleo: 0.12, anel: 0, achata: 1, largura: 1, forca: 0.75, ritmo: 1.5, y: 0 };
  const gl = montarOrbitas(canvas, e, larga ? 210 : 120);
  if (!gl) raiz.classList.add('semgl');

  const titulo = raiz.querySelector('.titulo')!, frases = [...raiz.querySelectorAll('.frase')];
  gsap.set(frases, { opacity: 0, y: 40 });
  const tl = filmar(raiz);
  tl.to(titulo, { opacity: 0, scale: 1.12, duration: 1.8, ease: 'power1.in' }, 1.6)
    .to(e, { ordem: 1, duration: 8, ease: 'sine.inOut' }, 2)
    .to(e, { nucleo: 0.62, y: alto, duration: 6, ease: 'power1.inOut' }, 2.4)
    .to(e, { forca: 1, ritmo: 0.85, duration: 5 }, 2);
  [4.6, 9.4, 14.2].forEach((t, i) => {
    tl.to(frases[i], { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out' }, t);
    tl.to(frases[i], { opacity: 0, y: -40, duration: 0.9, ease: 'power2.in' }, t + (i === 2 ? 5 : 3.8));
  });
  // "A IA acelera a construção": a formação inteira ganha velocidade.
  tl.to(e, { ritmo: 2.6, duration: 2 }, 9.4)
    .to(e, { uniao: 1, duration: 4.6, ease: 'power1.in' }, 12.8)
    .to(e, { nucleo: 1.7, duration: 1.2, ease: 'power2.in' }, 16.2)
    .to(e, { nucleo: 0, duration: 2, ease: 'power2.out' }, 17.4)
    .to(e, { anel: larga ? 0.3 : 0.27, duration: 2, ease: 'power3.out' }, 17.3)
    // O anel se deita e se estica até as bordas, na altura da dobra.
    .to(e, { achata: 0.0015, duration: 2.6, ease: 'power2.inOut' }, 19.8)
    .to(e, { y: 0, duration: 2.6, ease: 'power2.inOut' }, 19.8)
    .to(e, { largura: () => (innerWidth / Math.min(innerWidth, innerHeight)) * (larga ? 1.75 : 2), duration: 2.8, ease: 'power2.in' }, 20.6)
    .to({}, { duration: 0.6 }, 23.4);
  return () => {
    gl?.destruir();
    raiz.classList.remove('semgl');
    const novo = canvas.cloneNode() as HTMLCanvasElement;
    canvas.replaceWith(novo);
  };
}
