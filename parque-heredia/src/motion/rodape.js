// El nombre gigante del pie de página: las letras suben una a una cuando llega (por tiempo, en una marca) y, con el mouse, la letra
// que toca el cursor da un saltito y se asienta.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { REDUZIDO, TOQUE } from './ease.js';

export function rodape() {
  const marca = document.querySelector('[data-marca]');
  if (!marca || REDUZIDO) return;
  const letras = [...marca.querySelectorAll('.rodape__letra')];
  gsap.set(letras, { yPercent: 18, opacity: 0 });
  ScrollTrigger.create({
    trigger: marca,
    start: 'top 92%',
    onEnter: () => gsap.to(letras, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'back.out(1.3)', overwrite: true }),
  });
  ScrollTrigger.create({
    trigger: marca,
    start: 'top bottom',
    onLeaveBack: () => gsap.set(letras, { yPercent: 18, opacity: 0, overwrite: true }),
  });
  if (TOQUE) return;
  letras.forEach((l, i) => {
    l.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || gsap.isTweening(l) || document.documentElement.classList.contains('rolando')) return;
      gsap.timeline()
        .to(l, { yPercent: -7, rotation: i % 2 ? 3 : -3, duration: 0.28, ease: 'sine.out' })
        .to(l, { yPercent: 0, rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.55)' });
    });
  });
}
