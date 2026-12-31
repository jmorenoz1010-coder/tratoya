// La consulta: el formulario (máscara de fecha, errores), la llamada a /api/consulta y la hoja de resultado.
import { papeles } from './papeles.js';
import { CITA, HORA, LUGAR, COLEGIO, DEMO } from './config.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const AVISOS = {
  no_encontrado: 'No encontramos un estudiante con ese documento y esa fecha de nacimiento. Revisa los dos datos e inténtalo de nuevo.',
  espera: 'Hiciste muchas consultas seguidas. Espera un minuto e inténtalo de nuevo.',
  datos: 'Revisa el número de documento y la fecha de nacimiento.',
  red: 'No pudimos hacer la consulta. Revisa tu conexión e inténtalo de nuevo.',
};

/** "14/03/2022" a "2022-03-14"; null si la fecha no existe o no puede ser de un estudiante */
function aIso(v) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
  if (!m) return null;
  const iso = `${m[3]}-${m[2]}-${m[1]}`, d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso) return null;
  return +m[3] >= 1990 && d <= new Date() ? iso : null;
}

export function consulta() {
  const sec = document.querySelector('[data-consulta]');
  const vista = sec.querySelector('[data-vista]'), hoja = sec.querySelector('[data-resultado]'), form = sec.querySelector('[data-ficha]');
  const enviar = form.querySelector('[data-enviar]'), aviso = form.querySelector('[data-aviso]');
  const { documento, nacimiento } = form.elements;
  let ocupado = false;

  const pone = (el, msg) => {
    const c = el.closest('[data-campo]');
    c.classList.toggle('is-erro', !!msg);
    c.querySelector('small').textContent = msg;
    el.setAttribute('aria-invalid', String(!!msg));
  };
  const revisa = new Map([
    [documento, () => (documento.value.replace(/[^0-9a-z]/gi, '').length >= 5 ? '' : 'Escribe el número de documento completo.')],
    [nacimiento, () => (aIso(nacimiento.value) ? '' : 'Escribe la fecha así: 14/03/2020.')],
  ]);
  for (const [el, f] of revisa) {
    el.addEventListener('blur', () => { if (el.value) pone(el, f()); });
    el.addEventListener('input', () => { aviso.hidden = true; if (!f()) pone(el, ''); });
  }
  nacimiento.addEventListener('input', (e) => {
    // también entiende una fecha pegada como 2020-03-14
    const pegada = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nacimiento.value);
    const borra = e.inputType?.startsWith('delete');
    const d = pegada ? pegada[3] + pegada[2] + pegada[1] : nacimiento.value.replace(/\D/g, '').slice(0, 8);
    let v = d.slice(0, 2);
    if (d.length > 2 || (d.length === 2 && !borra)) v += `/${d.slice(2, 4)}`;
    if (d.length > 4 || (d.length === 4 && !borra)) v += `/${d.slice(4)}`;
    nacimiento.value = v;
    if (!revisa.get(nacimiento)()) pone(nacimiento, '');
  });

  const ejemplos = sec.querySelector('[data-ejemplos]');
  if (!DEMO) ejemplos.remove();
  else ejemplos.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    documento.value = b.dataset.doc; nacimiento.value = b.dataset.nac;
    form.requestSubmit();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (ocupado) return;
    let primero = null;
    for (const [el, f] of revisa) { const m = f(); pone(el, m); if (m) primero ||= el; }
    if (primero) { primero.focus(); return; }
    ocupado = true; aviso.hidden = true; enviar.disabled = true; enviar.textContent = 'Consultando…';
    const nac = aIso(nacimiento.value);
    try {
      const r = await fetch('/api/consulta', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000),
        body: JSON.stringify({ documento: documento.value, nacimiento: nac }),
      });
      const j = await r.json();
      if (r.ok) muestra(j, nac);
      else avisa(AVISOS[j.error] ?? AVISOS.red);
    } catch { avisa(AVISOS.red); }
    ocupado = false; enviar.disabled = false; enviar.textContent = 'Consultar';
  });
  function avisa(m) { aviso.textContent = m; aviso.hidden = false; }

  function cambia(aResultado) {
    vista.hidden = aResultado; hoja.hidden = !aResultado;
    scrollTo(0, 0);
  }

  function muestra(j, nac) {
    hoja.innerHTML = (j.estado === 'admitido' ? admitido(j, nac) : j.estado === 'no_admitido' ? noAdmitido(j) : revision(j))
      + '<button class="enlace" type="button" data-otra>Consultar otro estudiante</button>';
    cambia(true);
    hoja.focus({ preventScroll: true });
    hoja.querySelector('[data-otra]').addEventListener('click', () => {
      form.reset();
      for (const el of revisa.keys()) pone(el, '');
      hoja.innerHTML = '';
      cambia(false);
      documento.focus({ preventScroll: true });
    });
    if (j.estado === 'admitido') lista(j);
  }

  function lista(j) {
    const cajas = [...hoja.querySelectorAll('.lista input')], cuenta = hoja.querySelector('[data-cuenta]');
    // recuerda lo marcado en este dispositivo, sin guardar el nombre ni el documento
    const clave = `ph-lista-${j.nivel}`;
    let marcas = [];
    try { marcas = JSON.parse(localStorage.getItem(clave)) || []; } catch { /* sin almacenamiento: la lista funciona igual */ }
    cajas.forEach((c, i) => { c.checked = marcas.includes(i); });
    const pinta = () => {
      const n = cajas.filter((c) => c.checked).length;
      cuenta.textContent = n === cajas.length ? 'Todo listo' : `${n} de ${cajas.length}`;
    };
    pinta();
    hoja.querySelector('.lista').addEventListener('change', () => {
      pinta();
      try { localStorage.setItem(clave, JSON.stringify(cajas.flatMap((c, i) => (c.checked ? [i] : [])))); } catch { /* igual */ }
    });
    hoja.querySelector('[data-imprime]').addEventListener('click', () => print());
    hoja.querySelector('[data-calendario]').addEventListener('click', calendario);
  }

  return {
    /** al llegar del video: con teclado físico, listo para escribir; en el celular, sin abrir el teclado de golpe */
    entra() {
      if (vista.hidden) hoja.focus({ preventScroll: true });
      else if (matchMedia('(hover: none)').matches) sec.querySelector('[data-titulo]').focus({ preventScroll: true });
      else documento.focus({ preventScroll: true });
    },
  };
}

// --- las tres hojas de resultado ---
function admitido(j, nac) {
  const l = papeles(j.nivel, nac);
  const fecha = `${CITA.semana} ${CITA.dia} de ${CITA.mes}`;
  const wa = `Documentos para la matrícula en ${COLEGIO}, ${fecha} de ${CITA.ano}:\n\n${l.map(([a, b]) => `▢ ${a}${b ? ` (${b.toLowerCase()})` : ''}`).join('\n')}`;
  return `
  <h2>¡Bienvenidos a Parque Heredia!</h2>
  <p class="intro"><b>${esc(j.nombre)}</b> fue admitido(a) en <mark>${esc(j.grado)}</mark></p>
  <p class="texto">Es el primer colegio público trilingüe de Cartagena: aquí se aprende en español, inglés y francés.</p>
  <div class="cita">
    <p>Preséntense con los documentos el</p>
    <strong>${fecha}</strong>
    <p>${HORA ? esc(HORA) : 'Hora por confirmar'}${LUGAR ? ` · ${esc(LUGAR)}` : ''}</p>
  </div>
  <div class="lista__topo"><h3>Qué llevar</h3><p data-cuenta aria-live="polite"></p></div>
  <ul class="lista">${l.map(([a, b]) => `<li><label><input type="checkbox"><span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span></label></li>`).join('')}</ul>
  <a class="boton" href="https://wa.me/?text=${encodeURIComponent(wa)}" target="_blank" rel="noopener">Enviar lista por WhatsApp</a>
  <div class="acciones"><button class="enlace" type="button" data-calendario>Guardar la fecha</button><button class="enlace" type="button" data-imprime>Imprimir</button></div>`;
}

const noAdmitido = (j) => `
  <h2 class="sereno">Lamentamos informarles que ${esc(j.nombre)} no fue admitido(a) en ${esc(j.grado)} para 2027.</h2>
  <p class="texto">Le auguramos muchos éxitos en su carrera escolar.</p>
  <p class="texto">Si todavía necesita un cupo en un colegio oficial, la Secretaría de Educación puede orientarlos en <a href="https://www.cartagena.gov.co/" rel="noopener">cartagena.gov.co</a>.</p>`;

const revision = (j) => `
  <h2 class="sereno">La solicitud de ${esc(j.nombre)} está en revisión.</h2>
  <p class="texto">Aparece en más de un curso. Acérquense al colegio con el documento del estudiante para confirmar en cuál queda.</p>`;

function calendario() {
  const d = CITA.iso.replaceAll('-', '');
  const fin = `${d.slice(0, 6)}${String(+CITA.dia + 1).padStart(2, '0')}`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Parque Heredia//Admisiones//ES', 'BEGIN:VEVENT', `UID:matricula-${d}@parque-heredia`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${fin}`,
    `SUMMARY:Llevar documentos a ${COLEGIO}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Preparar la carpeta de documentos', 'TRIGGER:-P1D', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'matricula-parque-heredia.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
