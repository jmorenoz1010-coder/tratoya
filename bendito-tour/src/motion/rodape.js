// El pie de página: la palabra gigante en el mar de noche, con el mismo efecto del cursor del hero y el mismo mar vivo
// (el barco pasa arriba de la palabra; la primera vez que aparece, crece desde el medio). El botón de cotización
// desaparece cuando llega el pie de página.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { criaMar } from '../gl/mar.js';
import { reduzido, toque, aoMudarLargura } from './util.js';

const LARGURA = 0.985;
const NOITE = 0.5;
const FORMA_DUR = 2.5;     // la palabra del pie de página creciendo desde el medio la primera vez
const CENA = { navioY: 0.62, navioYEmPe: 0.47, navioFase: 0.56 };   // el barco pasa arriba de la palabra, en otro punto de la vuelta

export function iniciaRodape() {
  const raiz = document.documentElement;
  const caixa = document.querySelector('.rodape__palavra');
  const txt = document.querySelector('.rodape__palavra-txt');
  const canvas = document.querySelector('.rodape__gl');
  if (!caixa || !txt) return;

  const ajusta = () => {
    // el p de la palabra ya va de margen a margen: su ancho es el útil
    const util = txt.getBoundingClientRect().width * LARGURA;
    // las letras de verdad, a 100 px: en computador suman las dos palabras y su separación; en celular manda la más larga
    const linhas = [...txt.querySelectorAll('.palavra-linha')];
    const antes = txt.style.fontSize;
    txt.style.fontSize = '100px';
    const larg = linhas.map((l) => { const c = [...l.querySelectorAll('.l')]; return c.at(-1).getBoundingClientRect().right - c[0].getBoundingClientRect().left; });
    txt.style.fontSize = antes;
    const total = innerWidth < 900 ? Math.max(...larg) : larg.reduce((t, x) => t + x, 24 * (larg.length - 1));
    const tam = Math.max(40, (100 * util) / total);
    if (tam) raiz.style.setProperty('--palavra-pe', `${tam.toFixed(2)}px`);
  };
  document.fonts.ready.then(() => { ajusta(); ScrollTrigger.refresh(); });
  aoMudarLargura(() => { ajusta(); ScrollTrigger.refresh(); });

  // el botón de cotización sale de escena cuando el pie de página se acerca a la parte superior
  ScrollTrigger.create({
    trigger: '.rodape', start: 'top 12%',
    onEnter: () => raiz.classList.add('cta-sumido'),
    onLeaveBack: () => raiz.classList.remove('cta-sumido'),
  });

  const mar = canvas ? criaMar(canvas, { foto: './img/mar.webp', palavra: txt, noite: NOITE, fixo: false, movimento: !reduzido(), toque: toque(), cena: CENA }) : null;
  if (!mar) return;
  window.__marRodape = mar;      // las pruebas leen el estado desde aquí
  let formou = false;
  mar.forma = 1;
  canvas.addEventListener('mar:perdido', () => { raiz.classList.remove('rodape-vivo'); mar.desliga(); });
  mar.pronto.then(async () => {
    await document.fonts.ready;
    ajusta();
    mar.reescreve();
    raiz.classList.add('rodape-vivo');
    ScrollTrigger.create({
      trigger: canvas, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => {
        if (!st.isActive) { mar.desliga(); return; }
        mar.liga();
        if (!formou) {
          formou = true;
          gsap.to(mar, { forma: 0, duration: reduzido() ? 0.01 : FORMA_DUR, ease: 'power3.out', delay: 0.15, onComplete: () => mar.ondas(!reduzido()) });
        }
      },
    });
  }).catch((e) => console.warn('[pie de página]', e));
  aoMudarLargura(() => requestAnimationFrame(() => mar.reescreve()));
}
