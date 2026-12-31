// La consulta: el formulario (dos datos y el botón de deslizar), la llamada a la base de datos y la hoja de resultado.
import { boton } from './boton.jsx';
import { papeles } from './papeles.js';
import { llama } from './base.js';
import { GRADOS } from './listado.js';
import { tablero as montaTablero } from './tablero.js';
import { cita, RANGO, HORA, LUGAR, COLEGIO } from './config.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// [lo que dice el globo del botón, la explicación debajo]
const AVISOS = {
  incompleto: ['Falta un dato', ''],
  no_encontrado: ['No aparece en la lista', 'No encontramos estos datos entre los admitidos. Revise que el documento y el apellido sean los del estudiante, no los del acudiente.'],
  espera: ['Espere un momento', 'Hubo muchos intentos con datos que no coinciden. Espere 15 minutos e inténtelo de nuevo.'],
  datos: ['Revise los datos', 'Revise el número de documento y el primer apellido.'],
  sin_listado: ['Aún no hay resultados', 'El colegio todavía no ha publicado el listado de admitidos. Vuelva a intentarlo más tarde.'],
  servidor: ['Inténtelo de nuevo', 'La consulta no está disponible en este momento. Inténtelo en unos minutos.'],
  red: ['Sin conexión', 'No pudimos hacer la consulta. Revise su conexión e inténtelo de nuevo.'],
};

// las tres lenguas del colegio, en el tablero
const TABLERO = { admitido: ['¡Bienvenido!', 'Welcome!', 'Bienvenue !'], inicio: ['¡Hola!', 'Hello!', 'Bonjour !'] };

export function consulta() {
  const sec = document.querySelector('[data-consulta]');
  const vista = sec.querySelector('[data-vista]'), hoja = sec.querySelector('[data-resultado]'), form = sec.querySelector('[data-ficha]');
  const aviso = form.querySelector('[data-aviso]'), tablero = sec.querySelector('[data-tablero]');
  const { documento, apellido } = form.elements;
  const nota = sec.querySelector('[data-cita]');
  let turno = 0; // cambia al limpiar: una respuesta que llegue tarde ya no se muestra

  const pone = (el, msg) => {
    const c = el.closest('[data-campo]');
    c.classList.toggle('is-erro', !!msg);
    c.querySelector('em').textContent = msg;
    el.setAttribute('aria-invalid', String(!!msg));
  };
  const revisa = new Map([
    [documento, () => (documento.value.replace(/[^0-9a-z]/gi, '').length >= 5 ? '' : documento.value ? 'Escríbalo completo' : 'Falta este dato')],
    [apellido, () => (/\p{L}{2}/u.test(apellido.value) ? '' : 'Falta este dato')],
  ]);
  for (const [el, f] of revisa) {
    el.addEventListener('input', () => { aviso.hidden = true; if (!f()) pone(el, ''); });
  }

  const falla = (tipo) => {
    const [globo, texto] = AVISOS[tipo] ?? AVISOS.red;
    deslizador.error(globo);
    aviso.textContent = texto; aviso.hidden = !texto;
    throw new Error(tipo); // el botón tiembla, muestra el globo y regresa
  };

  async function pide() {
    aviso.hidden = true;
    let primero = null;
    for (const [el, f] of revisa) { const m = f(); pone(el, m); if (m) primero ||= el; }
    if (primero) { primero.focus({ preventScroll: true }); falla('incompleto'); }
    const este = ++turno;
    const j = await llama('consulta_admision', { documento: documento.value, apellido: apellido.value });
    if (este !== turno) return;
    if (j.error) falla(j.error);
    j.grado = GRADOS[j.nivel];
    setTimeout(() => { if (este === turno) muestra(j); }, 1200); // deja ver el botón lleno y el globo
  }

  const deslizador = boton(form.querySelector('[data-enviar]'), {
    label: 'Deslice para ver', confirmedLabel: '¡Listo!', loadingLabel: 'Consultando…', hint: 'Arrastre hasta el final o presione Enter para ver el resultado.', onConfirm: pide, toques: 1,
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); document.activeElement?.blur(); deslizador.confirma(); });

  const escribe = montaTablero(tablero);
  if (location.hash === '#consulta') escribe(TABLERO.inicio);

  /** el vidrio del cuadro: antes de consultar, la hora; después, el día exacto de ese estudiante */
  function anota(j) {
    const c = j?.estado === 'admitido' && cita(j.nivel);
    nota.innerHTML = c
      ? `<b>${c.dia}</b><span><strong>${c.semana} ${c.dia} de ${c.mes}</strong>${esc(j.grado)}. ${HORA}</span>`
      : '<b>9:00</b><span><strong>Desde las 9:00\u00a0a.\u00a0m.</strong>El día exacto sale en el resultado</span>';
  }

  /** no queda nada de la consulta: ni en la hoja, ni en los campos, ni en el dispositivo */
  function limpia() {
    turno++;
    form.reset();
    for (const el of revisa.keys()) pone(el, '');
    aviso.hidden = true;
    hoja.innerHTML = '';
    delete sec.dataset.estado;
    anota();
    deslizador.regresa();
    vista.hidden = false; hoja.hidden = true;
    document.querySelector('.papelillos')?.remove();
  }
  limpia();
  // el navegador puede revivir la página tal como quedó, o rellenar los campos al recargar
  addEventListener('pageshow', (e) => { if (e.persisted) { limpia(); escribe(TABLERO.inicio); } else form.reset(); });
  // versiones anteriores guardaban las casillas marcadas
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('ph-lista-')) localStorage.removeItem(k); } catch { /* sin almacenamiento */ }

  function muestra(j) {
    sec.dataset.estado = j.estado;
    anota(j);
    escribe(TABLERO[j.estado] ?? TABLERO.inicio);
    hoja.innerHTML = (j.estado === 'admitido' ? admitido(j) : j.estado === 'no_admitido' ? noAdmitido(j) : revision(j))
      + '<button class="enlace" type="button" data-otra>Consultar otro estudiante</button>';
    vista.hidden = true; hoja.hidden = false;
    scrollTo(0, 0);
    hoja.focus({ preventScroll: true });
    hoja.querySelector('[data-otra]').addEventListener('click', otra);
    if (j.estado === 'admitido') { lista(j); papelillos(); }
  }

  /** del resultado al formulario, vacío */
  function otra() {
    limpia();
    escribe(TABLERO.inicio);
    scrollTo(0, 0);
    documento.focus({ preventScroll: true });
  }

  function lista(j) {
    const cajas = [...hoja.querySelectorAll('.lista input')], cuenta = hoja.querySelector('[data-cuenta]'), barra = hoja.querySelector('[data-barra]');
    const pinta = () => {
      const n = cajas.filter((c) => c.checked).length;
      cuenta.textContent = n === cajas.length ? 'Todo listo' : `${n} de ${cajas.length}`;
      barra.style.scale = `${n / cajas.length} 1`;
    };
    pinta();
    hoja.querySelector('.lista').addEventListener('change', pinta);
    hoja.querySelector('[data-imprime]').addEventListener('click', () => print());
    hoja.querySelector('[data-calendario]')?.addEventListener('click', () => calendario(cita(j.nivel)));
  }

  return {
    limpia, otra,
    enResultado: () => !hoja.hidden,
    /** al llegar del video: con teclado físico, listo para escribir; en el celular, sin abrir el teclado de golpe */
    entra() {
      if (!sec.dataset.estado) escribe(TABLERO.inicio);
      if (vista.hidden) hoja.focus({ preventScroll: true });
      else if (matchMedia('(hover: none)').matches) sec.querySelector('[data-titulo]').focus({ preventScroll: true });
      else documento.focus({ preventScroll: true });
    },
  };
}

// --- las tres hojas de resultado ---
function admitido(j) {
  const l = papeles(j.nivel, j.siete);
  const c = cita(j.nivel), fecha = c && `${c.semana} ${c.dia} de ${c.mes}`;
  const wa = `Documentos para la matrícula en ${COLEGIO}.\n${c ? `Atención para ${j.grado}: ${fecha} de ${c.ano}. ${HORA}, por orden de llegada. Solo se atiende ese día.` : `${RANGO}. ${HORA}, por orden de llegada (día por confirmar)`}${LUGAR ? `\nLugar: ${LUGAR}` : ''}\n\nDocumentos requeridos:\n${l.map(([a, b]) => `▢ ${a}${b ? ` (${b.toLowerCase()})` : ''}`).join('\n')}`;
  return `
  <p class="sello"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.4 12.6 9.9 17 18.6 7.6"/></svg><span data-g data-en="Admitted" data-fr="Admis(e)">Admitido(a)</span></p>
  <h2><span data-g data-en="Welcome to" data-fr="Bienvenue à">¡Bienvenido a la</span> <span class="adhesivo">IE Parque Heredia</span>!</h2>
  <p class="intro"><b>${esc(j.nombre)}</b> fue admitido(a)${j.grado ? ` en <b>${esc(j.grado)}</b>` : ''}.${j.varios ? ' Aparece en más de un curso: el colegio confirma cuál el día de la cita.' : ''}</p>
  <p class="texto" data-g data-en="Cartagena’s first trilingual public school: students learn in Spanish, English and French." data-fr="La première école publique trilingue de Carthagène : espagnol, anglais et français.">Es el primer colegio público trilingüe de Cartagena: aquí se aprende en español, inglés y francés.</p>
  <div class="cita">
    ${c ? `<p class="cita__hoja" aria-hidden="true"><span>${c.mes}</span><b>${c.dia}</b></p>
    <div><p>Atención para ${esc(j.grado)}</p><strong>${fecha}</strong><p>${HORA}, por orden de llegada${LUGAR ? ` · ${esc(LUGAR)}` : ''}</p></div>`
    : `<p class="cita__hoja" aria-hidden="true"><span>enero</span><b>?</b></p>
    <div><p>Atención por grados</p><strong>${RANGO}</strong><p>El día${j.grado ? ` de ${esc(j.grado)}` : ''} está por confirmar${LUGAR ? ` · ${esc(LUGAR)}` : ''}</p></div>`}
  </div>
  ${c ? `<p class="solo"><b>Solo ese día.</b> A ${esc(j.grado)} se le atiende únicamente el ${fecha}.</p>` : ''}
  <div class="carpeta">
  <div class="lista__topo"><h3 data-g data-en="What to bring" data-fr="À apporter">Documentos requeridos</h3><p data-cuenta aria-live="polite"></p></div>
  <div class="barra" aria-hidden="true"><i data-barra></i></div>
  <ul class="lista">${l.map(([a, b]) => `<li><label><input type="checkbox"><span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span></label></li>`).join('')}</ul>
  </div>
  <a class="boton" href="https://wa.me/?text=${encodeURIComponent(wa)}" target="_blank" rel="noopener">Enviar esta lista a WhatsApp</a>
  <div class="acciones">${c ? '<button class="enlace" type="button" data-calendario>Guardar la fecha</button>' : ''}<button class="enlace" type="button" data-imprime>Imprimir</button></div>`;
}

const noAdmitido = (j) => `
  <h2 class="sereno">Lamentamos informarles que ${esc(j.nombre)} no fue admitido(a)${j.grado ? ` en ${esc(j.grado)}` : ''} para 2027.</h2>
  <p class="texto">Le auguramos muchos éxitos en su carrera escolar.</p>
  <p class="texto">Si todavía necesita un cupo en un colegio oficial, la Secretaría de Educación puede orientarlos en <a href="https://www.cartagena.gov.co/" rel="noopener">cartagena.gov.co</a>.</p>`;

const revision = (j) => `
  <h2 class="sereno">La solicitud de ${esc(j.nombre)} está en revisión.</h2>
  <p class="texto">Acérquense al colegio con el documento del estudiante para confirmar su cupo y su curso.</p>`;

function calendario(c) {
  const d = c.iso.replaceAll('-', '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Parque Heredia//Admisiones//ES', 'BEGIN:VEVENT', `UID:matricula-${d}@parque-heredia`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${d}T140000Z`, `DTEND:${d}T150000Z`, // 9:00 a. m. en Colombia
    `SUMMARY:Llevar documentos a ${COLEGIO}`, 'DESCRIPTION:Desde las 9:00 a. m.\\, por orden de llegada. Solo se atiende este día.', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Preparar la carpeta de documentos', 'TRIGGER:-P1D', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'matricula-parque-heredia.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** papelillos con los colores de la fachada, una sola vez */
function papelillos() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const caja = document.createElement('div');
  caja.className = 'papelillos'; caja.setAttribute('aria-hidden', 'true');
  document.body.append(caja);
  const azar = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 48; i++) {
    const p = document.createElement('i');
    p.style.cssText = `left:${azar(0, 100)}%;background:${['#d8202b', '#ffd60a', '#0b8a43'][i % 3]}`;
    caja.append(p);
    p.animate([{ transform: `translateY(-30px) rotate(${azar(0, 360)}deg)` }, { transform: `translate(${azar(-120, 120)}px, ${innerHeight + 40}px) rotate(${azar(400, 1000)}deg) rotateX(540deg)` }],
      { duration: azar(2000, 3600), delay: azar(0, 600), easing: 'cubic-bezier(.3, .2, .7, 1)', fill: 'both' });
  }
  setTimeout(() => caja.remove(), 4300);
}
