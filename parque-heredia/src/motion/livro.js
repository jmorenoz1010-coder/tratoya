// El cuaderno de tres hojas: cerrado, la hoja 1 está doblada sobre la 2 (muestra la portada) y la 3 doblada debajo
// de ella (muestra la cuadrícula). El scroll abre el cuaderno: la portada gira hacia la izquierda en los aros y, enseguida, la
// hoja 3 gira hacia la derecha. Es imagen atada al scroll (con suavizado), sin trabar la página. El objeto de cada
// hoja crece y aparece al final del giro de ella, atado al mismo scroll (una sola pasada, sin salto por tiempo). En el
// celular las hojas están apiladas y giran hacia arriba y hacia abajo.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CELULAR, REDUZIDO, faixa } from './ease.js';

const suave = (t) => t * t * (3 - 2 * t);

export function livro() {
  const el = document.querySelector('[data-livro]');
  if (!el) return null;
  const [f1, f2, f3] = el.querySelectorAll('[data-folha]');
  const objs = [f1, f2, f3].map((f) => f.querySelector('.folha__obj'));
  // el objeto aparece al final del giro de su hoja: escala de 0.88 a 1 y opacidad de 0 a 1
  const objeto = (img, e) => {
    img.style.opacity = e >= 1 ? '' : e.toFixed(3);
    img.style.transform = e >= 1 ? '' : `scale(${(0.88 + 0.12 * e).toFixed(3)})`;
  };

  function poe(p) {
    const em = CELULAR();
    const eixo = em ? 'X' : 'Y';
    const p1 = suave(faixa(p, 0, 0.58)), p3 = suave(faixa(p, 0.38, 1));
    // desktop: portada de 180° a 0° (gira en el aro de su derecha); hoja 3 de -180° a 0° (aro de la izquierda)
    // celular: portada de -180° a 0° (aro de abajo); hoja 3 de 180° a 0° (aro de arriba)
    const a1 = (em ? -180 : 180) * (1 - p1);
    const a3 = (em ? 180 : -180) * (1 - p3);
    const z1 = (1 - p1) * 6, z3 = (1 - p3) * 3;
    f1.style.transform = p1 >= 1 ? '' : `translateZ(${z1}px) rotate${eixo}(${a1}deg)`;
    f3.style.transform = p3 >= 1 ? '' : `translateZ(${z3}px) rotate${eixo}(${a3}deg)`;
    f1.classList.toggle('is-costas', Math.cos((a1 * Math.PI) / 180) < 0);
    f3.classList.toggle('is-costas', Math.cos((a3 * Math.PI) / 180) < 0);
    f1.style.setProperty('--dobra', Math.abs(Math.sin((a1 * Math.PI) / 180)).toFixed(3));
    f3.style.setProperty('--dobra', Math.abs(Math.sin((a3 * Math.PI) / 180)).toFixed(3));
    // la hoja del medio se oscurece un poco mientras tiene una hoja encima
    f2.style.setProperty('--dobra', ((1 - p3) * 0.5).toFixed(3));
    el.classList.toggle('is-aberto', p >= 0.999);
    el.classList.toggle('is-fechado', p <= 0.001);
    // la portada se asienta: objeto de la hoja 1; la hoja 3 sale de encima de la 2: objeto de la 2; la hoja 3 se asienta: objeto de la 3
    objeto(objs[0], suave(faixa(p1, 0.62, 1)));
    objeto(objs[1], suave(faixa(p3, 0.35, 0.8)));
    objeto(objs[2], suave(faixa(p3, 0.62, 1)));
  }

  if (REDUZIDO) { poe(1); return null; }
  poe(0);
  const st = ScrollTrigger.create({
    trigger: el,
    start: () => (CELULAR() ? 'top 92%' : 'top 94%'),
    end: () => (CELULAR() ? 'top 18%' : 'top 36%'),
    scrub: 0.6,
    invalidateOnRefresh: true,
    onUpdate: (s) => poe(s.progress),
    onRefresh: (s) => poe(s.progress),
  });
  return st;
}
