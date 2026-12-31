// Los textos cambian de idioma al pasar el mouse (o al tocarlos en el celular), descifrándose letra por letra
// como los títulos de gruponexen.com (components/fx/scramble.tsx). Al salir, vuelven al español.
// En el HTML: data-g marca el grupo que cambia junto; data-en y data-fr llevan la traducción de cada texto.
const ALTAS = 'ABCDEFGHIJKLMNOPRSTUVXYZ', BAJAS = 'abcdeghnopqrstuvxyz';
const LENGUAS = ['es', 'en', 'fr'];
const CUADRO = 30;      // ms de cada paso
const PASEO = 2600;     // ms en cada idioma mientras el mouse sigue encima
const REGRESO = 5000;   // ms antes de volver al español cuando se cambió con el dedo

const azar = (n) => Math.floor(Math.random() * n);
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const relojes = new WeakMap();

function descifra(el, texto) {
  clearInterval(relojes.get(el));
  if (quieto.matches) { el.textContent = texto; return; }
  const viejo = [...el.textContent], nuevo = [...texto], n = Math.max(viejo.length, nuevo.length);
  const avance = Math.min(1.3, 18 / n); // los párrafos no tardan más que los títulos
  const cola = Array.from({ length: n }, (_, i) => { const desde = Math.floor(i * avance) + azar(3); return [desde, desde + 5 + azar(6)]; });
  const fin = Math.max(...cola.map(([, b]) => b));
  let f = 0;
  const pinta = () => {
    el.textContent = cola.map(([a, b], i) => {
      const v = viejo[i] ?? '', x = nuevo[i] ?? '';
      if (f < a) return v;
      if (f >= b || !/\p{L}/u.test(x)) return x;
      const l = x === x.toUpperCase() ? ALTAS : BAJAS;
      return l[azar(l.length)];
    }).join('');
    if (++f > fin) { clearInterval(relojes.get(el)); el.textContent = texto; }
  };
  relojes.set(el, setInterval(pinta, CUADRO));
  pinta();
}

export function idiomas() {
  const estado = new WeakMap(); // grupo -> { i, reloj, dentro }
  const luces = document.querySelectorAll('[data-luz]'), lema = document.querySelector('[data-lema]'), guia = document.querySelector('[data-lenguas]');
  /** [el grupo que cambia, la zona que lo dispara]: la fila ES EN FR también mueve el título */
  const busca = (t) => { const g = t.closest?.('[data-g]'); return g ? [g, g] : t.closest?.('[data-lenguas]') ? [lema, guia] : []; };
  const usada = () => guia.classList.add('ya'); // ya entendió: la guía deja de llamar la atención

  function pon(g, i) {
    const e = estado.get(g);
    if (!g.isConnected) { clearTimeout(e.reloj); return; }
    e.i = i;
    // el botón no se encoge bajo el mouse
    if (g.matches('a, button')) g.style.minWidth = i ? `${Math.max(g.offsetWidth, parseFloat(g.style.minWidth) || 0)}px` : '';
    for (const el of g.matches('[data-en]') ? [g] : g.querySelectorAll('[data-en]')) {
      el.dataset.es ??= el.textContent;
      if (i) el.lang = LENGUAS[i]; else el.removeAttribute('lang');
      descifra(el, el.dataset[LENGUAS[i]]);
    }
    for (const l of luces) l.classList.toggle('es-esta', l.dataset.luz === LENGUAS[i]);
  }
  const de = (g) => { if (!estado.has(g)) estado.set(g, { i: 0, reloj: 0 }); return estado.get(g); };

  document.addEventListener('pointerover', (ev) => {
    if (ev.pointerType !== 'mouse') return;
    const [g, zona] = busca(ev.target);
    if (!g || zona.contains(ev.relatedTarget)) return;
    const e = de(g), sigue = () => { usada(); pon(g, (e.i + 1) % 3); e.reloj = setTimeout(sigue, PASEO); };
    clearTimeout(e.reloj);
    e.reloj = setTimeout(sigue, 90); // pasar de largo no cambia nada
  });
  document.addEventListener('pointerout', (ev) => {
    if (ev.pointerType !== 'mouse') return;
    const [g, zona] = busca(ev.target);
    if (!g || zona.contains(ev.relatedTarget)) return;
    const e = de(g);
    clearTimeout(e.reloj);
    if (e.i) pon(g, 0);
  });
  // con el dedo: cada toque pasa al idioma siguiente. Los botones y los campos siguen haciendo lo suyo
  let dedo = false;
  document.addEventListener('pointerdown', (ev) => { dedo = ev.pointerType !== 'mouse'; }, true);
  document.addEventListener('click', (ev) => {
    const [g] = dedo ? busca(ev.target) : [];
    if (!g || ev.target.closest('a, button, label, summary')) return;
    const e = de(g);
    clearTimeout(e.reloj);
    usada();
    const luz = ev.target.closest('[data-luz]');
    pon(g, luz ? LENGUAS.indexOf(luz.dataset.luz) : (e.i + 1) % 3);
    if (e.i) e.reloj = setTimeout(() => pon(g, 0), REGRESO);
  });

  // al abrir la página, el título pasa solo por los tres idiomas, una vez. Si la persona lo toca antes, manda ella
  if (!quieto.matches && !document.documentElement.classList.contains('en-consulta')) {
    const e = de(lema), solo = () => { pon(lema, (e.i + 1) % 3); if (e.i) e.reloj = setTimeout(solo, PASEO); };
    e.reloj = setTimeout(solo, 1500);
  }
}
