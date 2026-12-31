// El barrilete de garabato, volando por encima del título de la consulta.
import gsap from 'gsap';
import { REDUZIDO } from './ease.js';

// la cometa se mece y el hilo ondula, con los moños corriendo por él
export function pipa(sec) {
  const svg = sec.querySelector('[data-pipa]');
  if (!svg) return;
  const corpo = svg.querySelector('[data-pipa-corpo]');
  const linha = svg.querySelector('[data-pipa-linha]');
  const lacos = [...svg.querySelectorAll('[data-pipa-lacos] path')];
  let avista = false;
  new IntersectionObserver(([v]) => { avista = v.isIntersecting; }).observe(svg);
  const ponta = { x: 300, y: 140 }; // la cola de la cometa (en el dibujo, antes del vaivén)
  function poe(t) {
    const a = REDUZIDO ? 0 : Math.sin(t * 0.9) * 5 + Math.sin(t * 2.1) * 1.5;
    const dy = REDUZIDO ? 0 : Math.sin(t * 1.1) * 7;
    corpo.setAttribute('transform', `translate(0 ${dy.toFixed(2)}) rotate(${a.toFixed(2)} 300 85)`);
    // la cola, girada junto con la cometa
    const r = (a * Math.PI) / 180, cx = 300, cy = 85;
    const px = cx + (ponta.x - cx) * Math.cos(r) - (ponta.y - cy) * Math.sin(r);
    const py = cy + (ponta.x - cx) * Math.sin(r) + (ponta.y - cy) * Math.cos(r) + dy;
    const o1 = REDUZIDO ? 0 : Math.sin(t * 1.6) * 22, o2 = REDUZIDO ? 0 : Math.sin(t * 1.6 + 1.8) * 18;
    const d = `M60 300 C ${120 + o2} ${250 - o1}, ${200 + o1} ${215 + o2}, ${px.toFixed(1)} ${py.toFixed(1)}`;
    linha.setAttribute('d', d);
    const L = linha.getTotalLength();
    lacos.forEach((l, i) => {
      const p = linha.getPointAtLength(L * (0.56 + i * 0.15));
      l.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(a * 2 + i * 25).toFixed(1)})`);
    });
  }
  poe(0);
  gsap.ticker.add((t) => { if (avista) poe(t); });
}
