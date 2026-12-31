// La entrada al colegio. El sello del tablero se abre como un lente y detrás está la puerta de Parque Heredia; el video la cruza, termina
// en blanco y ese blanco se extiende hasta ser el papel de la consulta. Dos formas de recorrerla, con las mismas piezas:
//  - el scroll: cada pantalla recorrida abre el lente y adelanta el video;
//  - "Consultar resultado": el viaje se reproduce solo, a la velocidad del video, y deja a la persona en el formulario.
// Si el video no carga a tiempo, se salta: nadie se queda sin consultar por una conexión lenta.
import gsap from 'gsap';
import { REDUZIDO, TOQUE, clamp, faixa } from './ease.js';

const ALTO = 5.4; // el alto de .entrada, en pantallas (entrada.css)
const LENTE = [0.04, 0.96], VIDEO = [0.4, 3.35], BLANCO = [3.2, 3.6];
const COLA = 0.55; // los últimos segundos del video, que se funden con el blanco
const ESPERA = 2500; // ms sin avanzar antes de rendirse
const suave = (t) => t * t * (3 - 2 * t);

export function entrada({ lenis, lousa, alLlegar }) {
  const sec = document.querySelector('[data-entrada]');
  const consulta = document.getElementById('consulta');
  const lente = sec.querySelector('[data-lente]'), video = sec.querySelector('[data-video]');
  const blanco = sec.querySelector('[data-blanco]'), aro = sec.querySelector('[data-aro]');
  const saltar = document.querySelector('[data-saltar]');
  const selo = document.querySelector('[data-selo]'), boton = document.querySelector('.hero__boton');
  const y = () => (lenis ? lenis.scroll : scrollY);

  function irAConsulta({ inmediato = false } = {}) {
    const top = consulta.getBoundingClientRect().top + scrollY;
    if (lenis) {
      lenis.resize();
      const lejos = Math.abs(top - lenis.scroll) > innerHeight * 1.5;
      lenis.scrollTo(top, inmediato || lejos ? { immediate: true, force: true } : { duration: 1, force: true });
    } else scrollTo(0, top);
    alLlegar();
  }

  if (REDUZIDO) {
    document.addEventListener('click', (e) => { if (e.target.closest('[data-consultar]')) { e.preventDefault(); irAConsulta(); } });
    return;
  }

  // el video: cuadrado y con la cámara centrada en el letrero para pantallas altas
  let cargado = false;
  function carga() {
    if (cargado) return;
    cargado = true;
    const n = matchMedia('(max-aspect-ratio: 4/5)').matches ? 'entrada-movil' : 'entrada';
    video.poster = `./video/${n}.webp`;
    video.src = `./video/${n}.mp4`;
    video.preload = 'auto';
    video.load();
  }
  if (document.readyState === 'complete') carga(); else addEventListener('load', carga, { once: true });
  const dur = () => (Number.isFinite(video.duration) && video.duration > 1 ? video.duration : 5.04);

  // iPhone solo pinta los cuadros buscados después de una primera reproducción, que pide un toque
  if (TOQUE) addEventListener('touchend', () => { carga(); if (!viaje) video.play().then(() => { if (!viaje) video.pause(); }).catch(() => {}); }, { once: true, passive: true });

  function pinta(l, b) {
    const visible = l > 0.001;
    lente.style.visibility = visible ? 'visible' : 'hidden';
    blanco.style.opacity = b.toFixed(3);
    // al final la cámara sigue empujando un poco: el blanco llega como continuación del movimiento
    video.style.transform = b > 0 ? `scale(${(1 + 0.12 * b).toFixed(4)})` : '';
    const borde = visible && l < 1;
    aro.style.visibility = borde ? 'visible' : 'hidden';
    if (!borde) { lente.style.clipPath = ''; return; }
    const r = (selo.offsetWidth ? selo : boton).getBoundingClientRect();
    const base = sec.firstElementChild.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2 - base.top;
    const lejos = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, base.height - cy));
    const raio = lejos * Math.pow(l, 1.6) + 1;
    lente.style.clipPath = `circle(${raio.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
    aro.style.width = aro.style.height = `${(raio * 2).toFixed(1)}px`;
    aro.style.left = `${cx.toFixed(1)}px`;
    aro.style.top = `${cy.toFixed(1)}px`;
  }

  let viaje = null;
  gsap.ticker.add(() => {
    if (viaje) { cuadro(); return; }
    const p = y() / (sec.offsetHeight / ALTO);
    if (p > ALTO) return;
    pinta(suave(faixa(p, ...LENTE)), suave(faixa(p, ...BLANCO)));
    const t = faixa(p, ...VIDEO) * (dur() - 0.05);
    if (video.readyState >= 1 && !video.seeking && Math.abs(video.currentTime - t) > 0.02) video.currentTime = t;
  });

  // --- el viaje automático ---
  function cuadro() {
    const v = viaje, ahora = performance.now();
    if (video.currentTime !== v.t) { v.t = video.currentTime; v.vivo = ahora; }
    else if (!video.ended && ahora - v.vivo > ESPERA) { termina(); return; }
    v.blanco = Math.max(v.blanco, clamp((video.currentTime - (dur() - COLA)) / COLA));
    if (video.ended) v.blanco = 1;
    pinta(v.lente, suave(v.blanco));
    if (v.lente >= 1 && v.blanco >= 1 && !v.fin) { v.fin = true; gsap.delayedCall(0.3, termina); }
  }
  const frena = (e) => { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); };
  const tecla = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); termina(); }
    else if ([' ', 'PageDown', 'PageUp', 'End', 'Home', 'ArrowDown', 'ArrowUp'].includes(e.key) && e.target !== saltar) frena(e);
  };
  const cerrojo = (pon) => {
    const f = pon ? addEventListener : removeEventListener;
    for (const ev of ['wheel', 'touchmove']) f(ev, frena, { capture: true, passive: false });
    f('keydown', tecla, true);
  };

  function sale() {
    if (viaje) return;
    carga();
    const p = y() / (sec.offsetHeight / ALTO);
    if (p > VIDEO[1]) { irAConsulta(); return; } // ya cruzó la puerta: directo al formulario
    lenis?.scrollTo(y(), { immediate: true, force: true });
    const l0 = suave(faixa(p, ...LENTE));
    viaje = { lente: l0, blanco: 0, t: -1, vivo: performance.now(), fin: false };
    if (l0 < 0.05) video.currentTime = 0;
    document.documentElement.classList.add('viajando');
    cerrojo(true);
    saltar.hidden = false;
    saltar.focus({ preventScroll: true });
    viaje.tw = gsap.to(viaje, {
      lente: 1, duration: 1.25 * (1 - l0) + 0.01, ease: 'power2.inOut',
      onUpdate() { if (viaje) lousa.fuerza(viaje.lente); },
    });
    const este = viaje;
    video.play().catch(() => { if (viaje === este) termina(); });
  }

  function termina() {
    if (!viaje) return;
    viaje.tw.kill();
    viaje = null;
    video.pause();
    cerrojo(false);
    saltar.hidden = true;
    pinta(1, 1);
    irAConsulta({ inmediato: true });
    lousa.fuerza(null);
    document.documentElement.classList.remove('viajando');
  }
  saltar.addEventListener('click', termina);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-consultar]')) return;
    e.preventDefault();
    sale();
  });
}
