// Entrada de los textos por marca (tiempo fijo, nunca atada al scroll): cada [data-entra] sube a su lugar cuando llega a
// ~88% de la pantalla y se queda. Solo vuelve a ocultarse cuando ya desapareció por debajo de la pantalla (al volver hacia arriba), para que la
// siguiente pasada se reproduzca de nuevo. Lo que está a la vista nunca desaparece.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { REDUZIDO } from './ease.js';

export function entra() {
  const els = [...document.querySelectorAll('[data-entra]')];
  if (REDUZIDO) return;
  gsap.set(els, { opacity: 0, y: 28 });
  for (const el of els) {
    // los hermanos que entran juntos vienen escalonados
    const irmaos = [...el.parentElement.children].filter((c) => c.hasAttribute('data-entra'));
    const atraso = irmaos.indexOf(el) * 0.1;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: 0.9, delay: atraso, ease: 'k-out', overwrite: true }),
    });
    ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      onLeaveBack: () => gsap.set(el, { opacity: 0, y: 28, overwrite: true }),
    });
    // el Tab que cae en un bloque todavía oculto muestra el bloque
    el.addEventListener('focusin', () => gsap.to(el, { opacity: 1, y: 0, duration: 0.3, overwrite: true }));
  }
}
