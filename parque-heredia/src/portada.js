// La entrada al colegio. El video se trae en segundo plano; al deslizar el botón del bloque "Cómo consultar", la entrada
// aparece con el cambio en 3D (primero como imagen), el video se reproduce desde ese mismo cuadro, termina en blanco y el blanco es el fondo de la consulta.
// Si todavía no ha bajado, el botón espera girando; solo tras una espera larga se salta, para que nadie quede sin consultar.
import ancho from './media/entrada.mp4';
import alto from './media/entrada-movil.mp4';
import paseoAncho from './media/paseo.webp';
import paseoAlto from './media/paseo-movil.webp';
import { boton as montaBoton } from './boton.jsx';

const PACIENCIA = 20000; // ms que se espera la descarga antes de pasar al formulario
const ATASCO = 3000; // ms con el video detenido antes de rendirse
const DURA = 3.2;    // s del paseo
const CRUCE = 420;    // ms del paso 3D antes de que arranque el paseo
const COLA = 0.5;    // s finales del video que se funden con el blanco (igual que la transición de .blanco)

export function portada({ alLlegar, alSalir, adelanta, bloques }) {
  const raiz = document.documentElement;
  const sec = document.querySelector('[data-portada]'), escena = sec.querySelector('[data-escena]');
  const video = sec.querySelector('video'), saltar = document.querySelector('[data-saltar]');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const vertical = matchMedia('(max-aspect-ratio: 4/5)');
  let viaje = null, listo = null, paseo = null, lista = false;

  async function baja(url) {
    for (let intento = 0; ; intento++) {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(PACIENCIA) });
        if (!r.ok) throw new Error(String(r.status));
        return URL.createObjectURL(await r.blob());
      } catch (e) { if (intento) throw e; } // un segundo intento por si la señal se cayó un momento
    }
  }

  /**
   * Una sola descarga, la misma para la espera y para el paseo. Se baja completo, porque el iPhone ignora preload.
   * Con ahorro de batería, el iPhone no deja reproducir videos después de un arrastre: se comprueba aquí, antes de que
   * la persona llegue al botón, y en ese caso se trae el mismo paseo como imagen animada, que siempre se mueve.
   */
  function prepara() {
    listo ??= (async () => {
      const v = vertical.matches;
      video.src = await baja(v ? alto : ancho);
      video.load();
      try { await video.play(); video.pause(); video.currentTime = 0; } catch { paseo = await baja(v ? paseoAlto : paseoAncho); }
      lista = true;
    })().catch((e) => { listo = null; throw e; });
    return listo;
  }
  function trae() {
    if (reducido.matches || navigator.connection?.saveData || raiz.classList.contains('en-consulta')) { adelanta(); return; }
    prepara().catch(() => {}).finally(adelanta);
  }
  // apenas se ve la portada, sin esperar a nada más
  const imagen = escena.querySelector('img');
  if (imagen.complete) trae(); else for (const ev of ['load', 'error']) imagen.addEventListener(ev, trae, { once: true });

  /** al completar el botón. Si el paseo todavía viene en camino, devuelve la espera y el botón muestra el arco girando */
  function sale() {
    if (viaje) return;
    if (reducido.matches) { llega(); return; }
    const este = viaje = {};
    if (lista) { arranca(este); return; }
    saltar.hidden = false;
    return Promise.race([prepara(), new Promise((_, no) => setTimeout(no, PACIENCIA))])
      .then(() => { if (viaje === este) arranca(este); }, () => { if (viaje === este) llega(); });
  }

  function arranca(este) {
    raiz.classList.add('viajando');
    // en el celular la imagen no llena el alto: al arrancar, la cámara se acerca hasta llenarlo
    escena.style.setProperty('--acerca', Math.max(1, sec.clientHeight / escena.offsetHeight).toFixed(4));
    bloques.cruza();
    saltar.hidden = false;
    saltar.focus({ preventScroll: true });
    este.cruce = setTimeout(() => { if (viaje === este) camina(este); }, CRUCE);
  }

  function camina(este) {
    este.t = -1; este.vivo = performance.now();
    if (paseo) { anima(este); return; }
    video.play().then(() => { if (viaje === este) este.cuadro = requestAnimationFrame(sigue); }, async () => {
      // se podía al abrir la página, pero ya no
      try { paseo = await baja(vertical.matches ? paseoAlto : paseoAncho); } catch { /* sin señal */ }
      if (viaje === este) { if (paseo) anima(este); else blanquea(); }
    });
  }

  function anima(este) {
    const img = new Image();
    img.className = 'paseo'; img.alt = '';
    este.img = img;
    img.onload = () => {
      if (viaje !== este) return;
      video.after(img);
      este.fin0 = setTimeout(() => { if (viaje === este) blanquea(); }, (DURA - COLA) * 1000);
    };
    img.onerror = () => { if (viaje === este) blanquea(); };
    img.src = `${paseo}#${Date.now()}`; // cada viaje empieza desde el primer cuadro
  }

  function sigue(ahora) {
    if (!viaje) return;
    if (video.currentTime !== viaje.t) { viaje.t = video.currentTime; viaje.vivo = ahora; }
    if (video.currentTime > 0) sec.classList.add('en-marcha');
    const queda = (video.duration || Infinity) - video.currentTime;
    if (video.ended || queda <= COLA || ahora - viaje.vivo > ATASCO) blanquea();
    else viaje.cuadro = requestAnimationFrame(sigue);
  }

  function blanquea() {
    if (viaje.fin) return;
    sec.classList.add('en-blanco');
    viaje.fin = setTimeout(llega, COLA * 1000);
  }

  function termina() {
    if (viaje) { cancelAnimationFrame(viaje.cuadro); clearTimeout(viaje.fin); clearTimeout(viaje.fin0); clearTimeout(viaje.cruce); }
    viaje = null;
  }

  function llega() {
    termina();
    if (location.hash !== '#consulta') history.pushState(null, '', '#consulta');
    muestra();
  }

  /** del formulario al inicio, en el bloque que se pida */
  function vuelve(bloque) {
    history.pushState(null, '', location.pathname);
    muestra(bloque);
  }

  /** la dirección manda: con #consulta, el formulario; sin él, la portada (así funciona el botón "atrás") */
  function muestra(bloque = 1) {
    const en = location.hash === '#consulta';
    raiz.classList.toggle('en-consulta', en);
    raiz.classList.remove('viajando');
    sec.classList.remove('en-marcha', 'en-blanco');
    saltar.hidden = true;
    sec.querySelector('.paseo')?.remove();
    video.pause();
    if (video.readyState) video.currentTime = 0;
    if (en) { scrollTo(0, 0); alLlegar(); return; }
    alSalir(); // al volver al inicio no queda nada de la última consulta
    bloques.salta(bloque);
    trae(); boton.regresa();
    if (bloque === 1) boton.enfoca();
  }

  const boton = montaBoton(document.querySelector('[data-consultar]'), {
    label: 'Deslice y consulte', confirmedLabel: '¡Adelante!', loadingLabel: 'Abriendo la puerta…', hint: 'Arrastre hasta el final o presione Enter para consultar el resultado.', onConfirm: sale, toques: 2,
  });
  saltar.addEventListener('click', llega);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && viaje) llega(); });
  document.querySelector('[data-inicio]').addEventListener('click', (e) => {
    e.preventDefault();
    if (viaje) return;
    if (location.hash !== '#consulta') { bloques.ir(0); return; }
    vuelve(0);
  });
  addEventListener('popstate', () => {
    termina();
    muestra();
  });
  return { vuelve };
}
