// Los capítulos: cada sección queda fija, se sostiene un poco y la siguiente sube encima. Aquí mide la altura de las
// secciones más altas que la pantalla (--alto, que el CSS usa en el top del sticky) y hace que la de abajo retroceda y se
// oscurezca mientras sube la siguiente.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduzido } from './util.js';

const RECUA = 0.935;    // la escala de la sección cubierta cuando llega la siguiente
const ESCURO = 0.7;     // la sombra encima de ella al final

export function iniciaCapitulos() {
  const caps = [...document.querySelectorAll('main > .capitulo')];
  const mede = () => {
    for (const c of caps) {
      const s = c.firstElementChild;
      if (s) s.style.setProperty('--alto', `${s.offsetHeight}px`);
    }
  };
  mede();
  let espera = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(espera);
    espera = setTimeout(() => { mede(); ScrollTrigger.refresh(); }, 120);
  });
  caps.forEach((c) => c.firstElementChild && ro.observe(c.firstElementChild));

  if (reduzido()) return;
  caps.forEach((c, i) => {
    const prox = caps[i + 1] ?? document.querySelector('.rodape');
    const s = c.firstElementChild;
    if (!prox || !s) return;
    const comEla = (sel) => [...(s.matches(sel) ? [s] : []), ...s.querySelectorAll(sel)];
    const recua = comEla('[data-recua]');
    const sombra = s.querySelector('.sombra');
    const desbota = comEla('[data-desbota]');
    const tl = gsap.timeline({ scrollTrigger: { trigger: prox, start: 'top bottom', end: 'top top', scrub: true } });
    if (recua.length) tl.fromTo(recua, { scale: 1 }, { scale: RECUA, ease: 'none' }, 0);
    if (sombra) tl.fromTo(sombra, { opacity: 0 }, { opacity: ESCURO, ease: 'power1.in' }, 0);
    if (desbota.length) tl.fromTo(desbota, { opacity: 1 }, { opacity: 0.12, ease: 'power1.in' }, 0);
  });
}
