// La pantalla de las rutas en el puente de mando: la foto del puente de un barco al anochecer y, en la pantalla del
// monitor (o de la tablet) de la propia foto, el filme de la operación con la lista de destinos corriendo. La imagen de
// la pantalla entra por la homografía de las cuatro esquinas del vidrio medidas en la foto
// (arquivos/fonte/cockpit/cantos.mjs), así que sigue su perspectiva. Todo se suma en luz lineal, como en una cámara de
// exposición fija: la luz de la pantalla se suma por encima del vidrio apagado de la foto (los reflejos del vidrio
// siguen por encima de la imagen, iguales encendida y apagada), enciende un poco la mesa de abajo y hace un halo fino
// de lente solo del lado de afuera, con el color del borde de la imagen. La imagen y el texto tienen la misma suavidad que la foto a esa distancia. La pantalla se enciende como una
// pantalla de verdad (un destello gris de la luz de fondo, dos parpadeos, llega la imagen), la cámara respira despacio
// y entra con el scroll.
import { contexto, programa, triangulo, textura, atualiza, liga, cobre } from './gl.js';
import { homografia, inversa, aplica, colunas } from './homografia.js';

const DPR_MAX = 1.5;
const LINHAS = 7.5;           // cuántas líneas de destinos caben a lo alto de la pantalla (letra de pantalla, no cartel)
const VOLTA_LISTA = 16;       // segundos para que la lista dé una vuelta entera
const BRILHO = 1.0;           // la luz de la pantalla (1 = los tonos del filme tal como son)
const HALO = [0.015, 0.012];  // el halo de lente fuera de la imagen: cercano (color del borde) y ancho (el promedio)
const MACIO = [0.8, 1.0];     // cuánto se suavizan filme y lista (sesgo de mipmap), para no quedar más nítidos que la foto

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 cor;
uniform sampler2D uFoto;
uniform sampler2D uFeed;
uniform sampler2D uLista;
uniform vec4 uFotoUv;
uniform vec2 uFoco;
uniform vec2 uDesloc;
uniform float uZoom;
uniform mat3 uH;
uniform vec4 uAtiva;
uniform float uAspecto;
uniform float uFeedAsp;
uniform vec2 uListaEsc;
uniform float uRolagem;
uniform float uAcesa;
uniform float uPleno;     // 0 = el video en la tableta, 1 = llenando la ventana
uniform float uAbre;      // 0 a 1: el video abriéndose para dejar ver la sección siguiente
uniform float uTelaAsp;   // ancho / alto de la ventana
uniform vec3 uVaza;
uniform vec3 uLed;
uniform float uFotoAsp;
uniform float uLuzMesa;   // cuánto ilumina la luz de la pantalla la mesa de abajo (0 en la tablet: no hay nada delante)
uniform float uVidro;     // el reflejo del vidrio de la foto, igual encendida y apagada (bajo 1 quita algo de brillo)

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
vec3 linear(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }

// dónde cae el punto c de la pantalla en el filme de la proa (con el balanceo del barco, un zoom lento y el agua cerca
// de la proa corriendo)
vec2 noFilme(vec2 c) {
  float t = 0.0;
  vec2 p = (c - 0.5) * vec2(uAspecto, 1.0);
  float giro = 0.0058 * sin(t * 0.69) + 0.0033 * sin(t * 1.17 + 1.3);
  p = mat2(cos(giro), sin(giro), -sin(giro), cos(giro)) * p;
  p.y += 0.0055 * sin(t * 0.83);
  p /= 1.02;
  vec2 f = vec2(0.5 + p.x / uFeedAsp, 0.5 + p.y);
  float perto = smoothstep(0.42, 0.95, f.y);
  f.x += (ruido(f * vec2(7.0, 11.0) + vec2(0.0, -t * 0.42)) - 0.5) * 0.0042 * perto;
  f.y += (ruido(f * vec2(9.0, 6.0) + vec2(t * 0.3, 0.0)) - 0.5) * 0.0028 * perto;
  return vec2(f.x, 1.0 - f.y);
}
// el mismo filme cubriendo la ventana entera; sigue acercándose mientras se abre
vec2 naJanela() {
  vec2 e = vec2(min(1.0, uTelaAsp / uFeedAsp), min(1.0, uFeedAsp / uTelaAsp)) / (1.03 + 0.3 * uAbre);
  return 0.5 + (vUv - 0.5) * e;
}
vec3 graduaFilme(vec3 col) {
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(l), col, 0.84);
  return mix(col, col * vec3(0.86, 1.02, 1.05), (1.0 - l) * 0.35) * mix(0.74, 1.0, uPleno);   // un poco abajo, para que la lista se lea
}

// lo que muestra la pantalla, en sRGB: el filme y la lista (textura con el texto claro y la sombra oscura,
// premultiplicada, corriendo en bucle, apagándose arriba y abajo)
vec3 tela(vec2 c) {
  vec3 col = graduaFilme(texture(uFeed, mix(noFilme(c), naJanela(), uPleno), ${MACIO[0].toFixed(2)} * (1.0 - uPleno)).rgb);
  vec2 s = vec2((c.x - 0.5) * uAspecto, c.y);
  vec2 lu = vec2(0.5 + s.x / uListaEsc.x, s.y / uListaEsc.y + uRolagem);
  vec4 tx = texture(uLista, vec2(lu.x, 1.0 - lu.y), ${MACIO[1].toFixed(2)});
  float masc = smoothstep(0.0, 0.2, c.y) * (1.0 - smoothstep(0.8, 1.0, c.y)) * (1.0 - smoothstep(0.0, 0.45, uPleno));
  return col * (1.0 - tx.a * masc) + tx.rgb * masc;
}

void main() {
  // la cámara: la foto cubriendo el cuadro, el zoom alrededor del foco y la respiración
  vec2 f = vUv * uFotoUv.xy + uFotoUv.zw;
  f = uFoco + (f - uFoco) / uZoom + uDesloc;
  vec3 L = linear(texture(uFoto, f).rgb);

  // dónde cae este punto de la foto en el vidrio (q) y en su parte encendida (c); el borde encendido se suaviza en
  // 2 px, como la foto
  vec3 hq = uH * vec3(f, 1.0);
  vec2 q = hq.xy / max(hq.z, 1e-4);
  vec2 c = (q - uAtiva.xy) / (uAtiva.zw - uAtiva.xy);
  vec2 fw = max(fwidth(c), vec2(1e-6));
  vec2 dd = min(c, 1.0 - c) / fw;
  float dentro = hq.z > 0.0 ? clamp(min(dd.x, dd.y) * 0.5 + 0.5, 0.0, 1.0) : 0.0;
  vec2 fq = max(fwidth(q), vec2(1e-6));
  vec2 dv = min(q, 1.0 - q) / fq;
  float vidro = hq.z > 0.0 ? clamp(min(dv.x, dv.y) + 0.5, 0.0, 1.0) : 0.0;

  // encendiendo: un destello gris de la luz de fondo con dos parpadeos, luego la imagen, con un leve exceso en el medio
  float fundo = smoothstep(0.0, 0.16, uAcesa);
  float imagem = smoothstep(0.12, 0.88, uAcesa);
  float clarao = smoothstep(0.0, 0.03, uAcesa) * (1.0 - smoothstep(0.14, 0.34, uAcesa));
  float pisca = 1.0 - 0.85 * step(0.045, uAcesa) * step(uAcesa, 0.085) - 0.5 * step(0.13, uAcesa) * step(uAcesa, 0.165);
  float excesso = 1.0 + 0.22 * exp(-pow((uAcesa - 0.5) / 0.14, 2.0));

  vec3 Lc = linear(tela(c));
  vec2 e = min(c, 1.0 - c) * vec2(uAspecto, 1.0);
  float borda = exp(-max(min(e.x, e.y), 0.0) * 24.0);       // la luz de fondo se filtra un poco en los bordes del panel
  vec3 preto = (vec3(0.0014, 0.0019, 0.0024) * fundo + vec3(0.01, 0.012, 0.015) * clarao) * (1.0 + borda * 1.6);
  vec3 emite = (preto + Lc * imagem * ${BRILHO.toFixed(2)} * excesso) * pisca * dentro;

  // la luz de la pantalla fuera de ella: un poco en la mesa de abajo (sumada: la base oscura del pie también se
  // enciende) y el halo de la lente, solo del lado de afuera de la imagen y con el color del borde más cercano (cerca
  // de la espuma clara aparece; del mar oscuro, no)
  vec2 fora = max(abs(c - 0.5) - 0.5, 0.0) * vec2(uAspecto, 1.0);
  float d = hq.z > 0.0 ? length(fora) : 9.0;
  vec3 luz = (uVaza * imagem * excesso + vec3(0.0018, 0.0022, 0.0026) * fundo + vec3(0.008, 0.009, 0.011) * clarao) * pisca;
  L *= mix(1.0, uVidro * (1.0 - uPleno), vidro);
  L += luz * uLuzMesa * exp(-d * 3.0) * smoothstep(0.98, 1.3, c.y) * (1.0 - vidro);
  if (d < 0.6) {
    vec3 aresta = linear(graduaFilme(textureLod(uFeed, noFilme(clamp(c, 0.0, 1.0)), 3.5).rgb)) * imagem * excesso * pisca;
    L += (1.0 - dentro) * (aresta * ${HALO[0].toFixed(3)} * exp(-d * 20.0) + luz * ${HALO[1].toFixed(3)} * exp(-d * 4.5));
  }
  L += emite;
  // la lucecita del monitor: ámbar apagado, azul claro encendido
  if (uLed.z > 0.0) {
    vec2 dl = (f - uLed.xy) * vec2(uFotoAsp, 1.0);
    float ponto = exp(-dot(dl, dl) / (uLed.z * uLed.z));
    vec3 tom = mix(vec3(0.9, 0.42, 0.06) * 0.18, vec3(0.35, 0.75, 1.0) * 0.55, fundo);
    L += tom * ponto;
  }

  vec3 col = pow(L, vec3(1.0 / 2.2));
  // la salida: el video se abre desde el centro como una estela, con el borde de espuma, y deja ver el mar de la página
  float a = 1.0;
  if (uAbre > 0.0) {
    vec2 p = (vUv - 0.5) * vec2(uTelaAsp, 1.0);
    float r = length(p) / (0.5 * length(vec2(uTelaAsp, 1.0)));
    vec2 q2 = p * 3.2 - normalize(p + 1e-4) * uAbre * 1.4;
    float n = ruido(q2) * 0.55 + ruido(q2 * 2.3 + 7.0) * 0.28 + ruido(q2 * 5.1 + 3.0) * 0.17;
    float v = r * 0.72 + n * 0.42 - (uAbre * 1.3 - 0.1);
    a = smoothstep(0.0, 0.012, v);
    float encaje = smoothstep(0.3, 0.62, ruido(q2 * 9.0) * 0.6 + ruido(q2 * 19.0) * 0.4);
    float espuma = (1.0 - smoothstep(0.0, 0.035, v)) + (1.0 - smoothstep(0.03, 0.16, v)) * encaje * 0.75;
    col = mix(col, vec3(0.93, 0.97, 0.96), clamp(espuma, 0.0, 1.0) * smoothstep(0.0, 0.08, uAbre));
  }
  cor = vec4(col, a);
}`;

/**
 * Las cuatro esquinas de un rectángulo de la pantalla (en fracción del vidrio; sin él, la parte encendida) en px de
 * CSS de una caja de cw x ch donde la foto está cubriendo, con el zoom y el desplazamiento de la cámara. Sirve al
 * WebGL y a la versión sin él.
 */
export function projeta(cena, cw, ch, zoom = 1, desloc = [0, 0], [l, t, r, b] = cena.ativa) {
  const [FW, FH] = cena.tamanho;
  const H = homografia(cena.cantos.map(([x, y]) => [x / FW, 1 - y / FH]));
  const foco = [cena.foco[0], 1 - cena.foco[1]];
  const [sx, sy, ox, oy] = cobre(FW, FH, cw, ch, foco);
  return [[l, t], [r, t], [r, b], [l, b]].map(([u, v]) => {
    const [fx, fy] = aplica(H, u, v);
    const cx = foco[0] + (fx - desloc[0] - foco[0]) * zoom;
    const cy = foco[1] + (fy - desloc[1] - foco[1]) * zoom;
    return [((cx - ox) / sx) * cw, (1 - (cy - oy) / sy) * ch];
  });
}

/** La lista de destinos en una textura: un nombre por línea, centrados, con una sombra suave por detrás. */
function desenhaLista(destinos, fonte) {
  const lh = 84;
  const w = 1024;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = destinos.length * lh;
  const ctx = cv.getContext('2d');
  ctx.font = `500 ${Math.round(lh * 0.7)}px ${fonte}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(238, 241, 236, 0.92)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 20;
  destinos.forEach((d, i) => ctx.fillText(d, w / 2, (i + 0.5) * lh));
  return { canvas: cv, esc: [(w / lh) / LINHAS, destinos.length / LINHAS] };
}

/**
 * Espera una imagen de la página (o una dirección) y devuelve, cuando se puede, un ImageBitmap ya boca abajo para
 * WebGL (imageOrientation 'flipY', hecho fuera del hilo principal: subir la <img> volteándola traba el scroll); sin
 * createImageBitmap, la propia <img> (ahí la textura se voltea al subir). Usar la <img> de la página evita descargar
 * la foto dos veces.
 */
async function carrega(fonte) {
  let img = fonte;
  if (typeof fonte === 'string') {
    img = new Image();
    img.decoding = 'async';
    img.src = fonte;
  } else {
    img.loading = 'eager';
  }
  await img.decode();
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(img, { imageOrientation: 'flipY', premultiplyAlpha: 'none' });
      return { fonte: bmp, vira: false, w: bmp.width, h: bmp.height };
    } catch { /* se queda la <img> */ }
  }
  return { fonte: img, vira: true, w: img.naturalWidth, h: img.naturalHeight };
}
const quadroSeguinte = () => new Promise((ok) => requestAnimationFrame(() => ok()));

/**
 * Crea la escena en un canvas. cena = TELA.cockpit del config (foto, tamanho, cantos, ativa, aspecto, foco, led,
 * luzMesa, vidro). respira: la amplitud de la respiración de la cámara [x, y] (el celular usa solo la vertical).
 * aoPintar: se llama después de cada dibujo (la página reubica el área de clic). Devuelve null sin WebGL2.
 */
export function criaTela(canvas, { cena, foto, feed, destinos, fonte, movimento = true, respira = [1, 1], aoPintar = null }) {
  const gl = contexto(canvas, { alpha: true });
  if (!gl) return null;
  let prog;
  try {
    prog = programa(gl, FRAG);
  } catch (erro) {
    console.warn('[tela]', erro);
    return null;
  }
  const desenha = triangulo(gl);
  const [FW, FH] = cena.tamanho;
  // las esquinas en coordenadas de textura (eje y hacia arriba) y la homografía de vuelta: de la foto al vidrio (0..1)
  const Hinv = inversa(homografia(cena.cantos.map(([x, y]) => [x / FW, 1 - y / FH])));
  const focoTex = [cena.foco[0], 1 - cena.foco[1]];
  // la lucecita del monitor (en coordenadas de textura, con el radio en fracción del alto de la foto)
  const led = cena.led ? [cena.led[0] / FW, 1 - cena.led[1] / FH, 2.6 / FH] : [0, 0, 0];
  const caixa = canvas.getBoundingClientRect();
  const estado = {
    w: 0, h: 0, cw: Math.max(1, caixa.width), ch: Math.max(1, caixa.height), dpr: 1, tempo: 0, vivo: false, ultimo: 0,
    pronto: false, acesa: 0, zoom: 1, desloc: [0, 0], paralaxe: 0, mira: [0, 0], pleno: 0, abre: 0,
  };
  let texFoto = null, texFeed = null, texLista = null, feedAsp = 16 / 9, listaEsc = [1, 1], vaza = [0, 0, 0];
  let raf = 0;
  const video = feed instanceof HTMLVideoElement ? feed : null;
  let quadroVideo = -1;

  function tamanhos() {
    const c = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, DPR_MAX);
    estado.cw = Math.max(1, c.width);
    estado.ch = Math.max(1, c.height);
    estado.dpr = dpr;
    const w = Math.max(2, Math.round(c.width * dpr));
    const h = Math.max(2, Math.round(c.height * dpr));
    if (w === estado.w && h === estado.h) return;
    Object.assign(estado, { w, h });
    canvas.width = w;
    canvas.height = h;
  }

  // la cámara en uso: el desplazamiento es la respiración (lenta) más el paralaje de la entrada
  function camera() {
    const t = estado.tempo * (movimento ? 1 : 0);
    const calma = 1 - estado.pleno;
    return [
      (0.0016 * Math.sin(t * 0.31) + 0.0009 * Math.sin(t * 0.67 + 2.1)) * respira[0] * calma + estado.mira[0],
      (0.0012 * Math.sin(t * 0.23 + 1.0) + 0.0007 * Math.sin(t * 0.53)) * respira[1] * calma + estado.paralaxe + estado.mira[1],
    ];
  }

  function pinta() {
    if (!estado.pronto || gl.isContextLost()) return;
    const u = prog.u;
    // el video de la tableta: sube el cuadro nuevo cuando hay uno
    if (video && video.readyState >= 2 && video.currentTime !== quadroVideo) {
      quadroVideo = video.currentTime;
      feedAsp = video.videoWidth / video.videoHeight || feedAsp;
      atualiza(gl, texFeed, video);
    }
    prog.usa();
    estado.desloc = camera();
    gl.uniform1i(u.uFoto, liga(gl, texFoto, 0));
    gl.uniform1i(u.uFeed, liga(gl, texFeed, 1));
    gl.uniform1i(u.uLista, liga(gl, texLista, 2));
    gl.uniform4f(u.uFotoUv, ...cobre(FW, FH, estado.cw, estado.ch, focoTex));
    gl.uniform2f(u.uFoco, ...focoTex);
    gl.uniform2f(u.uDesloc, ...estado.desloc);
    gl.uniform1f(u.uZoom, estado.zoom);
    gl.uniformMatrix3fv(u.uH, false, colunas(Hinv));
    gl.uniform4f(u.uAtiva, ...cena.ativa);
    gl.uniform1f(u.uAspecto, cena.aspecto);
    gl.uniform1f(u.uFeedAsp, feedAsp);
    gl.uniform2f(u.uListaEsc, ...listaEsc);
    gl.uniform1f(u.uRolagem, movimento ? estado.tempo / VOLTA_LISTA : 0.18);
    gl.uniform1f(u.uAcesa, estado.acesa);
    gl.uniform1f(u.uPleno, estado.pleno);
    gl.uniform1f(u.uAbre, estado.abre);
    gl.uniform1f(u.uTelaAsp, estado.cw / estado.ch);
    gl.uniform3f(u.uVaza, ...vaza);
    gl.uniform3f(u.uLed, ...led);
    gl.uniform1f(u.uFotoAsp, FW / FH);
    gl.uniform1f(u.uLuzMesa, cena.luzMesa ?? 0.15);
    gl.uniform1f(u.uVidro, cena.vidro ?? 1);
    desenha(null);
    aoPintar?.();
  }

  function quadro(agora) {
    raf = 0;
    if (!estado.vivo) return;
    const dprAgora = Math.min(devicePixelRatio || 1, DPR_MAX);
    if (Math.abs(dprAgora - estado.dpr) > 0.01) { estado.w = 0; tamanhos(); }
    const dt = Math.min(Math.max((agora - (estado.ultimo || agora)) / 1000, 0), 1 / 20);
    estado.ultimo = agora;
    estado.tempo += dt;
    pinta();
    raf = requestAnimationFrame(quadro);
  }
  const para = () => { estado.vivo = false; if (raf) cancelAnimationFrame(raf); raf = 0; };

  const observa = new ResizeObserver(() => { if (estado.pronto) { tamanhos(); pinta(); } });
  // la densidad de la pantalla cambió (ventana arrastrada a otro monitor) sin cambiar el tamaño: rehace el canvas
  const densidade = () => {
    const mq = matchMedia(`(resolution: ${devicePixelRatio || 1}dppx)`);
    mq.addEventListener('change', () => { if (estado.pronto) { estado.w = 0; tamanhos(); pinta(); } densidade(); }, { once: true });
  };
  densidade();
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    para();
    estado.pronto = false;
    canvas.dispatchEvent(new CustomEvent('tela:perdida'));
  });

  // las tres subidas en cuadros distintos (la foto, el filme, la lista), para que ninguna trabe el scroll
  const pronto = (async () => {
    const [iFoto, iFeed] = await Promise.all([carrega(foto), carrega(video ? video.poster : feed), document.fonts?.ready]);
    await quadroSeguinte();
    texFoto = textura(gl, iFoto.fonte, { vira: iFoto.vira });
    await quadroSeguinte();
    texFeed = textura(gl, iFeed.fonte, { vira: iFeed.vira });
    feedAsp = iFeed.w / iFeed.h;
    // el color promedio del filme (la luz que la pantalla echa alrededor), en luz lineal
    const amostra = document.createElement('canvas');
    amostra.width = amostra.height = 1;
    const a = amostra.getContext('2d');
    a.drawImage(iFeed.fonte, iFeed.w * 0.12, 0, iFeed.w * 0.76, iFeed.h, 0, 0, 1, 1);
    const [r, g, b] = a.getImageData(0, 0, 1, 1).data;
    vaza = [r, g, b].map((v) => (v / 255) ** 2.2 * BRILHO);
    await quadroSeguinte();
    const lista = desenhaLista(destinos, fonte);
    texLista = textura(gl, lista.canvas, { repete: true, premult: true });
    gl.bindTexture(gl.TEXTURE_2D, texLista);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    listaEsc = lista.esc;
    if (gl.isContextLost()) throw new Error('contexto perdido');
    tamanhos();
    estado.pronto = true;
    observa.observe(canvas);
    pinta();
  })();

  return {
    pronto,
    get pintando() { return estado.pronto; },
    /** esquinas de la parte encendida (u otro rectángulo del vidrio) en px de CSS del canvas, con la cámara actual */
    cantosNaCaixa: (ret) => projeta(cena, estado.cw, estado.ch, estado.zoom, estado.pronto ? camera() : [0, estado.paralaxe], ret),
    set acesa(v) { estado.acesa = v; if (!estado.vivo) pinta(); },
    get acesa() { return estado.acesa; },
    set zoom(v) { estado.zoom = v; if (!estado.vivo) pinta(); },
    get zoom() { return estado.zoom; },
    /** el viaje hacia dentro de la tableta: mira (desplazamiento de la foto), pleno y abre (0 a 1) */
    viaja(mira, pleno, abre) { Object.assign(estado, { mira, pleno, abre }); if (!estado.vivo) pinta(); },
    set paralaxe(v) { estado.paralaxe = v; if (!estado.vivo) pinta(); },
    tamanhos() { if (estado.pronto) { tamanhos(); pinta(); } },
    liga() {
      if (estado.vivo || raf || !estado.pronto || gl.isContextLost()) return;
      // con movimiento reducido nada se mueve solo: pinta cuando algo cambia y se queda así
      if (!movimento) { pinta(); return; }
      estado.vivo = true;
      estado.ultimo = 0;
      raf = requestAnimationFrame(quadro);
    },
    desliga: para,
  };
}
