// Las operaciones: cada destino entra con la foto subiendo por encima del anterior (con un poco de paralaje dentro de
// ella) y el nombre letra por letra desde dentro de la línea; los datos del pie suben justo después. En el celular, el
// nombre cabe en el ancho.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { escondeLinhas, sobeLinhas, reduzido, toque, cabe, aoMudarLargura, FORA } from './util.js';

const PARALAXE = 13;          // % de la foto que sube por dentro mientras llega el capítulo
const LETRA_PASSO = 0.044;
const LETRA_DUR = 0.96;
const ENTRA = 'top 62%';

export function iniciaCases() {
  const cases = [...document.querySelectorAll('.case')];
  const r = reduzido();
  for (const c of cases) {
    const cena = c.querySelector('.case__cena');
    const foto = c.querySelector('.case__foto');
    const letras = c.querySelectorAll('.case__letra');
    const dados = escondeLinhas(c.querySelectorAll('.case__dados .corte > span, .case__link .corte > span'));
    gsap.set(letras, { yPercent: FORA });
    const conta = c.querySelector('.case__conta');
    gsap.set(conta, { autoAlpha: 0 });

    if (!r) {
      gsap.fromTo(foto, { yPercent: -PARALAXE, scale: 1.12 }, {
        yPercent: 0, scale: 1.04, ease: 'none',
        scrollTrigger: { trigger: c, start: 'top bottom', end: 'top top', scrub: true },
      });
    }
    ScrollTrigger.create({
      trigger: c, start: ENTRA, once: true,
      onEnter: () => {
        gsap.to(letras, { yPercent: 0, duration: r ? 0.01 : LETRA_DUR, ease: 'expo.out', stagger: r ? 0 : LETRA_PASSO });
        sobeLinhas(dados, { atraso: r ? 0 : 0.35, passo: 0.05 });
        gsap.to(conta, { autoAlpha: 1, duration: 0.6, delay: r ? 0 : 0.5 });
      },
    });
    // solo la operación actual y las vecinas quedan promovidas en la tarjeta de video
    ScrollTrigger.create({
      trigger: c, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => { foto.style.willChange = st.isActive ? 'transform' : 'auto'; },
    });
    void cena;
  }

  // en el celular, el nombre más largo cabe en el ancho
  const ajusta = () => {
    const nomes = document.querySelectorAll('.case__nome');
    if (!nomes.length) return;
    // en computador solo se encoge el nombre que no cabe
    for (const n of nomes) {
      n.style.fontSize = '';
      if (innerWidth < 900) continue;
      const livre = innerWidth * 0.93 - 2 * n.offsetLeft;   // con sitio para el 03 / 05 de la esquina
      if (n.offsetWidth > livre) n.style.fontSize = `${((parseFloat(getComputedStyle(n).fontSize) * livre) / n.offsetWidth).toFixed(1)}px`;
    }
    if (innerWidth >= 900) return;
    // el margen real (el left del nombre), no el texto de la variable CSS
    const util = innerWidth - 2 * (parseFloat(getComputedStyle(nomes[0]).left) || 16);
    let menor = Infinity;
    for (const n of nomes) {
      const tam = cabe(n, util);
      if (tam) menor = Math.min(menor, tam);
    }
    if (menor < Infinity) document.documentElement.style.setProperty('--nome-max', `${menor.toFixed(1)}px`);
  };
  document.fonts.ready.then(ajusta);
  aoMudarLargura(ajusta);
  void toque;
}
