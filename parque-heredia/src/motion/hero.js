// El hero: el sello en la punta de la línea 3 (girando sin parar, más rápido en el hover y con el scroll) y el pizarrón fijo
// mientras el panel de los niveles sube por encima de él (el bloque sube despacio, un décimo del scroll, para no parecer
// congelado; los objetos suben cada uno a su velocidad, en motion/objetos.js).
import gsap from 'gsap';
import { amortece, clamp, REDUZIDO } from './ease.js';

export function hero({ lenis }) {
  const sec = document.querySelector('[data-hero]');
  const palco = sec.querySelector('.hero__palco');
  const linha = sec.querySelector('.hero__linha--3');
  const ancora = sec.querySelector('[data-ancora="selo"]');
  const selo = sec.querySelector('[data-selo]');
  const gira = selo.querySelector('.selo__gira');

  // el sello va al ancla (medida por el layout, sin las transformaciones de la apertura)
  function posiciona() {
    palco.style.setProperty('--selo-x', `${linha.offsetLeft + ancora.offsetLeft}px`);
    palco.style.setProperty('--selo-y', `${linha.offsetTop + ancora.offsetTop}px`);
    palco.style.transformOrigin = `${selo.offsetLeft + selo.offsetWidth / 2}px ${selo.offsetTop + selo.offsetHeight / 2}px`;
  }
  posiciona();
  new ResizeObserver(posiciona).observe(sec.querySelector('.hero__titulo'));
  document.fonts?.ready.then(posiciona);

  // cuánto ha cubierto ya el panel de abajo al pizarrón (0 a 1)
  let cob = 0, forzada = null;
  const mede = () => { cob = forzada ?? clamp((lenis ? lenis.scroll : scrollY) / sec.offsetHeight); };
  if (lenis) lenis.on('scroll', mede); else addEventListener('scroll', mede, { passive: true });
  mede();

  let ang = 0, vel = 12, alvo = 12;
  selo.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') alvo = 34; });
  selo.addEventListener('pointerleave', () => { alvo = 12; });
  gsap.ticker.add((t, dms) => {
    const dt = Math.min(0.05, dms / 1000);
    sec.classList.toggle('is-coberto', cob >= 0.999);
    if (cob >= 0.999) return;
    if (!REDUZIDO) {
      const rolando = lenis ? Math.min(40, Math.abs(lenis.velocity) * 1.2) : 0;
      vel += (alvo + rolando - vel) * amortece(0.05, dt);
      ang = (ang + vel * dt) % 360;
      gira.setAttribute('transform', `rotate(${ang.toFixed(2)} 100 100)`);
      palco.style.transform = cob > 0 ? `scale(${(1 + cob * cob * 0.7).toFixed(4)})` : '';
    }
  });

  return {
    /** el viaje automático (motion/entrada.js) mueve el tablero sin mover la página; null devuelve el mando al scroll */
    fuerza(v) { forzada = v; mede(); },
    cobertura: () => cob, visivel: () => cob < 0.999,
  };
}
