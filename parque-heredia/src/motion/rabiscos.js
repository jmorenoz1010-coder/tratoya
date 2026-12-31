// Garabatos: cada trazo ([data-traco]) se dibuja de la punta al final; los de tiza tiemblan como dibujo animado hecho a mano
// (el filtro #ferve cambia de semilla seis veces por segundo, solo mientras hay garabatos a la vista).
import gsap from 'gsap';
import { REDUZIDO } from './ease.js';

const ESCONDIDO = 1020; // con la longitud 1000, 1000 exacto deja la punta redonda a la vista al comienzo del trazo

/** prepara los trazos de una raíz: longitud 1000 y, si están ocultos, sin nada de tinta */
export function prepara(raiz = document, { escondidos = false } = {}) {
  const tracos = [...raiz.querySelectorAll('[data-traco]')];
  for (const p of tracos) {
    p.setAttribute('pathLength', '1000');
    p.style.strokeDasharray = '1000 1100';
    p.setAttribute('stroke-dashoffset', escondidos ? ESCONDIDO : 0);
  }
  return tracos;
}

/** dibuja trazos (del comienzo al final de cada uno, uno después de otro dentro de `passo`) */
export function desenha(tracos, { dur = 0.7, passo = 0.12, ease = 'power2.inOut', at = 0, tl } = {}) {
  const linha = tl || gsap.timeline();
  [].concat(tracos).forEach((p, i) => {
    linha.fromTo(p, { attr: { 'stroke-dashoffset': ESCONDIDO } }, { attr: { 'stroke-dashoffset': 0 }, duration: dur, ease }, at + i * passo);
  });
  return linha;
}

/** la línea de "recortar aquí" alrededor de una palabra: punteada, con la tijerita quieta en un hueco del borde de arriba
    (como en el cupón de revista). En la apertura la línea se dibuja a partir de la tijera, dando la vuelta a la palabra. */
export function recorte(svg) {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const linha = el('path', { class: 'recorte__linha' });
  const mascara = el('path', { class: 'recorte__mascara', 'data-traco': '' });
  const m = el('mask', { id: 'recorte-mascara', maskUnits: 'userSpaceOnUse' });
  const defs = el('defs');
  m.append(mascara); defs.append(m);
  const g = el('g'); g.append(linha);
  linha.setAttribute('mask', 'url(#recorte-mascara)');
  // la tijera acostada, hojas hacia la derecha (el sentido en que corre la línea)
  const tesoura = el('g', { class: 'tesoura' });
  const desenho = el('g');
  desenho.append(
    el('circle', { cx: -12, cy: -5.6, r: 4.8 }),
    el('circle', { cx: -12, cy: 5.6, r: 4.8 }),
    el('path', { d: 'M-7.6 -3.4 L 15 3.2' }),
    el('path', { d: 'M-7.6 3.4 L 15 -3.2' }),
  );
  tesoura.append(desenho);
  svg.append(defs, g, tesoura);

  function mede() {
    const w = svg.clientWidth, h = svg.clientHeight;
    if (!w || !h) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const r = Math.min(h * 0.22, 26), x0 = 2, y0 = 2, x1 = w - 2, y1 = h - 2;
    const esc = Math.max(0.8, Math.min(1.6, h / 120));
    // el hueco de la tijera en el borde de arriba, a un quinto del ancho
    const meio = x0 + r + (w - 2 * r) * 0.16, vao = 22 * esc;
    const d = `M${meio + vao} ${y0} H${x1 - r} A${r} ${r} 0 0 1 ${x1} ${y0 + r} V${y1 - r} A${r} ${r} 0 0 1 ${x1 - r} ${y1} H${x0 + r} A${r} ${r} 0 0 1 ${x0} ${y1 - r} V${y0 + r} A${r} ${r} 0 0 1 ${x0 + r} ${y0} H${meio - vao}`;
    linha.setAttribute('d', d);
    mascara.setAttribute('d', d);
    tesoura.setAttribute('transform', `translate(${meio} ${y0}) scale(${esc})`);
  }
  new ResizeObserver(mede).observe(svg);
  mede();

  return {
    /** la línea se dibuja en `dur` segundos, saliendo de la tijera (que aparece antes, sin prisa) */
    corta(tl, at = 0, dur = 1.2) {
      tl.fromTo(tesoura, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'sine.out' }, at);
      tl.fromTo(mascara, { attr: { 'stroke-dashoffset': ESCONDIDO } }, { attr: { 'stroke-dashoffset': 0 }, duration: dur, ease: 'power2.inOut' }, at + 0.15);
      return tl;
    },
    esconde() { mascara.setAttribute('stroke-dashoffset', ESCONDIDO); tesoura.style.opacity = 0; },
    mostra() { mascara.setAttribute('stroke-dashoffset', 0); tesoura.style.opacity = 1; },
  };
}

/** el temblor: cambia la semilla del ruido del filtro a 6 cuadros por segundo mientras `ativo()` sea verdadero */
export function ferve(ativo = () => true) {
  const turb = document.querySelector('[data-semente]');
  if (!turb || REDUZIDO) return;
  let s = 1, ultimo = 0;
  gsap.ticker.add((t) => {
    if (t - ultimo < 0.166 || !ativo()) return;
    ultimo = t;
    s = (s % 4) + 1;
    turb.setAttribute('seed', s);
  });
}
