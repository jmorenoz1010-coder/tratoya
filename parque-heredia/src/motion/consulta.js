// La consulta: el formulario (máscara de fecha, errores), la llamada a /api/consulta y la hoja de resultado.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { REDUZIDO, TOQUE } from './ease.js';
import { pipa } from './pipa.js';
import { papeles } from './papeles.js';
import { prepara, desenha } from './rabiscos.js';
import { CITA, HORA, LUGAR, COLEGIO, DEMO } from '../config.js';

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

export function consulta({ lenis }) {
  const sec = document.getElementById('consulta');
  pipa(sec);
  const vista = sec.querySelector('[data-vista="formulario"]'), hoja = sec.querySelector('[data-resultado]');
  const form = sec.querySelector('[data-ficha]');
  const enviar = form.querySelector('.ficha__enviar'), txt = form.querySelector('.ficha__enviar-txt'), aviso = form.querySelector('[data-aviso]');
  const { documento, nacimiento } = form.elements;
  let ocupado = false;

  // la cuadrícula del pie de página sigue la de la ayuda sin costura
  const ayuda = document.getElementById('ayuda'), rodape = document.querySelector('[data-rodape]');
  const acerta = () => rodape.style.setProperty('--grade-y', `${-(ayuda.offsetHeight % (parseFloat(getComputedStyle(ayuda).getPropertyValue('--passo')) || 32))}px`);
  new ResizeObserver(acerta).observe(ayuda);

  const campo = (el) => el.closest('[data-campo]');
  const pone = (el, msg) => {
    campo(el).classList.toggle('is-erro', !!msg);
    campo(el).classList.toggle('is-cheio', !msg && !!el.value);
    campo(el).querySelector('.campo__erro').textContent = msg;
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

  const ejemplos = form.querySelector('[data-ejemplos]');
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
    ocupado = true; aviso.hidden = true; enviar.disabled = true; txt.textContent = 'Consultando…';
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
    ocupado = false; enviar.disabled = false; txt.textContent = 'Consultar';
  });
  function avisa(m) { aviso.textContent = m; aviso.hidden = false; }

  function cambia(aResultado) {
    vista.hidden = aResultado; hoja.hidden = !aResultado;
    ScrollTrigger.refresh(); lenis?.resize();
    const top = sec.getBoundingClientRect().top + scrollY;
    if (lenis) lenis.scrollTo(top, { immediate: true, force: true }); else scrollTo(0, top);
  }

  function muestra(j, nac) {
    hoja.className = `secao__in resultado resultado--${j.estado}`;
    hoja.innerHTML = j.estado === 'admitido' ? admitido(j, nac) : j.estado === 'no_admitido' ? noAdmitido(j) : revision(j);
    cambia(true);
    hoja.focus({ preventScroll: true });
    hoja.querySelector('[data-otra]').addEventListener('click', () => {
      form.reset();
      for (const el of revisa.keys()) pone(el, '');
      hoja.innerHTML = '';
      cambia(false);
      gsap.set(form, { clearProps: 'all' });
      documento.focus({ preventScroll: true });
    });
    if (j.estado === 'admitido') lista(j);
    if (REDUZIDO) return;
    gsap.fromTo(hoja.querySelectorAll('[data-sube]'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.09, ease: 'k-out', clearProps: 'all' });
    if (j.estado === 'admitido') { desenha(prepara(hoja, { escondidos: true }), { dur: 0.7, at: 0.3 }); papelillos(sec); }
  }

  function lista(j) {
    const cajas = [...hoja.querySelectorAll('.lista input')], cuenta = hoja.querySelector('[data-cuenta]'), barra = hoja.querySelector('[data-barra]');
    // recuerda lo marcado en este dispositivo, sin guardar el nombre ni el documento
    const clave = `ph-lista-${j.nivel}`;
    let marcas = [];
    try { marcas = JSON.parse(localStorage.getItem(clave)) || []; } catch { /* sin almacenamiento: la lista funciona igual */ }
    cajas.forEach((c, i) => { c.checked = marcas.includes(i); });
    const pinta = () => {
      const n = cajas.filter((c) => c.checked).length;
      cuenta.textContent = n === cajas.length ? '¡Carpeta lista!' : `${n} de ${cajas.length} listos`;
      barra.style.scale = `${n / cajas.length} 1`;
    };
    pinta();
    hoja.querySelector('.lista').addEventListener('change', () => {
      pinta();
      try { localStorage.setItem(clave, JSON.stringify(cajas.flatMap((c, i) => (c.checked ? [i] : [])))); } catch { /* igual */ }
    });
    hoja.querySelector('[data-imprime]').addEventListener('click', () => print());
    hoja.querySelector('[data-calendario]').addEventListener('click', calendario);
  }

  if (!REDUZIDO) gsap.set(form, { opacity: 0, y: 40 });
  const entraFicha = () => { if (!REDUZIDO) gsap.to(form, { opacity: 1, y: 0, duration: 0.9, ease: 'k-out', overwrite: true, clearProps: 'all' }); };
  ScrollTrigger.create({ trigger: sec, start: 'top 45%', once: true, onEnter: entraFicha });
  form.addEventListener('focusin', entraFicha, { once: true });

  return {
    /** al terminar el viaje: el formulario a la vista y, con teclado físico, listo para escribir */
    entra() {
      if (vista.hidden) return;
      entraFicha();
      if (TOQUE) sec.focus({ preventScroll: true }); else documento.focus({ preventScroll: true });
    },
  };
}

// --- las tres hojas de resultado ---
const FLECHA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12 H 5 M 11 6 L 5 12 L 11 18"/></svg>';
const otra = '<button class="boton boton--linea" type="button" data-otra data-sube>' + FLECHA + 'Consultar otro estudiante</button>';

function admitido(j, nac) {
  const l = papeles(j.nivel, nac);
  const wa = `Documentos para la matrícula en ${COLEGIO}, ${CITA.semana} ${CITA.dia} de ${CITA.mes} de ${CITA.ano}:\n\n${l.map(([a, b]) => `▢ ${a}${b ? ` (${b.toLowerCase()})` : ''}`).join('\n')}`;
  return `
  <div class="resultado__msg">
    <h2 class="visita__titulo titulo" data-sube><span class="visita__l1">¡Bienvenidos!</span><span class="visita__l2">Tiene <span class="visita__marca">cupo</span></span></h2>
    <p class="resultado__nombre" data-sube><b>${esc(j.nombre)}</b> fue admitido(a) en <mark>${esc(j.grado)}</mark></p>
    <p class="visita__texto" data-sube>Desde este año hará parte de Parque Heredia, el primer colegio público trilingüe de Cartagena. Aquí se aprende en español, inglés y francés: bienvenidos, <span lang="en">welcome</span>, <span lang="fr">bienvenue</span>.</p>
    <div class="cita" data-sube>
      <p class="cita__hoja" aria-hidden="true"><span>${CITA.mes}</span><b>${CITA.dia}</b></p>
      <div><p class="cita__dia">Preséntense el ${CITA.semana} ${CITA.dia} de ${CITA.mes} de ${CITA.ano}</p>
      <p class="cita__info">${HORA ? `Hora: ${esc(HORA)}.` : 'Hora por confirmar.'} ${LUGAR ? esc(LUGAR) : COLEGIO}.</p>
      <button class="link-giz cita__cal" type="button" data-calendario>Guardar en mi calendario</button></div>
    </div>
    ${otra}
  </div>
  <div class="ficha lista-ficha" data-sube>
    <div class="lista__topo"><h3 class="ficha__titulo">Qué llevar</h3><p class="lista__cuenta" data-cuenta aria-live="polite"></p></div>
    <div class="lista__barra" aria-hidden="true"><i data-barra></i></div>
    <p class="lista__ayuda">Marca cada papel cuando lo tengas en la carpeta.</p>
    <ul class="lista">${l.map(([a, b]) => `<li><label><input type="checkbox"><svg viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="2" width="24" height="24" rx="7"/><path d="M7.5 14.5 L 12.3 19.5 L 21 9"/></svg><span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span></label></li>`).join('')}</ul>
    <div class="lista__acciones"><a class="boton" href="https://wa.me/?text=${encodeURIComponent(wa)}" target="_blank" rel="noopener">Enviar por WhatsApp</a><button class="boton boton--linea" type="button" data-imprime>Imprimir</button></div>
  </div>`;
}

const noAdmitido = (j) => `
  <div class="resultado__solo">
    <h2 class="resultado__sereno" data-sube>Lamentamos informarles que <b>${esc(j.nombre)}</b> no fue admitido(a) en ${esc(j.grado)} para 2027.</h2>
    <p class="visita__texto" data-sube>Gracias por pensar en Parque Heredia. Le auguramos muchos éxitos en su carrera escolar.</p>
    <p class="visita__texto" data-sube>Si todavía necesita un cupo en un colegio oficial, la Secretaría de Educación Distrital puede orientarlos. Encuentren sus canales de atención en <a class="link-giz enlace" href="https://www.cartagena.gov.co/" rel="noopener">cartagena.gov.co</a>.</p>
    ${otra}
  </div>`;

const revision = (j) => `
  <div class="resultado__solo">
    <h2 class="resultado__sereno" data-sube>La solicitud de <b>${esc(j.nombre)}</b> está en revisión.</h2>
    <p class="visita__texto" data-sube>Está inscrito(a) en más de un curso y el colegio debe confirmar en cuál queda. Acérquense a ${COLEGIO} con el documento del estudiante para aclararlo.</p>
    ${otra}
  </div>`;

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

/** papelillos con los colores de la fachada, una sola vez */
function papelillos(sec) {
  const caja = document.createElement('div');
  caja.className = 'papelillos'; caja.setAttribute('aria-hidden', 'true');
  const cores = ['var(--vermelho)', 'var(--amarelo)', 'var(--verde)'];
  for (let i = 0; i < 54; i++) { const p = document.createElement('i'); p.style.background = cores[i % 3]; caja.append(p); }
  sec.append(caja);
  const alto = innerHeight;
  [...caja.children].forEach((p, i) => {
    gsap.fromTo(p, { x: innerWidth * Math.random(), y: -30, rotation: Math.random() * 360 }, {
      y: alto + 40, x: `+=${(Math.random() - 0.5) * 260}`, rotation: `+=${400 + Math.random() * 500}`, rotationX: 540, duration: 2.2 + Math.random() * 1.8, delay: Math.random() * 0.7, ease: 'sine.in',
    });
  });
  gsap.delayedCall(4.9, () => caja.remove());
}
