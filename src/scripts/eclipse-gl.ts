// Eclipse em WebGL, sem biblioteca: um retângulo na tela e um shader próprio.
// progresso (0 a 1): 0 é a totalidade, 1 é o sol saindo de trás da lua.
// O ponteiro desloca a lua em relação à coroa, o que dá a sensação de profundidade.

import { comMovimento } from './movimento';

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const FRAG = `precision highp float;
uniform vec2 uRes; uniform vec2 uPonteiro; uniform vec2 uCentro; uniform float uTempo; uniform float uProg; uniform float uRaio; uniform vec2 uFacho;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ruido(p);p=p*2.03+7.1;a*=.5;}return s;}

void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y)-uCentro;
  vec2 pc=uv-uPonteiro*.018;            // coroa, ao fundo
  vec2 pl=uv+uPonteiro*.012;            // lua, à frente
  float R=uRaio;
  float r=length(pc)/R;
  vec2 d=pc/max(length(pc),1e-4);       // direção: evita a emenda do atan

  // Filamentos: ruído ao longo do ângulo, esticado no raio.
  float giro=uTempo*.012;
  mat2 m=mat2(cos(giro),-sin(giro),sin(giro),cos(giro));
  vec2 q=m*d;
  float fino=fbm(q*9.+vec2(r*.35-uTempo*.05,0.));
  float largo=fbm(q*2.4+3.);
  float raios=pow(fino,2.2)*(.6+1.7*largo);
  float fora=max(r-1.,0.);
  float queda=exp(-fora*(3.4-1.9*largo));
  float coroa=raios*queda*2.6+exp(-fora*9.)*1.15+exp(-fora*1.5)*.10;

  vec3 branco=vec3(1.,.965,.88), ouro=vec3(1.,.70,.22), brasa=vec3(.94,.33,.16);
  vec3 cor=mix(branco,ouro,smoothstep(.05,1.2,fora))*coroa;

  // Protuberâncias junto à borda.
  float prot=smoothstep(.62,.86,fbm(q*5.+uTempo*.03))*exp(-fora*22.);
  cor+=brasa*prot*1.6;

  // Lua: disco com relevo quase invisível, iluminado pela borda.
  float rl=length(pl)/R;
  float borda=2./(min(uRes.x,uRes.y)*R);
  float disco=1.-smoothstep(.995-borda,.995+borda,rl);
  vec3 vazio=vec3(.0196,.0431,.0627);
  float relevo=fbm(pl/R*5.+11.);
  vec3 lua=vazio*.55+vec3(.05,.075,.09)*relevo*smoothstep(.35,1.,rl)*.55;
  lua+=ouro*pow(smoothstep(.86,1.,rl),5.)*.22;

  vec3 fundo=vazio;
  vec2 g=gl_FragCoord.xy/3.; float e=hash(floor(g));
  fundo+=step(.9988,e)*(.35+.3*sin(uTempo*.8+e*900.))*vec3(.85,.93,1.)*smoothstep(1.4,2.6,r)*(1.-.85*uFacho.x); // a luz do facho apaga as estrelas
  vec3 c=mix(fundo+cor,lua,disco);

  // Anel de diamante: o sol escapa pelo canto superior direito.
  vec2 dir=normalize(vec2(.72,.69));
  vec2 pd=pl-dir*R*.985;
  float k=smoothstep(.35,1.,uProg);
  float dist=length(pd)/R;
  float brilho=k*((.012+.03*k*k)/(dist*dist+.006)+(.08+.10*k)/(dist+.16))*(1.-disco*.55);
  float lado=max(dot(normalize(pl+1e-5),dir),0.);
  float fio=exp(-abs(rl-1.)*70.)*pow(lado,mix(26.,3.,k))*k*2.2;
  vec2 ei=vec2(dot(pd,dir),dot(pd,vec2(-dir.y,dir.x)))/R;
  float faixa=k*(exp(-abs(ei.y)*42.)*exp(-abs(ei.x)*1.5)+exp(-abs(ei.x)*42.)*exp(-abs(ei.y)*1.5))*.55*(1.-disco*.92);
  c+=mix(ouro,branco,clamp(brilho,0.,1.))*(brilho+fio+faixa);

  // Facho: luz larga que entra pelo alto à esquerda. uFacho = (força, ângulo). Passa por trás da lua.
  if(uFacho.x>.001){
    vec2 tela=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y);
    vec2 meia=.5*uRes/min(uRes.x,uRes.y);
    vec2 v=tela-vec2(-meia.x-.34,meia.y+.42);
    float dist2=length(v);
    vec2 eixo=vec2(cos(uFacho.y),sin(uFacho.y));
    float desvio=dot(v,vec2(-eixo.y,eixo.x)), ao=dot(v,eixo);
    float largura=.15+.17*ao;
    float corpo=exp(-pow(abs(desvio)/largura,2.4));
    float fumaca=.78+.34*fbm(tela*2.1+vec2(uTempo*.035,-uTempo*.02));
    float alcance=smoothstep(2.5,.35,dist2)*smoothstep(.0,.3,ao);
    c+=vec3(1.,.93,.80)*corpo*fumaca*alcance*.62*uFacho.x*(1.-disco);
  }

  c=1.-exp(-c*1.25);
  c+=(hash(gl_FragCoord.xy+fract(uTempo))-.5)/255.*2.5;   // grão: tira as faixas do degradê
  gl_FragColor=vec4(c,1.);
}`;

export interface OpcoesEclipse {
  progresso?: () => number;
  /** Centro em fração do menor lado da tela, a partir do meio. */
  centro?: () => [number, number];
  /** Raio da lua em fração do menor lado da tela. */
  raio?: () => number;
  /** Facho de luz pelo alto à esquerda: força (0 a 1) e ângulo em radianos (negativo aponta para baixo). */
  facho?: () => [number, number];
}

export function montarEclipse(canvas: HTMLCanvasElement, o: OpcoesEclipse = {}): { destruir: () => void } | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const compila = (tipo: number, fonte: string) => {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    return s;
  };
  let uni: Record<string, WebGLUniformLocation | null> = {};
  // Também roda de novo quando o navegador devolve um contexto perdido.
  const prepara = (): boolean => {
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compila(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compila(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(prog, 0, 'p');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('Eclipse: o shader não compilou.', gl.getProgramInfoLog(prog));
      return false;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, canvas.width, canvas.height);
    uni = Object.fromEntries(['uRes', 'uPonteiro', 'uCentro', 'uTempo', 'uProg', 'uRaio', 'uFacho'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    return true;
  };
  if (!prepara()) return null;

  const parado = !comMovimento;
  let escala = Math.min(devicePixelRatio || 1, 1.5);
  let quadro = 0, visivel = false, perdido = false;
  let alvo = [0, 0], atual = [0, 0];
  let anterior = 0, tempo = 0, lentos = 0;

  const mede = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * escala));
    const h = Math.max(1, Math.round(canvas.clientHeight * escala));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };
  const desenha = () => {
    const [cx, cy] = o.centro?.() ?? [0, 0];
    gl.uniform2f(uni.uRes, canvas.width, canvas.height);
    gl.uniform2f(uni.uPonteiro, atual[0], atual[1]);
    gl.uniform2f(uni.uCentro, cx, cy);
    gl.uniform1f(uni.uTempo, tempo);
    gl.uniform1f(uni.uProg, Math.min(1, Math.max(0, o.progresso?.() ?? 0)));
    gl.uniform1f(uni.uRaio, o.raio?.() ?? 0.27);
    const [forca, angulo] = o.facho?.() ?? [0, 0];
    gl.uniform2f(uni.uFacho, forca, angulo);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const passo = (agora: number) => {
    quadro = 0;
    if (!visivel || perdido) return;
    const dt = anterior ? Math.min(agora - anterior, 100) : 16;
    anterior = agora;
    tempo += dt / 1000;
    // Aparelho lento: baixa a resolução em vez de perder quadros.
    lentos = dt > 24 ? lentos + 1 : Math.max(0, lentos - 1);
    if (lentos > 30 && escala > 0.5) {
      escala = Math.max(0.5, escala * 0.75);
      lentos = 0;
      mede();
    }
    atual = atual.map((v, i) => v + (alvo[i] - v) * 0.06);
    desenha();
    quadro = requestAnimationFrame(passo);
  };
  const liga = () => {
    if (parado) { mede(); desenha(); return; }
    if (!quadro && visivel && !perdido) { anterior = 0; quadro = requestAnimationFrame(passo); }
  };

  const aoMover = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') alvo = [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2];
  };
  const aoPerder = (e: Event) => { e.preventDefault(); perdido = true; };
  const aoVoltar = () => {
    if (!prepara()) return;
    perdido = false;
    mede();
    desenha();
    liga();
  };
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
