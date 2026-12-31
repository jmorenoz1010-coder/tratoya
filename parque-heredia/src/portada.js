// La portada. Muestra el primer cuadro del video como imagen (liviana, pinta de una vez) y trae el video en segundo plano.
// Al deslizar el botón se reproduce desde ese mismo cuadro, termina en blanco y el blanco es el fondo de la consulta.
// Si el video no arranca a tiempo, se salta: nadie se queda sin consultar por una conexión lenta.
import ancho from './media/entrada.mp4';
import alto from './media/entrada-movil.mp4';
import { boton as montaBoton } from './boton.jsx';

const ESPERA = 1800; // ms sin avanzar antes de pasar al formulario
const COLA = 0.5;    // s finales del video que se funden con el blanco (igual que la transición de .blanco)

export function portada({ alLlegar, adelanta }) {
  const raiz = document.documentElement;
  const sec = document.querySelector('[data-portada]'), escena = sec.querySelector('[data-escena]');
  const video = sec.querySelector('video'), saltar = sec.querySelector('[data-saltar]');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const vertical = matchMedia('(max-aspect-ratio: 4/5)');
  let viaje = null, bajada = null;

  // se baja completo, porque el iPhone ignora preload; con ahorro de datos solo se pide al tocar el botón
  function trae() {
    if (bajada || video.src || reducido.matches || navigator.connection?.saveData || raiz.classList.contains('en-consulta')) { if (!bajada) adelanta(); return; }
    const url = vertical.matches ? alto : ancho, corte = new AbortController();
    bajada = corte;
    fetch(url, { signal: corte.signal })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); })
      .then((b) => { if (!viaje) { video.src = URL.createObjectURL(b); video.preload = 'auto'; video.load(); } })
      .catch(() => {})
      .finally(() => { bajada = null; adelanta(); });
  }
  if (document.readyState === 'complete') trae(); else addEventListener('load', trae, { once: true });

  function sale() {
    if (viaje) return;
    if (reducido.matches) { llega(); return; }
    adelanta();
    viaje = { t: -1, vivo: performance.now() };
    // en el celular la imagen no llena el alto: al arrancar, la cámara se acerca hasta llenarlo
    escena.style.setProperty('--acerca', Math.max(1, sec.clientHeight / escena.offsetHeight).toFixed(4));
    raiz.classList.add('viajando');
    saltar.hidden = false;
    saltar.focus({ preventScroll: true });
    if (!video.src) { bajada?.abort(); video.src = vertical.matches ? alto : ancho; }
    // play() va dentro del toque: en modo de bajo consumo el iPhone no lo permite después
    video.play().catch(() => setTimeout(() => { if (viaje && video.paused) blanquea(); }, 150));
    viaje.cuadro = requestAnimationFrame(sigue);
  }

  function sigue(ahora) {
    if (!viaje) return;
    if (video.currentTime !== viaje.t) { viaje.t = video.currentTime; viaje.vivo = ahora; }
    if (video.currentTime > 0) sec.classList.add('en-marcha');
    const queda = (video.duration || Infinity) - video.currentTime;
    if (video.ended || queda <= COLA || ahora - viaje.vivo > ESPERA) blanquea();
    else viaje.cuadro = requestAnimationFrame(sigue);
  }

  function blanquea() {
    if (viaje.fin) return;
    sec.classList.add('en-blanco');
    viaje.fin = setTimeout(llega, COLA * 1000);
  }

  function llega() {
    if (viaje) { cancelAnimationFrame(viaje.cuadro); clearTimeout(viaje.fin); }
    viaje = null;
    if (location.hash !== '#consulta') history.pushState(null, '', '#consulta');
    muestra();
  }

  /** la dirección manda: con #consulta, el formulario; sin él, la portada (así funciona el botón "atrás") */
  function muestra() {
    const en = location.hash === '#consulta';
    raiz.classList.toggle('en-consulta', en);
    raiz.classList.remove('viajando');
    sec.classList.remove('en-marcha', 'en-blanco');
    saltar.hidden = true;
    video.pause();
    if (video.readyState) video.currentTime = 0;
    scrollTo(0, 0);
    if (en) alLlegar(); else { trae(); boton.regresa(); boton.enfoca(); }
  }

  const boton = montaBoton(sec.querySelector('[data-consultar]'), {
    label: 'Desliza y consulta', confirmedLabel: '¡Adelante!', hint: 'Arrastra hasta el final o presiona Enter para consultar el resultado.', onConfirm: sale, toques: 2,
  });
  // por si el navegador no toma el arrastre como un toque: se reintenta cuando el dedo se levanta
  addEventListener('touchend', () => { if (viaje && video.paused && !video.ended) video.play().catch(() => {}); }, { passive: true });
  saltar.addEventListener('click', llega);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && viaje) llega(); });
  document.querySelector('[data-inicio]').addEventListener('click', (e) => {
    e.preventDefault();
    history.pushState(null, '', location.pathname);
    muestra();
  });
  addEventListener('popstate', () => {
    if (viaje) { cancelAnimationFrame(viaje.cuadro); clearTimeout(viaje.fin); viaje = null; }
    muestra();
  });
}
