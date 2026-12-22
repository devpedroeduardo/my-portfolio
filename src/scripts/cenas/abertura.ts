// Abertura: o notebook levanta e a tela dele vira a tela inteira. O nome é digitado uma vez, na carga.
// No fim o editor escurece e recua, e o eclipse nasce do cursor do nome (cenas/eclipse.ts).
import { filmar, gsap, noPalco, type Quadro } from '../motor';

export default function abertura({ raiz, larga }: Quadro) {
  const um = (s: string) => raiz.querySelector(s) as HTMLElement;
  const note = um('.note'), frase = um('.frase'), cursor = um('.cursor');
  const letras = [...raiz.querySelectorAll<HTMLElement>('.letra')];

  // Digitação: começa quando a abertura da página termina de abrir.
  if (scrollY < innerHeight) {
    const fim = { x: cursor.offsetLeft };
    gsap.set(letras, { opacity: 0 });
    const passo = { n: 0 };
    gsap.to(passo, {
      n: letras.length,
      duration: 1.15,
      delay: 0.55,
      ease: 'none',
      onUpdate: () => {
        const n = Math.floor(passo.n);
        letras.forEach((l, i) => (l.style.opacity = i < n ? '1' : '0'));
        const l = letras[Math.min(n, letras.length - 1)];
        const linha = (l.parentElement as HTMLElement).offsetTop - (letras[letras.length - 1].parentElement as HTMLElement).offsetTop;
        if (n < letras.length) cursor.style.transform = `translate(${l.offsetLeft - fim.x}px,${linha}px)`;
      },
      onComplete: () => {
        cursor.style.transform = '';
        letras.forEach((l) => (l.style.opacity = ''));
      },
    });
  }

  const relogio = um('.hora');
  const acerta = () => (relogio.textContent = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Fortaleza' }).format());
  acerta();
  const tique = setInterval(acerta, 20000);

  const y0 = () => frase.offsetHeight + innerHeight * (larga ? 0.05 : 0.035) - note.offsetTop;
  const tl = filmar(raiz);
  tl.fromTo(note, { y: y0, rotateX: larga ? 50 : 34, scale: larga ? 0.49 : 0.78 }, { y: 0, rotateX: 0, scale: 1, duration: 4.4, ease: 'power1.inOut' }, 0)
    .to(frase, { y: () => -frase.offsetHeight * 1.05, duration: 3, ease: 'power1.in' }, 0)
    .to(frase, { opacity: 0, duration: 1.1 }, 1.5)
    .to(um('.reflexo'), { xPercent: 60, opacity: 0, duration: 4.4 }, 0);
  // Enquanto a pessoa lê, a linha ativa desce pelo código.
  if (larga) {
    const linhas = [...raiz.querySelectorAll<HTMLElement>('.l')];
    gsap.set(um('.linha-ativa'), { y: linhas[0].offsetTop, height: linhas[0].offsetHeight });
    linhas.forEach((l, i) => tl.to(um('.linha-ativa'), { y: () => l.offsetTop, height: () => l.offsetHeight, duration: 0.18, ease: 'power2.inOut' }, 3.6 + i * 0.5));
  }
  // Escurece e recua, com o cursor parado no lugar: o eclipse acende nele.
  tl.to(note, {
    scale: 0.8,
    transformOrigin: () => {
      const p = noPalco(cursor, note);
      return `${p.x}px ${p.y}px`;
    },
    duration: 3,
    ease: 'power1.inOut',
  }, 7)
    .to(um('.treva'), { opacity: 0.94, duration: 2, ease: 'power1.in' }, 7);
  return () => {
    clearInterval(tique);
    [cursor, ...letras].forEach((e) => e.removeAttribute('style'));
  };
}
