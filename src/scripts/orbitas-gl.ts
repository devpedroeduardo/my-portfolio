// Pontos de luz em órbita, em WebGL e sem biblioteca. Toda a conta é feita na placa de vídeo: cada ponto sabe a
// própria órbita e o próprio atraso (os atrasados formam o rastro), e a cena só manda alguns números por quadro.
//   ordem:  0 = cada um por si, 1 = todos em formação, girando juntos
//   uniao:  0 = nas órbitas, 1 = dentro do núcleo
//   anel:   raio do anel único que nasce do núcleo; achata e largura o deitam até virar uma linha.

const PONTOS_VERT = `
attribute vec4 a; attribute vec4 b;
uniform float uT, uOrdem, uUniao, uTam, uForca; uniform vec2 uEsc, uCentro, uPonteiro;
varying vec4 vCor;
const float TAU=6.2831853;
vec3 gira(vec3 p,float x,float z){
  float c=cos(x),s=sin(x); p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);
  c=cos(z);s=sin(z); return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);
}
void main(){
  // a = (fase na órbita, atraso 0..1, acaso, acaso)   b = (órbita 0..1, inclinação, nó, acaso)
  float t=uT-a.y*mix(.55,1.5,uOrdem);
  // Solto: cada ponto vaga por um caminho só dele.
  vec3 w=vec3(.31+.42*a.z,.27+.46*a.w,.23+.4*b.w);
  vec3 solto=vec3(sin(t*w.x*1.7+a.w*40.)*1.12+.42*sin(t*w.z*2.9+b.w*31.),
                  sin(t*w.y*1.9+a.z*50.)*.62+.26*sin(t*w.x*3.1+a.w*23.),
                  sin(t*w.z*1.6+b.w*60.)*.8);
  // Em formação: seis órbitas inclinadas, todas no mesmo compasso.
  float raio=mix(.30,.98,b.x);
  float ang=a.x*TAU+t*(.62-.26*b.x);
  vec3 orb=gira(vec3(cos(ang),sin(ang),0.)*raio,b.y,b.z);
  // Cada ponto entra na formação um pouco depois do outro.
  float o=smoothstep(0.,1.,clamp(uOrdem*1.6-a.z*.6,0.,1.));
  vec3 p=mix(solto,orb,o);
  // Convergência: espiral para dentro do núcleo.
  float u=clamp(uUniao*1.45-b.x*.45,0.,1.); u=u*u*(3.-2.*u);
  float g=u*2.6; p.xy=mat2(cos(g),sin(g),-sin(g),cos(g))*p.xy; p*=1.-u;
  p.xy+=uPonteiro*.05*(p.z+.4);
  float prof=1./(1.9-p.z*.62);
  gl_Position=vec4((p.xy*prof*1.9)*uEsc+uCentro,0.,1.);
  float cauda=1.-a.y;
  gl_PointSize=max(1.5,uTam*(a.y<.001?2.7:1.05*cauda+.25)*prof*(1.+.7*b.w));
  vec3 cor=mix(vec3(1.,.70,.24),vec3(1.,.93,.78),a.w);
  cor=mix(cor,vec3(.98,.42,.22),step(.86,a.z)*.8);
  float some=1.-smoothstep(.86,1.,u);
  vCor=vec4(cor,(a.y<.001?1.:.34*cauda*cauda)*smoothstep(.2,.75,prof*1.25)*some*uForca);
}`;
const PONTOS_FRAG = `precision mediump float; varying vec4 vCor;
void main(){float d=length(gl_PointCoord-.5)*2.; float f=exp(-d*d*5.)-.0067; gl_FragColor=vec4(vCor.rgb*max(f,0.)*vCor.a*1.5,1.);}`;

const LUZ_VERT = 'attribute vec4 a; void main(){gl_Position=vec4(a.xy,0.,1.);}';
const LUZ_FRAG = `precision highp float;
uniform vec2 uRes, uCentro; uniform float uNucleo, uAnel, uAchata, uLargura, uT, uPx;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y)-uCentro;
  float r=length(p);
  vec3 ouro=vec3(1.,.70,.22), branco=vec3(1.,.95,.85);
  float pulso=1.+.05*sin(uT*2.1);
  float s=.035+.05*uNucleo;
  vec3 c=branco*uNucleo*1.7*exp(-r*r/(s*s)*pulso)+ouro*uNucleo*(.05/(r+.09)-.03)*pulso;
  c=max(c,0.);
  if(uAnel>.001){
    vec2 e=vec2(uLargura,uAchata);
    vec2 q=p/e; float l=max(length(q),1e-4);
    float grad=length(q/e)/l;
    float d=abs(l-uAnel)/max(grad,1e-4);
    d=min(d,length(vec2(max(abs(p.x)-uAnel*uLargura,0.),abs(p.y)))+uAchata*uAnel);
    float borda=smoothstep(1.02,.45,abs(p.x)/(uAnel*uLargura+.02));
    float fino=mix(1.,borda,step(uAchata,.2));
    c+=(branco*exp(-pow(d/(uPx*1.7),2.))*1.6+ouro*(.0065/(d+.010))*exp(-d*7.))*fino;
  }
  c=1.-exp(-c*1.3);
  c+=(h(gl_FragCoord.xy+fract(uT))-.5)/140.;
  gl_FragColor=vec4(vec3(.0196,.0431,.0627)+c,1.);
}`;

export interface Regencia {
  ordem: number;
  uniao: number;
  nucleo: number;
  anel: number;
  achata: number;
  largura: number;
  forca: number;
  /** Velocidade do tempo. */
  ritmo: number;
  /** Altura do núcleo, em fração do menor lado da tela, com y para cima. */
  y: number;
}

export function montarOrbitas(canvas: HTMLCanvasElement, e: Regencia, corpos: number) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const RASTRO = 30, ORBITAS = 6;

  // Sorteio com semente: a cena é igual em toda visita.
  let semente = 7;
  const acaso = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  const dados: number[] = [];
  for (let i = 0; i < corpos; i++) {
    const k = i % ORBITAS, naOrbita = Math.ceil((corpos - k) / ORBITAS), pos = Math.floor(i / ORBITAS);
    const [r1, r2, r3] = [acaso(), acaso(), acaso()];
    const inclina = 1.12 - k * 0.07, no = (k * Math.PI) / ORBITAS + 0.2;
    for (let j = 0; j < RASTRO; j++) dados.push(pos / naOrbita, j / RASTRO, r1, r2, k / (ORBITAS - 1), inclina, no, r3);
  }
  const N = dados.length / 8;

  type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
  let pontos!: Prog, luz!: Prog, bPontos: WebGLBuffer, bTela: WebGLBuffer;
  const programa = (v: string, f: string, nomes: string[]): Prog | null => {
    const p = gl.createProgram()!;
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, fonte);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'a');
    gl.bindAttribLocation(p, 1, 'b');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn('Órbitas: o shader não compilou.', gl.getProgramInfoLog(p));
      return null;
    }
    return { p, u: Object.fromEntries(nomes.map((n) => [n, gl.getUniformLocation(p, n)])) };
  };
  const guarda = (d: number[]) => {
    const b = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
    return b;
  };
  // Também roda de novo quando o navegador devolve um contexto perdido.
  const prepara = () => {
    const a = programa(PONTOS_VERT, PONTOS_FRAG, ['uT', 'uOrdem', 'uUniao', 'uTam', 'uForca', 'uEsc', 'uCentro', 'uPonteiro']);
    const b = programa(LUZ_VERT, LUZ_FRAG, ['uRes', 'uCentro', 'uNucleo', 'uAnel', 'uAchata', 'uLargura', 'uT', 'uPx']);
    if (!a || !b) return false;
    [pontos, luz] = [a, b];
    bPontos = guarda(dados);
    bTela = guarda([-1, -1, 0, 0, 3, -1, 0, 0, -1, 3, 0, 0]);
    gl.enableVertexAttribArray(0);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.viewport(0, 0, canvas.width, canvas.height);
    return true;
  };
  if (!prepara()) return null;

  let escala = Math.min(devicePixelRatio || 1, 1.5);
  let quadro = 0, visivel = false, perdido = false, anterior = 0, tempo = 11, lentos = 0;
  let alvo = [0, 0], atual = [0, 0];
  const mede = () => {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * escala));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * escala));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const desenha = () => {
    const W = canvas.width, H = canvas.height, m = Math.min(W, H);
    gl.disable(gl.BLEND);
    gl.useProgram(luz.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, bTela);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
    gl.disableVertexAttribArray(1);
    gl.uniform2f(luz.u.uRes, W, H);
    gl.uniform2f(luz.u.uCentro, 0, e.y);
    gl.uniform1f(luz.u.uNucleo, e.nucleo);
    gl.uniform1f(luz.u.uAnel, e.anel);
    gl.uniform1f(luz.u.uAchata, e.achata);
    gl.uniform1f(luz.u.uLargura, e.largura);
    gl.uniform1f(luz.u.uT, tempo);
    gl.uniform1f(luz.u.uPx, 1 / (m / escala));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (e.forca < 0.002 || e.uniao >= 1) return;
    gl.enable(gl.BLEND);
    gl.useProgram(pontos.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, bPontos);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
    gl.uniform1f(pontos.u.uT, tempo);
    gl.uniform1f(pontos.u.uOrdem, e.ordem);
    gl.uniform1f(pontos.u.uUniao, e.uniao);
    gl.uniform1f(pontos.u.uForca, e.forca);
    gl.uniform1f(pontos.u.uTam, Math.max(6, m * 0.0135));
    // Metade da altura da cena vale 0,5 do menor lado; em tela em pé, a formação encolhe para caber na largura.
    const k = W > H ? 0.8 : 0.9;
    gl.uniform2f(pontos.u.uEsc, (k * m) / W, (k * m) / H);
    gl.uniform2f(pontos.u.uCentro, 0, (e.y * 2 * m) / H);
    gl.uniform2f(pontos.u.uPonteiro, atual[0], atual[1]);
    gl.drawArrays(gl.POINTS, 0, N);
  };
  const passo = (agora: number) => {
    quadro = 0;
    if (!visivel || perdido) return;
    const dt = anterior ? Math.min(agora - anterior, 100) : 16;
    anterior = agora;
    tempo += (dt / 1000) * e.ritmo;
    lentos = dt > 24 ? lentos + 1 : Math.max(0, lentos - 1);
    if (lentos > 30 && escala > 0.5) {
      escala = Math.max(0.5, escala * 0.75);
      lentos = 0;
      mede();
    }
    atual = atual.map((v, i) => v + (alvo[i] - v) * 0.05);
    desenha();
    quadro = requestAnimationFrame(passo);
  };
  const liga = () => {
    if (!quadro && visivel && !perdido) { anterior = 0; quadro = requestAnimationFrame(passo); }
  };
  const aoMover = (ev: PointerEvent) => {
    if (ev.pointerType === 'mouse') alvo = [(ev.clientX / innerWidth) * 2 - 1, 1 - (ev.clientY / innerHeight) * 2];
  };
  const aoPerder = (ev: Event) => { ev.preventDefault(); perdido = true; };
  const aoVoltar = () => { if (prepara()) { perdido = false; mede(); desenha(); liga(); } };
  const io = new IntersectionObserver(([en]) => { visivel = en.isIntersecting; if (visivel) liga(); });
  const ro = new ResizeObserver(() => { mede(); desenha(); });
  addEventListener('pointermove', aoMover, { passive: true });
  canvas.addEventListener('webglcontextlost', aoPerder);
  canvas.addEventListener('webglcontextrestored', aoVoltar);
  io.observe(canvas);
  ro.observe(canvas);
  return {
    destruir() {
      cancelAnimationFrame(quadro);
      io.disconnect();
      ro.disconnect();
      removeEventListener('pointermove', aoMover);
      canvas.removeEventListener('webglcontextlost', aoPerder);
      canvas.removeEventListener('webglcontextrestored', aoVoltar);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
