// El cambio de bloque en 3D, con la física de la cascada de gruponexen.com (components/ui/cascade.tsx) llevada a pantalla completa:
// el bloque de adelante se dobla y cae hacia quien mira, y el siguiente se levanta desde el fondo. Va atado al scroll.
// En pantallas muy bajitas, o si la persona pidió menos movimiento, los bloques van uno debajo del otro y se baja normal.
const G = { fondoGiro: -30, fondoSube: 0.3, fondoLejos: 0.6, fondoEncoge: 0.1, frenteGiro: 120, frenteCae: 0.86, frenteCerca: 0.3 };
const lim = (x, a, b) => Math.min(b, Math.max(a, x));

export function bloques() {
  const raiz = document.documentElement, pista = document.querySelector('[data-pista]');
  const caras = [...pista.querySelectorAll('[data-bloque]')], N = caras.length - 1; // la última, la entrada del colegio, no se alcanza bajando: la trae cruza()
  const plano = matchMedia('(max-height: 519px), (prefers-reduced-motion: reduce)');
  let avance = 0, antes = 0, cuadro = 0, activo = -1, forzado = null;

  const visible = () => !raiz.classList.contains('en-consulta');
  const paso = () => (pista.offsetHeight - pista.firstElementChild.offsetHeight) / (N - 1);
  const meta = () => forzado ?? (plano.matches ? caras.slice(0, N).reduce((m, c, i) => (c.getBoundingClientRect().top <= innerHeight / 2 ? i : m), 0) : lim(scrollY / paso(), 0, N - 1));

  function pon(cara, p) {
    const H = pista.firstElementChild.offsetHeight, quieto = Math.abs(p) < 0.002, fuera = Math.abs(p) >= 0.995;
    cara.style.visibility = fuera ? 'hidden' : '';
    cara.classList.toggle('en-vuelo', !quieto && !fuera);
    if (quieto || fuera) { cara.style.transform = ''; cara.style.opacity = ''; cara.style.zIndex = quieto ? 2 : 0; return; }
    if (p > 0) {
      const a = (1 - Math.exp(-p * 1.6)) / (1 - Math.exp(-1.6));
      cara.style.transform = `translateY(${(-H * G.fondoSube * a).toFixed(1)}px) translateZ(${(-H * G.fondoLejos * a).toFixed(1)}px) rotateX(${(G.fondoGiro * a).toFixed(2)}deg) scale(${(1 - G.fondoEncoge * a).toFixed(3)})`;
      cara.style.opacity = '';
      cara.style.zIndex = 1;
      cara.style.setProperty('--sombra', (a * 0.6).toFixed(3));
    } else {
      const q = -p, cerca = Math.sin(q * Math.PI * 0.5);
      cara.style.transform = `translateY(${(H * G.frenteCae * q).toFixed(1)}px) translateZ(${(H * G.frenteCerca * cerca).toFixed(1)}px) rotateX(${(G.frenteGiro * q).toFixed(2)}deg)`;
      cara.style.opacity = (1 - lim((q - 0.45) / 0.3, 0, 1)).toFixed(3);
      cara.style.zIndex = 3;
      cara.style.setProperty('--sombra', (q * 0.35).toFixed(3));
    }
  }

  function marca(i) {
    if (i === activo) return;
    activo = i;
    pista.dataset.activo = i;
    caras.forEach((c, n) => { c.classList.toggle('es-activo', n === i); c.inert = !plano.matches && n !== i; });
  }

  function pinta() {
    if (plano.matches) for (const c of caras) { c.removeAttribute('style'); c.classList.remove('en-vuelo'); }
    else caras.forEach((c, i) => pon(c, i - avance));
    pista.classList.toggle('en-cambio', !plano.matches && Math.abs(avance - Math.round(avance)) > 0.03);
    marca(Math.round(avance));
  }

  function sigue(ahora) {
    const dt = Math.min(0.25, (ahora - antes) / 1000), m = meta();
    antes = ahora;
    avance += (m - avance) * (plano.matches ? 1 : 1 - Math.exp(-dt * 8));
    if (Math.abs(m - avance) < 0.001) avance = m;
    pinta();
    cuadro = visible() && avance !== m ? requestAnimationFrame(sigue) : 0;
  }
  const despierta = () => { if (!cuadro && visible()) { antes = performance.now(); cuadro = requestAnimationFrame(sigue); } };

  const lugar = (i) => (plano.matches ? caras[i].getBoundingClientRect().top + scrollY : i * paso());
  function ir(i) { scrollTo({ top: lugar(lim(i, 0, N - 1)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  /** el paso 3D hasta la entrada del colegio, al completar el botón */
  function cruza() { forzado = N; despierta(); }
  /** sin animación, para volver de la consulta */
  function salta(i) {
    forzado = null;
    scrollTo({ top: lugar(i), behavior: 'instant' }); avance = i; pinta();
  }

  addEventListener('scroll', despierta, { passive: true });
  addEventListener('resize', () => { if (visible()) { avance = meta(); pinta(); } });
  plano.addEventListener('change', () => { activo = -1; if (visible()) { avance = meta(); pinta(); } });
  for (const b of pista.querySelectorAll('[data-ir]')) b.addEventListener('click', (e) => { e.preventDefault(); ir(+b.dataset.ir); });

  // rueda y teclado: un gesto, un bloque. Con el dedo manda el scroll del celular, que se acomoda solo en cada bloque
  const libre = () => visible() && !plano.matches && !raiz.classList.contains('viajando');
  let ultimo = 0, cambio = 0;
  addEventListener('wheel', (e) => {
    if (!visible() || plano.matches || e.ctrlKey) return;
    e.preventDefault();
    const ahora = performance.now(), seguido = ahora - ultimo < 140;
    ultimo = ahora;
    if (!libre() || Math.abs(e.deltaY) < 4 || (seguido && (ahora - cambio < 900 || Math.abs(e.deltaY) < 30))) return;
    const i = lim(Math.round(meta()) + Math.sign(e.deltaY), 0, N - 1);
    cambio = ahora;
    ir(i);
  }, { passive: false });
  addEventListener('keydown', (e) => {
    if (!libre() || e.altKey || e.ctrlKey || e.metaKey) return;
    const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] ?? (e.key === ' ' && !e.target.closest('a, button') ? (e.shiftKey ? -1 : 1) : 0);
    if (!d) return;
    e.preventDefault();
    ir(Math.round(meta()) + d);
  });

  history.scrollRestoration = 'manual';
  if (visible()) salta(0);
  return { ir, salta, cruza, activo: () => activo };
}
