// Los objetos de arcilla del hero: flotan despacio, siguen al mouse con un resorte suave (se pasan un poco del punto y se asientan),
// suben a velocidades distintas cuando el panel cubre el pizarrón, se mecen un poco en el hover, dan un saltito con el clic
// y se pueden arrastrar (sueltos, vuelven a su lugar con el mismo resorte).
import gsap from 'gsap';
import { REDUZIDO, TOQUE } from './ease.js';

const K = 26, C = 7.6; // resorte suave: se pasa un poco de su lugar y se asienta en ~1.2 s
const K_ARRASTO = 170, C_ARRASTO = 24;

export function objetos({ raiz, cobertura = () => 0, ativo = () => true }) {
  const els = [...raiz.querySelectorAll('[data-objeto]')];
  const mouse = { x: 0.5, y: 0.5 };
  if (!TOQUE) addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight; } }, { passive: true });

  const lista = els.map((el, i) => {
    const o = {
      el,
      mov: el.querySelector('.obj__mov'),
      pop: el.querySelector('.obj__pop'),
      prof: +el.dataset.prof || 0.7,
      fase: i * 1.7 + 0.4,
      semGiro: el.classList.contains('obj--aviao'), // el avión no gira: ni meciéndose, ni en el salto
      x: 0, y: 0, vx: 0, vy: 0,
      arrasto: null,
    };
    if (!TOQUE) {
      // los eventos quedan en el .obj__pop, que se mueve junto con la flotación y el arrastre (la caja .obj queda quieta)
      const alvo = o.pop;
      alvo.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !o.arrasto && !document.documentElement.classList.contains('rolando')) balanca(o); });
      alvo.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        alvo.setPointerCapture(e.pointerId);
        o.arrasto = { x0: e.clientX, y0: e.clientY, bx: o.x, by: o.y, dx: 0, dy: 0, mexeu: false };
        el.classList.add('is-arrastando');
      });
      alvo.addEventListener('pointermove', (e) => {
        if (!o.arrasto) return;
        o.arrasto.dx = e.clientX - o.arrasto.x0;
        o.arrasto.dy = e.clientY - o.arrasto.y0;
        if (Math.hypot(o.arrasto.dx, o.arrasto.dy) > 5) o.arrasto.mexeu = true;
      });
      const solta = () => {
        if (!o.arrasto) return;
        const clique = !o.arrasto.mexeu;
        o.arrasto = null;
        el.classList.remove('is-arrastando');
        if (clique) pula(o);
      };
      alvo.addEventListener('pointerup', solta);
      alvo.addEventListener('pointercancel', solta);
    }
    return o;
  });

  // hover: un vaivén corto y suave (se estira un poco, se inclina y se asienta)
  function balanca(o) {
    if (gsap.isTweening(o.pop)) return;
    gsap.timeline()
      .to(o.pop, { scaleX: 1.04, scaleY: 0.97, rotation: o.semGiro ? 0 : -3, duration: 0.22, ease: 'sine.out' })
      .to(o.pop, { scaleX: 1, scaleY: 1, rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.55)' });
  }
  // clic: un saltito con un leve giro hacia un lado, y aterriza despacio
  let lado = 1;
  function pula(o) {
    gsap.killTweensOf(o.pop);
    lado = -lado;
    gsap.timeline()
      .to(o.pop, { scaleX: 1.03, scaleY: 0.97, duration: 0.14, ease: 'sine.out' })
      .to(o.pop, { y: -30, scaleX: 0.98, scaleY: 1.02, rotation: o.semGiro ? 0 : 7 * lado, duration: 0.4, ease: 'sine.out' })
      .to(o.pop, { y: 0, scaleX: 1, scaleY: 1, rotation: 0, duration: 0.95, ease: 'elastic.out(1, 0.6)' });
  }

  let u = 1;
  const mede = () => { u = Math.min(innerWidth / 1440, innerHeight / 900); };
  mede();
  addEventListener('resize', mede);

  gsap.ticker.add((t, dms) => {
    if (!ativo()) return;
    const dt = Math.min(0.05, dms / 1000);
    const cob = cobertura();
    for (const o of lista) {
      // objetivo: el mouse empuja más a quien está más cerca (prof); al arrastrar, el objetivo es la mano
      let tx = (mouse.x - 0.5) * 2 * 15 * u * o.prof, ty = (mouse.y - 0.5) * 2 * 10 * u * o.prof;
      let k = K, c = C;
      if (o.arrasto) { tx = o.arrasto.bx + o.arrasto.dx; ty = o.arrasto.by + o.arrasto.dy; k = K_ARRASTO; c = C_ARRASTO; }
      if (REDUZIDO) { o.x = tx; o.y = ty; } else {
        o.vx += ((tx - o.x) * k - o.vx * c) * dt;
        o.vy += ((ty - o.y) * k - o.vy * c) * dt;
        o.x += o.vx * dt; o.y += o.vy * dt;
      }
      const boia = REDUZIDO ? 0 : Math.sin(t * 0.75 + o.fase) * 4.5 * u;
      const giro = REDUZIDO || o.semGiro ? 0 : Math.sin(t * 0.55 + o.fase * 1.3) * 1.5;
      // el panel subiendo: cada objeto sube a la velocidad de su profundidad
      const sobe = -cob * innerHeight * (0.08 + o.prof * 0.2);
      o.mov.style.transform = `translate3d(${o.x.toFixed(2)}px, ${(o.y + boia + sobe).toFixed(2)}px, 0) rotate(${giro.toFixed(2)}deg)`;
    }
  });
  return { lista, balanca, pula };
}
