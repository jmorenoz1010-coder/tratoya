// El hero: el mar vivo fijo detrás de la página (el barco pasando) y, en la apertura, una sola pasada de un avión cerca
// de la cámara, lo bastante grande para cubrir la pantalla, con el cuerpo en el medio de la palabra: la palabra aparece
// por donde pasó y el resto (símbolo, etiquetas, eslogan, cotización, ciudades) sube desde dentro de las líneas cuando
// su cola pasa por cada pieza. Después la palabra se rompe con el cursor. Al hacer scroll, la palabra sube con la
// página, el mar se mueve menos y se oscurece hasta la agencia; cuando las operaciones cubren la pantalla, el mar deja
// de dibujar.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { criaMar } from '../gl/mar.js';
import { escondeLinhas, sobeLinhas, reduzido, toque, cabe, aoMudarLargura } from './util.js';
import { lenis } from './rolagem.js';

const LARGURA_PALAVRA = 0.985;  // cuánto del ancho útil ocupa la palabra
const NOITE_MAX = 0.68;         // cuánto se oscurece el mar debajo de la agencia
const NOITE_DE = 0.12;          // empieza a oscurecerse al 12% de la primera pantalla...
const NOITE_ATE = 0.95;         // ...y llega al fondo al 95%
const ENTRADA = { zoom: 7.5, forma: 2.6, atrasoForma: 0.5, aviao: 0.3, esperaAviao: 2.5 };   // aviao: el mar solo antes de la pasada
const EMPURRA = 1.035;        // la cámara entra despacio en el mar durante la entrada (dolly)
const MARE_PAUSA = 1.5;       // segundos de pausa entre una marea y otra en las ciudades
const SIMBOLO_DUR = 1.06;     // el símbolo sube y aparece
const CTA_DUR = 1.0;

const ease = (x) => x * x * (3 - 2 * x);

export function iniciaHero() {
  const raiz = document.documentElement;
  const h1 = document.querySelector('.hero__palavra');
  const txt = h1.querySelector('.hero__palavra-txt');
  const canvas = document.querySelector('.mar__gl');

  // la palabra ocupa todo el ancho (el nombre puede cambiar en el config; la cuenta se hace en el momento)
  const ajusta = () => {
    const util = h1.getBoundingClientRect().width * LARGURA_PALAVRA;
    const tam = cabe(txt, util, { min: 40 });
    if (tam) h1.style.setProperty('--palavra-tam', `${tam.toFixed(2)}px`);
  };
  ajusta();

  const linhasTopo = escondeLinhas('.hero__topo .corte > span');
  const role = document.querySelector('.hero__role');
  const num = escondeLinhas('.hero__num .corte > span');
  const simbolo = document.querySelector('.hero__simbolo');
  const cta = escondeLinhas('.cta-fixo .corte > span');
  // las ciudades, arriba a la izquierda: las letras suben una a una
  const roleSpan = role.querySelector('.corte > span');
  roleSpan.innerHTML = [...roleSpan.textContent].map((l) => `<span class="l">${l === ' ' ? '&nbsp;' : l}</span>`).join('');
  const roleLetras = escondeLinhas(role.querySelectorAll('.l'));
  gsap.set(roleSpan, { yPercent: 0 });
  gsap.set(simbolo, { autoAlpha: 0, yPercent: 26 });
  const ctaEl = document.querySelector('.cta-fixo');
  if (!reduzido()) gsap.set(ctaEl, { autoAlpha: 0 });

  // en el hero el avión pasa una sola vez, en la apertura, cerca de la cámara (grande, desenfocado, encima de la palabra);
  // en el pie de página pasa allá arriba de vez en cuando. El barco pasa en el hueco entre la palabra y los textos de abajo
  // (en el celular bajo, 375 × 553, sube lo que haga falta para pasar encima del lema)
  const pe = innerHeight - document.querySelector('.hero__chamada').getBoundingClientRect().top;
  const navioYEmPe = Math.max(0.31, (pe + 0.12 * innerWidth) / innerHeight);
  const mar = criaMar(canvas, { foto: './img/mar.webp', palavra: txt, fixo: true, movimento: !reduzido(), toque: toque(), cena: { aviaoPerto: true, aviaoAuto: false, navioY: 0.27, navioYEmPe } });

  // el scroll lleva la palabra consigo y oscurece el mar
  const aoRolar = () => {
    if (!mar) return;
    const h = canvas.getBoundingClientRect().height || innerHeight;
    const v = lenis?.scroll;
    const y = Number.isFinite(v) ? v : scrollY;
    mar.rolagem = y / h;
    const k = Math.min(Math.max((y / innerHeight - NOITE_DE) / (NOITE_ATE - NOITE_DE), 0), 1);
    mar.noite = ease(k) * NOITE_MAX;
  };

  // después de la entrada, una marea pasa por las letras de las ciudades de vez en cuando (detenida fuera de la pantalla)
  const mare = reduzido() ? null : gsap.timeline({ paused: true, repeat: -1, repeatDelay: MARE_PAUSA })
    .to(roleLetras, { opacity: 0.38, duration: 0.7, ease: 'sine.inOut', stagger: 0.06 })
    .to(roleLetras, { opacity: 1, duration: 0.7, ease: 'sine.inOut', stagger: 0.06 }, 0.62);
  if (mare) {
    ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onToggle: (st) => (st.isActive ? mare.play() : mare.pause()) });
  }

  const entraTopo = (tl, t0) => {
    tl.add(sobeLinhas(linhasTopo, { passo: 0.07 }), t0)
      .to(simbolo, { autoAlpha: 1, yPercent: 0, duration: SIMBOLO_DUR, ease: 'expo.out' }, t0 + 0.05)
      .to(ctaEl, { autoAlpha: 1, duration: 0.25, clearProps: 'opacity,visibility' }, t0 + 0.2)
      .add(sobeLinhas(cta, { dur: CTA_DUR }), t0 + 0.2)
      .add(sobeLinhas(roleLetras, { passo: 0.035, dur: 0.95 }), t0 + 0.4)
      .add(sobeLinhas(num, {}), t0 + 0.5)
      .call(() => mare?.play(), null, t0 + 2.2);
    return tl;
  };

  // la entrada por la pasada del avión: cada pieza sube cuando la cola del avión pasa por la esquina de la pieza que queda
  // más adelante en el sentido del vuelo (las piezas del HTML quedan por encima del canvas, así que solo aparecen después
  // de que pasó entero). El reloj es el del propio avión, para que nada aparezca antes que él si la máquina se traba.
  const entraPelaPassada = () => {
    const passe = mar.passaRevelando();
    const d = [passe.ate[0] - passe.de[0], passe.ate[1] - passe.de[1]];
    const n = Math.hypot(d[0], d[1]);
    const dir = [d[0] / n, d[1] / n];
    const quando = (el) => {
      if (!el?.getClientRects().length) return 1;
      const r = el.getBoundingClientRect();
      const longe = Math.max(...[[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]]
        .map(([x, y]) => (x - passe.de[0]) * dir[0] + (y - passe.de[1]) * dir[1]));
      return Math.min(1, Math.max(0, (longe + passe.comp * 0.5) / n));
    };
    const rotulo = document.querySelector('.hero__rotulo');
    const chamada = document.querySelector('.hero__chamada');
    const pecas = [
      [simbolo, () => gsap.to(simbolo, { autoAlpha: 1, yPercent: 0, duration: SIMBOLO_DUR, ease: 'expo.out' })],
      [rotulo, () => sobeLinhas(rotulo.querySelectorAll('.corte > span'), { passo: 0.07 })],
      [chamada, () => sobeLinhas(chamada.querySelectorAll('.corte > span'), { passo: 0.07 })],
      // el botón de cotización (en el celular tiene fondo): la caja también queda oculta hasta que pasa la cola
      [ctaEl, () => { gsap.to(ctaEl, { autoAlpha: 1, duration: 0.25, clearProps: 'opacity,visibility' }); sobeLinhas(cta, { dur: CTA_DUR }); }],
      [role, () => sobeLinhas(roleLetras, { passo: 0.035, dur: 0.95 })],
      [document.querySelector('.hero__num'), () => sobeLinhas(num, {})],
    ].map(([el, fn]) => ({ s: quando(el), fn, feito: false }));
    const confere = () => {
      const v = mar.estado.aviao;
      const s = v?.revela ? (mar.estado.tempo - v.t0) / v.duracao : 1;
      for (const p of pecas) if (!p.feito && s >= p.s) { p.feito = true; p.fn(); }
      if (s >= 1) {
        gsap.ticker.remove(confere);
        gsap.delayedCall(1.4, () => mare?.play());
        gsap.delayedCall(1.0, () => mar.ondas(true));
      }
    };
    gsap.ticker.add(confere);
  };

  const solta = () => {
    raiz.classList.remove('abrindo');
    lenis?.start();
    ScrollTrigger.refresh();
  };

  const semMar = () => {
    // sin WebGL: la foto del mar quieta, la palabra en texto (con el filtro de grano) y el encabezado subiendo
    raiz.classList.remove('mar-vivo');
    const tl = gsap.timeline();
    tl.call(solta, null, 0);
    tl.fromTo(txt, { autoAlpha: 0, yPercent: 8 }, { autoAlpha: 1, yPercent: 0, duration: 1.4, ease: 'expo.out' }, 0.1);
    entraTopo(tl, 0.35);
  };

  if (!mar) {
    semMar();
    return { pronto: Promise.resolve() };
  }

  // el canvas aparece por encima de la foto con el mismo encuadre (sin pantalla negra) y la cámara entra despacio; la
  // palabra queda oculta hasta la pasada del avión (con movimiento reducido, ya viene formada)
  mar.exposicao = 1;
  mar.zoom = 1;
  mar.forma = reduzido() ? 1 : 0;
  mar.revela = !reduzido();

  const pronto = Promise.race([
    Promise.all([mar.pronto, document.fonts.ready]),
    new Promise((_, nao) => setTimeout(() => nao(new Error('el mar tardó')), 5500)),
  ]).then(() => {
    ajusta();
    raiz.classList.add('mar-vivo');
    aoRolar();
    mar.reescreve();
    mar.liga();
    const r = reduzido();
    const tl = gsap.timeline();
    tl.to(mar, { zoom: r ? 1 : EMPURRA, duration: r ? 0.01 : ENTRADA.zoom, ease: 'power2.out' }, 0)
      .call(solta, null, r ? 0 : 0.5);
    if (r) {
      tl.set(mar, { forma: 0 }, 0);
      entraTopo(tl, 0);
      return;
    }
    // la pasada del avión; si su foto no llega a tiempo, la palabra crece desde el medio y el encabezado sube, como antes
    const espera = new Promise((ok) => setTimeout(() => ok(false), ENTRADA.esperaAviao * 1000));
    Promise.race([mar.aviaoPronto, espera]).then((tem) => {
      if (tem) {
        gsap.delayedCall(ENTRADA.aviao, entraPelaPassada);
        return;
      }
      mar.revela = false;
      mar.forma = 1;
      const tl2 = gsap.timeline();
      tl2.to(mar, { forma: 0, duration: ENTRADA.forma, ease: 'power3.out' }, ENTRADA.atrasoForma);
      entraTopo(tl2, 0.75);
      tl2.call(() => mar.ondas(true), null, ENTRADA.atrasoForma + ENTRADA.forma);
    });
  }).catch((erro) => {
    console.warn('[hero]', erro);
    mar.desliga();
    semMar();
  });

  lenis?.on('scroll', aoRolar);
  addEventListener('scroll', () => { if (!lenis) aoRolar(); }, { passive: true });

  // cuando la primera operación cubre la pantalla, el mar se detiene (y vuelve cuando ella baja)
  const cobre = (sim) => {
    raiz.classList.toggle('mar-coberto', sim);
    if (sim) mar.desliga();
    else if (raiz.classList.contains('mar-vivo')) mar.liga();
  };
  ScrollTrigger.create({ trigger: '.villa', start: 'top 1px', end: 'bottom bottom', onToggle: (st) => cobre(st.isActive) });
  ScrollTrigger.create({ trigger: '.case', start: 'top 1px', end: 'max', onEnter: () => cobre(true), onLeaveBack: () => cobre(false) });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) mar.desliga();
    else if (raiz.classList.contains('mar-vivo') && !raiz.classList.contains('mar-coberto')) mar.liga();
  });

  aoMudarLargura(() => {
    ajusta();
    requestAnimationFrame(() => mar.reescreve());
  });

  canvas.addEventListener('mar:perdido', () => semMar());
  window.__mar = mar;            // las pruebas leen el estado desde aquí
  return { pronto, mar };
}
