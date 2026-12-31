// El equipo: la foto respira un poco con el scroll; el párrafo sube con revela.js y las fichas se abren en hover (CSS).
import gsap from 'gsap';
import { reduzido } from './util.js';

const RESPIRA = { de: 1.09, ate: 1.02, desce: -4.5 };   // la foto llega un poco más grande y más arriba, y se asienta

export function iniciaEquipe() {
  const foto = document.querySelector('.equipe__foto img');
  if (!foto || reduzido()) return;
  gsap.fromTo(foto, { scale: RESPIRA.de, yPercent: RESPIRA.desce }, {
    scale: RESPIRA.ate, yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: '.capitulo--equipe', start: 'top bottom', end: 'top top', scrub: true },
  });
}
