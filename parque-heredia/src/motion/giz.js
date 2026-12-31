// La tiza del cursor: el mouse escribe en el pizarrón del hero. Cada pedazo del trazo nace al instante, vive VIDA segundos y se seca
// en SECA segundos, en el mismo orden en que se hizo (el rastro desaparece detrás de la mano). Cada trazo nuevo (después de una
// pausa) toma la siguiente tiza de la caja: blanca, amarilla, rosa, azul, verde. Solo con mouse; en el toque el pizarrón es del scroll.
// La tiza no escribe sobre las letras (el título y la nota): al acercarse a ellas, el trazo se adelgaza y desaparece, y vuelve a marcar del
// otro lado. Detrás de las letras, aparecía en los huecos y dentro de las caladas y ensuciaba el título.
import gsap from 'gsap';
import { REDUZIDO, TOQUE, clamp } from './ease.js';

const VIDA = 3.5, SECA = 0.8, PAUSA = 0.45;
// el área de las letras (caja de cada una + FOLGA) y la franja en la que la tiza se va levantando antes de ella, en px
const FOLGA = 6, FAIXA = 34, PASSO = 12;
const CORES = ['#fbf6e9', '#ffd75e', '#ff8a80', '#7fd6a0'];

// el grano de la tiza: una baldosa con huecos y puntos de tinta, usada como "tinta" del trazo
function grao(cor) {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = cor;
  for (let i = 0; i < 2600; i++) {
    g.globalAlpha = 0.25 + Math.random() * 0.75;
    const s = Math.random() < 0.85 ? 1 : 2;
    g.fillRect(Math.random() * 96, Math.random() * 96, s, s);
  }
  g.globalAlpha = 0.55;
  g.fillRect(0, 0, 96, 96);
  return c;
}

export function giz({ hero, canvas, ativo = () => true, letras = () => [] }) {
  if (!canvas || TOQUE || REDUZIDO) return null;
  const ctx = canvas.getContext('2d');
  const tintas = CORES.map((c) => ctx.createPattern(grao(c), 'repeat'));
  let dpr = 1, w = 0, h = 0;
  function mede() {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }
  mede();
  addEventListener('resize', mede);

  const pedacos = []; // { x0, y0, x1, y1, t, l, cor, k }
  let ultimo = null, cor = -1, sujo = false;
  const agora = () => gsap.ticker.time;

  // las cajas de las letras, en coordenadas del hero (medidas otra vez cada 0.25 s de trazo: el título sube con el scroll)
  let caixas = [], medidoEm = -1;
  function medeLetras(r, t) {
    if (t - medidoEm < 0.25) return;
    medidoEm = t;
    caixas = [];
    for (const el of letras()) {
      const b = el.getBoundingClientRect();
      if (b.width && b.height) caixas.push([b.left - r.left - FOLGA, b.top - r.top - FOLGA, b.right - r.left + FOLGA, b.bottom - r.top + FOLGA]);
    }
  }
  // 0 encima de las letras, 1 a partir de FAIXA px de ellas (suave en medio)
  function pega(x, y) {
    let d = Infinity;
    for (const [x0, y0, x1, y1] of caixas) d = Math.min(d, Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)));
    const k = clamp(d / FAIXA);
    return k * k * (3 - 2 * k);
  }

  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !ativo()) return;
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top, t = agora();
    medeLetras(r, t);
    if (!ultimo || t - ultimo.t > PAUSA) { cor = (cor + 1) % CORES.length; ultimo = { x, y, t }; return; }
    const d = Math.hypot(x - ultimo.x, y - ultimo.y);
    if (d < 2.5) return;
    // más rápido, más fino (la tiza toca menos)
    const vel = d / Math.max(0.008, t - ultimo.t);
    const l = clamp(8.5 - vel * 0.0028, 3.6, 8.5);
    // cerca de las letras, el pedazo largo (mouse rápido) se vuelve pasos cortos, para que la tiza se levante poco a poco
    const longe = pega(ultimo.x, ultimo.y) > 0.999 && pega((ultimo.x + x) / 2, (ultimo.y + y) / 2) > 0.999 && pega(x, y) > 0.999;
    const n = longe ? 1 : Math.max(1, Math.ceil(d / PASSO));
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n;
      const x0 = ultimo.x + (x - ultimo.x) * a, y0 = ultimo.y + (y - ultimo.y) * a;
      const x1 = ultimo.x + (x - ultimo.x) * b, y1 = ultimo.y + (y - ultimo.y) * b;
      const k = pega((x0 + x1) / 2, (y0 + y1) / 2);
      if (k > 0.03) pedacos.push({ x0, y0, x1, y1, t, l, cor, k });
    }
    ultimo = { x, y, t };
  });
  hero.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') ultimo = null; });

  gsap.ticker.add(() => {
    const t = agora();
    while (pedacos.length && t - pedacos[0].t > VIDA + SECA) pedacos.shift();
    if (!pedacos.length) { if (sujo) { ctx.clearRect(0, 0, w, h); sujo = false; } return; }
    ctx.clearRect(0, 0, w, h);
    sujo = true;
    for (const p of pedacos) {
      const a = 1 - clamp((t - p.t - VIDA) / SECA);
      if (a <= 0) continue;
      ctx.strokeStyle = tintas[p.cor];
      // el trazo lleno y, encima, una pasada más fina desplazada: el borde queda irregular como de tiza. Cerca de las letras
      // (k < 1), más claro y más fino: la tiza levantándose del pizarrón.
      const l = p.l * (0.45 + 0.55 * p.k);
      ctx.globalAlpha = a * 0.9 * p.k;
      ctx.lineWidth = l;
      ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x1, p.y1); ctx.stroke();
      ctx.globalAlpha = a * 0.5 * p.k;
      ctx.lineWidth = l * 0.45;
      ctx.beginPath(); ctx.moveTo(p.x0 + 1.4, p.y0 - 1.1); ctx.lineTo(p.x1 + 1.4, p.y1 - 1.1); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
  return { limpa() { pedacos.length = 0; } };
}
