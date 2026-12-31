// Los servicios: las palabras gigantes del mismo tamaño (la más larga ocupa ~88% del ancho). Cada línea entra con las
// letras subiendo desde abajo y girando hacia atrás, en orden aleatorio; después el equipo sube por encima de la
// escena. En la computadora, cuando termina la entrada, el motor del mar del hero (src/gl/mar.js, con la foto de la
// niebla en lugar del mar, sin barco ni avión) asume las palabras: el cursor rompe las letras como en el hero, deja la
// niebla clara en la foto y de vez en cuando un trazo invisible corta las palabras solo.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { criaMar } from '../gl/mar.js';
import { reduzido, toque, cabe, aoMudarLargura } from './util.js';

const LARGURA = 0.88;
const TETO = 0.148;        // la palabra nunca pasa de esta fracción de la altura de la pantalla
const DUR = 1.06;
const GIRO = -28;          // grados en X al comienzo
const ESPALHA = 0.38;      // segundos en los que se reparten los comienzos de las letras
const LINHA_PASSO = 0.11;  // el retraso de una línea a la siguiente
const NOITE = 0.08;        // la foto un poco por debajo (era la <img> al 92% sobre el fondo oscuro)

export function iniciaServicos() {
  const raiz = document.documentElement;
  const secao = document.querySelector('.servicos');
  const lista = document.querySelector('.servicos__lista');
  if (!lista) return;
  const palavras = [...lista.querySelectorAll('.servico__palavra')];
  const ajusta = () => {
    const util = lista.getBoundingClientRect().width * LARGURA;
    let menor = Infinity;
    for (const p of palavras) {
      const tam = cabe(p, util);
      if (tam) menor = Math.min(menor, tam);
    }
    if (menor < Infinity) lista.style.setProperty('--servico-tam', `${Math.min(menor, innerHeight * TETO).toFixed(1)}px`);
  };
  document.fonts.ready.then(() => { ajusta(); ScrollTrigger.refresh(); });

  // el efecto del cursor solo en la computadora (en táctil no hay cursor)
  const canvas = secao?.querySelector('.servicos__gl');
  const mar = canvas && !toque()
    ? criaMar(canvas, { foto: './img/servicos.webp', palavra: lista, noite: NOITE, fixo: false, movimento: !reduzido(), toque: false, cena: { navio: false, aviao: false, agua: false } })
    : null;
  let entrou = false;
  const assume = () => {
    if (!mar || !raiz.classList.contains('servicos-vivo')) return;
    mar.reescreve();
    mar.forma = 0;
    raiz.classList.add('servicos-texto');
    mar.ondas(!reduzido());
  };
  if (mar) {
    mar.forma = 1;   // las palabras del WebGL quedan ocultas hasta que termina la entrada de las letras
    canvas.addEventListener('mar:perdido', () => { raiz.classList.remove('servicos-vivo', 'servicos-texto'); mar.desliga(); });
    mar.pronto.then(async () => {
      await document.fonts.ready;
      raiz.classList.add('servicos-vivo');
      ScrollTrigger.create({
        trigger: secao, start: 'top bottom', end: 'bottom top',
        onToggle: (st) => (st.isActive ? mar.liga() : mar.desliga()),
      });
      if (entrou) assume();
    }).catch((e) => console.warn('[servicios]', e));
  }
  aoMudarLargura(() => { ajusta(); requestAnimationFrame(() => mar?.reescreve()); });

  // la escena queda fija: las líneas entran en secuencia cuando llega, no cuando cada palabra cruza la pantalla
  const r = reduzido();
  const porLinha = palavras.map((p) => p.querySelectorAll('.l'));
  porLinha.forEach((letras) => gsap.set(letras, { yPercent: r ? 0 : 108, rotationX: r ? 0 : GIRO }));
  ScrollTrigger.create({
    trigger: '.servicos', start: 'top 62%', once: true,
    onEnter: () => {
      const tl = gsap.timeline({ onComplete: () => { entrou = true; assume(); } });
      porLinha.forEach((letras, i) => tl.to(letras, {
        yPercent: 0, rotationX: 0, duration: r ? 0.01 : DUR, ease: 'expo.out',
        stagger: r ? 0 : { amount: ESPALHA, from: 'random' },
      }, r ? 0 : i * LINHA_PASSO));
    },
  });
  window.__marServicos = mar;   // para las pruebas
}
