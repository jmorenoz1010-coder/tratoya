// El Villa. Primera escena: la vuelta de dron, cuadro a cuadro en un canvas; el scroll la avanza y arrastrar la gira.
// Segunda escena: el recorrido por las fotos; tocar un punto lleva la cámara hasta ese detalle.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VILLA } from '../config.js';
import { reduzido, FORA } from './util.js';

// public/img/giro/NNN.webp y dónde está el bote en cada cuadro [cuadro, x, y] (0 a 1), para seguirlo cuando el celular
// recorta la foto en vertical
const QUADROS = 50;
const BOTE = [[0, .49, .72], [3, .5, .72], [5, .55, .76], [10, .59, .73], [15, .67, .65], [20, .59, .42], [25, .55, .67], [29, .53, .67], [33, .47, .68], [37, .45, .69], [40, .42, .71], [44, .43, .71], [47, .46, .65], [49, .48, .64]];
const SEGUE = 0.16;          // cuánto se acerca la cámara al cuadro pedido, por cuadro de pantalla
const POR_LARGURA = 34;      // cuadros que recorre un arrastre de lado a lado
const ZOOM = 2.1;            // el acercamiento a un punto

const onde = (q) => {
  for (let i = 1; i < BOTE.length; i++) {
    const [a, ax, ay] = BOTE[i - 1], [b, bx, by] = BOTE[i];
    if (q <= b) { const k = (q - a) / (b - a); return [ax + (bx - ax) * k, ay + (by - ay) * k]; }
  }
  return BOTE.at(-1).slice(1);
};
// la vuelta va y vuelve: pasar del final regresa
const dobla = (x) => { const m = QUADROS - 1; const r = ((x % (2 * m)) + 2 * m) % (2 * m); return r > m ? 2 * m - r : r; };

function giro() {
  const secao = document.querySelector('.villa__giro');
  const palco = secao.querySelector('.villa__palco');
  const canvas = secao.querySelector('.villa__gl');
  const ctx = canvas.getContext('2d', { alpha: false });
  const frases = [...secao.querySelectorAll('.villa__frase')];
  const letras = secao.querySelectorAll('.villa__nome .l');
  const r = reduzido();
  const imgs = [];
  let alvo = 0, atual = 0, prog = 0, arrasto = 0, vel = 0, ultimo = '', viva = false, raf = 0;

  gsap.set(letras, { yPercent: r ? 0 : FORA });
  ScrollTrigger.create({ trigger: secao, start: 'top 45%', once: true, onEnter: () => gsap.to(letras, { yPercent: 0, duration: r ? 0.01 : 1.05, stagger: r ? 0 : 0.045, ease: 'expo.out' }) });

  const carrega = () => {
    // primero uno de cada cuatro (la vuelta ya funciona, a saltos) y después el resto
    const ordem = [...Array(QUADROS).keys()].sort((a, b) => (a % 4 ? 1 : 0) - (b % 4 ? 1 : 0) || a - b);
    for (const i of ordem) {
      const img = new Image();
      img.decoding = 'async';
      img.src = `./img/giro/${String(i).padStart(3, '0')}.webp`;
      img.decode().then(() => { imgs[i] = img; ultimo = ''; palco.classList.add('com-giro'); acorda(); }).catch(() => {});
    }
  };
  const perto = (i) => { for (let d = 0; d < QUADROS; d++) { if (imgs[i - d]) return imgs[i - d]; if (imgs[i + d]) return imgs[i + d]; } return null; };
  const mede = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const c = canvas.getBoundingClientRect();
    canvas.width = Math.max(2, Math.round(c.width * dpr));
    canvas.height = Math.max(2, Math.round(c.height * dpr));
    ultimo = '';
    acorda();
  };
  const pinta = () => {
    const q = dobla(atual);
    const i = Math.round(q);
    const img = perto(i);
    if (!img) return;
    const [fx, fy] = onde(q);
    const chave = `${img.src}|${fx.toFixed(3)}`;
    if (chave === ultimo) return;
    ultimo = chave;
    const W = canvas.width, H = canvas.height;
    const e = Math.max(W / img.naturalWidth, H / img.naturalHeight) * 1.04;
    const w = img.naturalWidth * e, h = img.naturalHeight * e;
    const x = Math.min(0, Math.max(W - w, W * 0.5 - fx * w));
    const y = Math.min(0, Math.max(H - h, H * 0.6 - fy * h));
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, x, y, w, h);
    palco.style.setProperty('--rumbo', `${((q / (QUADROS - 1)) * 300).toFixed(1)}deg`);
  };
  const quadro = () => {
    raf = 0;
    if (Math.abs(vel) > 0.01) { arrasto += vel; vel *= 0.93; } else vel = 0;
    alvo = prog * (QUADROS - 1) + arrasto;
    atual += (alvo - atual) * (r ? 1 : SEGUE);
    pinta();
    if (viva && (Math.abs(alvo - atual) > 0.02 || vel)) acorda();
  };
  const acorda = () => { if (viva && !raf) raf = requestAnimationFrame(quadro); };

  new IntersectionObserver((it, ob) => { if (it.some((i) => i.isIntersecting)) { ob.disconnect(); carrega(); } }, { rootMargin: '120% 0px' }).observe(secao);
  new ResizeObserver(mede).observe(canvas);
  ScrollTrigger.create({ trigger: secao, start: 'top bottom', end: 'bottom top', onToggle: (st) => { viva = st.isActive; acorda(); } });
  ScrollTrigger.create({
    trigger: secao, start: 'top 60%', end: 'bottom bottom',
    onUpdate: (st) => {
      prog = st.progress;
      const f = Math.min(frases.length - 1, Math.floor(Math.max(0, prog - 0.12) / 0.88 * frases.length));
      frases.forEach((el, i) => el.classList.toggle('ativa', i === f));
      acorda();
    },
  });

  // arrastrar
  let x0 = null;
  palco.addEventListener('pointerdown', (e) => { if (e.button) return; x0 = e.clientX; vel = 0; palco.setPointerCapture(e.pointerId); palco.classList.add('girando', 'giro-usado'); });
  palco.addEventListener('pointermove', (e) => {
    if (x0 === null) return;
    const d = ((e.clientX - x0) / innerWidth) * POR_LARGURA;
    x0 = e.clientX;
    arrasto += d;
    vel = r ? 0 : d * 0.55;
    acorda();
  });
  const solta = () => { x0 = null; palco.classList.remove('girando'); acorda(); };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) palco.addEventListener(ev, solta);
}

function explora() {
  const raiz = document.querySelector('.villa__explora');
  const vistas = [...raiz.querySelectorAll('.vista')];
  const abas = [...raiz.querySelectorAll('.aba')];
  const detalhe = raiz.querySelector('.villa__detalhe');
  const r = reduzido();
  let v = 0, p = -1;
  detalhe.inert = true;

  // la cámara: lleva el punto al centro sin que la foto deje bordes vacíos (en celular la foto es más ancha que la pantalla)
  const camera = (dur = r ? 0 : 1.25) => {
    const cam = vistas[v].firstElementChild;
    const W = raiz.clientWidth, H = raiz.clientHeight, w = cam.offsetWidth, h = cam.offsetHeight;
    const pt = VILLA.vistas[v].pontos[p];
    const z = p < 0 ? 1 : innerWidth < 900 ? 1.25 : ZOOM;
    const [fx, fy] = pt ? [pt.x, pt.y] : [.5, .5];
    const lim = (a, min) => Math.min(0, Math.max(min, a));
    const x = lim(W / 2 - fx * w * z, W - w * z);
    const y = lim(H * 0.46 - fy * h * z, H - h * z);
    gsap.to(cam, { x, y, scale: z, duration: dur, ease: 'power3.inOut', overwrite: true });
    cam.style.setProperty('--inv', 1 / z);
  };
  const escolhe = (i) => {
    p = i === p ? -1 : i;
    vistas[v].querySelectorAll('.ponto').forEach((b, k) => b.setAttribute('aria-pressed', String(k === p)));
    const pt = VILLA.vistas[v].pontos[p];
    detalhe.classList.toggle('ativa', !!pt);
    detalhe.inert = !pt;
    if (pt) { detalhe.querySelector('b').textContent = pt.t; detalhe.querySelector('p').textContent = pt.d; }
    camera();
  };
  const vai = (i) => {
    p = -1;
    detalhe.classList.remove('ativa');
    detalhe.inert = true;
    v = i;
    vistas.forEach((el, k) => {
      el.classList.toggle('ativa', k === v);
      el.inert = k !== v;
      el.querySelectorAll('.ponto').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    });
    abas.forEach((b, k) => b.setAttribute('aria-pressed', String(k === v)));
    camera(0);
  };
  raiz.addEventListener('click', (e) => {
    const ponto = e.target.closest('.ponto');
    const aba = e.target.closest('.aba');
    if (e.target.closest('.villa__segue')) escolhe((p + 1) % VILLA.vistas[v].pontos.length);
    else if (ponto) escolhe(+ponto.dataset.ponto);
    else if (aba) vai(+aba.dataset.aba);
    else if (e.target.closest('.vista') && p >= 0) escolhe(p);
  });
  raiz.addEventListener('keydown', (e) => { if (e.key === 'Escape' && p >= 0) escolhe(p); });
  new ResizeObserver(() => camera(0)).observe(raiz);
  // en celular los detalles quedan fuera del recorte: la primera vez que se ve, la cámara va sola al primero
  new IntersectionObserver((it, ob) => {
    if (!it.some((i) => i.isIntersecting)) return;
    ob.disconnect();
    if (innerWidth < 900 && p < 0 && v === 0) escolhe(0);
  }, { threshold: 0.7 }).observe(raiz);
}

export function iniciaVilla() {
  if (!document.querySelector('.villa')) return;
  giro();
  explora();
}
