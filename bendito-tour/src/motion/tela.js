// La pantalla de las rutas: el puente de mando de un barco al atardecer, con la película de la operación en la pantalla
// de la tableta de la foto (src/gl/tela.js). La escena queda fija mientras la cámara entra despacio hacia la pantalla; la
// pantalla se enciende cuando el vidrio completo ya está a la vista. La etiqueta "Ver la operación" sigue al cursor encima
// de la pantalla y hacer clic en ella abre la película.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { criaTela, projeta } from '../gl/tela.js';
import { matrix3d } from '../gl/homografia.js';
import { TELA } from '../config.js';
import { reduzido, toque } from './util.js';
import { lenis } from './rolagem.js';

const SEGUE = 0.16;        // cuánto del camino hasta el cursor avanza la etiqueta por cuadro (~0.35 s para asentarse)
const ZOOM = [1, 1.38];    // la cámara de la computadora, del comienzo al final de la escena fija (el celular usa el zoomCelular de la foto)
const PARALAXE = 0.045;    // en la entrada la foto avanza más despacio que la página (fracción de la altura de la foto)
const LIGA_EM = 'top 40%'; // la pantalla se enciende cuando el vidrio entero ya está a la vista
const LIGA_DUR = 1.1;      // la pantalla encendiéndose
const DESLIGA_DUR = 0.28;
const ALVO = [1000, 658];  // el tamaño de dibujo del .tela__tela (el área de clic y la versión sin WebGL)

export function iniciaTela({ abreFilme }) {
  const raiz = document.documentElement;
  const secao = document.querySelector('.tela');
  if (!secao) return;
  const palco = secao.querySelector('.tela__palco');
  const canvas = secao.querySelector('.tela__gl');
  const foto = secao.querySelector('.tela__foto');
  const alvo = secao.querySelector('.tela__tela');
  const botao = secao.querySelector('.tela__botao');
  const celular = () => matchMedia('(max-width: 899px)').matches;

  // la foto elegida en el config o la pedida en la dirección; el WebGL y la <img> usan el mismo archivo (una sola
  // descarga): la grande cuando la parte de la foto que aparece, ampliada por la cámara, supera a la pequeña
  const cena = TELA.cockpit;
  const video = secao.querySelector('.tela__proa');
  const toca = (sim) => { if (sim && !reduzido()) video.play().catch(() => {}); else video.pause(); };
  const zooms = () => (celular() ? cena.zoomCelular ?? [1, 1] : ZOOM);
  const [FW, FH] = cena.tamanho;
  const corte = Math.min(1, (innerWidth / innerHeight) / (FW / FH));
  const precisa = (Math.min(devicePixelRatio || 1, 1.5) * innerWidth * zooms()[1]) / corte;
  const arquivo = precisa > 1760 ? cena.foto : cena.fotoPequena;
  foto.removeAttribute('srcset');
  foto.src = arquivo;
  foto.alt = cena.alt;
  palco.style.setProperty('--foco-x', `${(cena.foco[0] * 100).toFixed(2)}%`);
  palco.style.setProperty('--foco-y', `${(cena.foco[1] * 100).toFixed(2)}%`);

  const cam = { zoom: zooms()[0], paralaxe: 0 };
  let tela = null;
  let viva = false;          // el WebGL ya pinta (antes de eso, y si falla, vale la cuenta sin él)
  let ativa = false;         // la sección está en pantalla

  // el .tela__tela sobre la pantalla de la foto, siguiendo la cámara (a cada cuadro con el WebGL vivo, por la respiración)
  const encaixa = () => {
    const r = palco.getBoundingClientRect();
    const cantos = tela && viva ? tela.cantosNaCaixa() : projeta(cena, r.width, r.height, cam.zoom);
    alvo.style.transform = matrix3d(cantos, ALVO[0], ALVO[1]);
    palco.style.setProperty('--tela-x', `${((cantos[2][0] + cantos[3][0]) / 2).toFixed(1)}px`);
    palco.style.setProperty('--tela-y', `${((cantos[2][1] + cantos[3][1]) / 2).toFixed(1)}px`);
    palco.style.setProperty('--tela-cx', `${((cantos[0][0] + cantos[2][0]) / 2).toFixed(1)}px`);
    palco.style.setProperty('--tela-cy', `${((cantos[0][1] + cantos[2][1]) / 2).toFixed(1)}px`);
  };
  const aplicaCamera = () => {
    palco.style.setProperty('--zoom', cam.zoom.toFixed(4));
    if (tela) { tela.zoom = cam.zoom; tela.paralaxe = cam.paralaxe; }
    encaixa();
  };
  new ResizeObserver(() => { tela?.tamanhos(); encaixa(); }).observe(palco);
  // sin WebGL (o si se cae), la versión en CSS asume en el mismo lugar
  const semGl = () => {
    tela?.desliga();
    tela = null;
    viva = false;
    window.__tela = null;
    raiz.classList.remove('tela-viva');
    encaixa();
  };

  // el WebGL y las fotos solo cargan después de la apertura de la página y con la sección a menos de 60% de pantalla (la
  // apertura no comparte el ancho de banda ni el hilo principal con ellos)
  const comeca = () => {
    tela = criaTela(canvas, {
      cena,
      foto,                                         // la propia <img> de la página (una sola descarga)
      feed: secao.querySelector('.tela__proa'),     // ídem, la proa de la versión sin WebGL
      destinos: TELA.destinos,
      fonte: getComputedStyle(document.body).fontFamily,
      movimento: !reduzido(),
      respira: celular() ? [0, 1] : [1, 1],
      aoPintar: () => { if (viva) encaixa(); },
    });
    window.__tela = tela;   // para pruebas automáticas (encender, zoom)
    if (!tela) return;
    canvas.addEventListener('tela:perdida', semGl);
    tela.pronto.then(() => {
      viva = true;
      raiz.classList.add('tela-viva');
      aplicaCamera();
      if (ativa) tela.liga();
      if (reduzido()) {
        // con movimiento reducido la pantalla ya está encendida, como en la versión sin WebGL
        tela.acesa = 1;
        return;
      }
      ScrollTrigger.create({
        trigger: secao, start: LIGA_EM,
        onEnter: () => gsap.to(tela, { acesa: 1, duration: LIGA_DUR, ease: 'none', overwrite: true }),
        onLeaveBack: () => gsap.to(tela, { acesa: 0, duration: DESLIGA_DUR, ease: 'power2.in', overwrite: true }),
      });
    }).catch((e) => { console.warn('[tela]', e); semGl(); });
  };
  const perto = new IntersectionObserver((itens) => {
    if (!itens.some((i) => i.isIntersecting)) return;
    perto.disconnect();
    comeca();
  }, { rootMargin: '60% 0px' });
  const observaDepoisDaAbertura = () => {
    if (!raiz.classList.contains('abrindo')) { perto.observe(secao); return; }
    const mo = new MutationObserver(() => {
      if (raiz.classList.contains('abrindo')) return;
      mo.disconnect();
      perto.observe(secao);
    });
    mo.observe(raiz, { attributes: true, attributeFilter: ['class'] });
  };
  observaDepoisDaAbertura();

  // la sección en pantalla: el bucle del WebGL solo corre aquí (y se detiene debajo de la película abierta)
  const filme = document.querySelector('.filme');
  ScrollTrigger.create({
    trigger: secao, start: 'top bottom', end: 'bottom top',
    onToggle: (st) => {
      ativa = st.isActive;
      if (ativa && !filme?.open) { tela?.liga(); toca(true); } else { tela?.desliga(); toca(false); }
    },
  });
  const abre = () => { tela?.desliga(); toca(false); abreFilme?.(); };
  filme?.addEventListener('close', () => { if (ativa) { tela?.liga(); toca(true); } });

  // la cámara: la foto avanza más despacio a la entrada y, fija, entra despacio hacia la pantalla
  if (reduzido()) {
    const [z0, z1] = zooms();
    cam.zoom = (z0 + z1) / 2;
    aplicaCamera();
  } else {
    gsap.fromTo(cam, { paralaxe: -PARALAXE }, {
      paralaxe: 0, ease: 'none', onUpdate: aplicaCamera,
      scrollTrigger: { trigger: secao, start: 'top bottom', end: 'top top', scrub: true },
    });
    gsap.fromTo(cam, { zoom: () => zooms()[0] }, {
      zoom: () => zooms()[1], ease: 'power1.inOut', onUpdate: aplicaCamera,
      scrollTrigger: { trigger: secao, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
    });
  }
  aplicaCamera();

  // la etiqueta sigue al cursor por encima de la pantalla. Vive en coordenadas de la ventana (solo el dibujo descuenta el
  // escenario), para no quedarse atrás cuando la página hace scroll debajo de un cursor quieto
  if (!toque()) {
    const alvoXY = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    const ultimo = { x: -1, y: -1 };
    let dentro = false;
    let laco = 0;
    addEventListener('pointermove', (e) => { ultimo.x = e.clientX; ultimo.y = e.clientY; }, { passive: true });
    const anda = () => {
      pos.x += (alvoXY.x - pos.x) * SEGUE;
      pos.y += (alvoXY.y - pos.y) * SEGUE;
      const r = palco.getBoundingClientRect();
      botao.style.setProperty('--x', `${pos.x - r.left}px`);
      botao.style.setProperty('--y', `${pos.y - r.top}px`);
      if (dentro || Math.abs(alvoXY.x - pos.x) + Math.abs(alvoXY.y - pos.y) > 0.5) laco = requestAnimationFrame(anda);
      else laco = 0;
    };
    const mira = (x, y, pula) => {
      alvoXY.x = x - botao.offsetWidth / 2;
      alvoXY.y = y - botao.offsetHeight / 2;
      if (pula) { pos.x = alvoXY.x; pos.y = alvoXY.y; }
      if (!laco) laco = requestAnimationFrame(anda);
    };
    alvo.addEventListener('pointerenter', (e) => { dentro = true; palco.classList.add('segue'); mira(e.clientX, e.clientY, true); });
    alvo.addEventListener('pointermove', (e) => mira(e.clientX, e.clientY, false));
    alvo.addEventListener('pointerleave', () => { dentro = false; palco.classList.remove('segue'); });
    lenis?.on('scroll', () => {
      if (!ativa || ultimo.x < 0) return;
      const sob = document.elementFromPoint(ultimo.x, ultimo.y);
      const sobre = !!sob && alvo.contains(sob);
      palco.classList.toggle('segue', sobre);
      if (!sobre) { dentro = false; return; }
      mira(ultimo.x, ultimo.y, !dentro);
      dentro = true;
    });
    // con el teclado: la página va hasta la escena fija y la etiqueta aparece en el medio de la pantalla
    botao.addEventListener('focus', () => {
      if (!botao.matches(':focus-visible')) return;
      const meio = secao.offsetTop + (secao.offsetHeight - innerHeight) * 0.6;
      if (lenis) lenis.scrollTo(meio, { immediate: true, force: true });
      else scrollTo(0, meio);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        encaixa();
        const r = palco.getBoundingClientRect();
        const cs = getComputedStyle(palco);
        mira(r.left + parseFloat(cs.getPropertyValue('--tela-cx')), r.top + parseFloat(cs.getPropertyValue('--tela-cy')), true);
      }));
    });
  }
  alvo.addEventListener('click', abre);
  botao.addEventListener('click', (e) => { e.stopPropagation(); abre(); });
}
