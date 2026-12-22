// Cena 8: o filme do OTILC abre de um disco até a tela inteira. Os outros três chegam inclinados,
// embaçados e escuros, e entram em foco quando alcançam o centro.
import { filmar, gsap, SCRUB, type Quadro } from '../motor';

export default function projetos({ raiz, larga }: Quadro) {
  const criados: Element[] = [];
  const poe = (pai: Element, el: HTMLElement, classe: string) => {
    el.className = classe;
    el.setAttribute('aria-hidden', 'true');
    pai.append(el);
    criados.push(el);
    return el;
  };

  const janela = raiz.querySelector<HTMLElement>('.window')!;
  const quadro = janela.querySelector('.film-frame')!;
  const aro = janela.querySelector('.aro')!;
  // Chega por cima da coroa já com o sol dela no mesmo lugar: o filme acende dentro dele.
  // O aro mede 40vmin; o disco tem o mesmo raio em todo quadro.
  const tl = filmar(janela);
  tl.fromTo(janela.querySelector('.pin'), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.45)
    .set(janela.querySelector('.pin'), { pointerEvents: 'auto' }, 0.9)
    .fromTo(quadro, { clipPath: 'circle(0vmin at 50% 50%)' }, { clipPath: 'circle(20vmin at 50% 50%)', duration: 1.4, ease: 'power2.out' }, 0.9)
    .to(quadro, { clipPath: 'circle(120vmin at 50% 50%)', duration: 5.6, ease: 'power2.in' }, 2.4)
    .fromTo(aro, { scale: 1 }, { scale: 6, duration: 5.6, ease: 'power2.in' }, 2.4)
    .fromTo(janela.querySelector('.atras'), { clipPath: 'inset(-10% 50% -10% 50%)' }, { clipPath: 'inset(-10% -1% -10% -1%)', duration: 2, ease: 'power2.out' }, 0.9)
    .fromTo(janela.querySelector('.film-bar'), { opacity: 0 }, { opacity: 1, duration: 1 }, 7.2)
    .to({}, { duration: 1.4 }, 8.6);

  raiz.querySelectorAll<HTMLElement>('.row').forEach((linha, i) => {
    const filme = linha.querySelector('.film')!, moldura = linha.querySelector('.film-frame')!;
    // Desfoque sem filtro: o cartaz reduzido a poucos pixels, que o navegador amplia e suaviza.
    const borrao = poe(moldura, document.createElement('canvas'), 'borrao') as HTMLCanvasElement;
    [borrao.width, borrao.height] = [30, 20];
    const cartaz = new Image();
    cartaz.onload = () => borrao.getContext('2d')!.drawImage(cartaz, 0, 0, 30, 20);
    cartaz.src = linha.querySelector('video')!.getAttribute('poster') ?? '';
    const sombra = poe(moldura, document.createElement('i'), 'sombra');
    const lado = i % 2 ? -1 : 1;
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: linha, start: 'top 98%', end: 'center 56%', scrub: SCRUB } })
      .fromTo(filme, { rotateX: 32, rotateY: 22 * lado, rotateZ: -5 * lado, scale: 0.74, y: 90 }, { rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1, y: 0, duration: 10, ease: 'power1.out' }, 0)
      .fromTo(sombra, { opacity: 0.72 }, { opacity: 0, duration: 7 }, 3)
      .fromTo(borrao, { opacity: 1 }, { opacity: 0, duration: 4 }, 5.5)
      .fromTo(linha.querySelector('.row-text')!, { y: larga ? 140 : 40 }, { y: 0, duration: 10, ease: 'power1.out' }, 0);
  });
  return () => criados.forEach((el) => el.remove());
}
