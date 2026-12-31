// Página privada del colegio: lee el Excel en el propio teléfono o computador, muestra cómo quedó y lo publica con la clave.
import { llama } from './base.js';
import { CAMPOS, GRADOS, lee, llaveTitulo, csv } from './listado.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ERRORES = { clave: 'Esa clave no es correcta.', espera: 'Demasiados intentos. Espera 15 minutos.', red: 'Sin conexión. Revisa tu internet e inténtalo de nuevo.', servidor: 'No se pudo guardar. No cambió nada: sigue el listado anterior.', filas: 'El listado debe tener entre 1 y 20.000 filas.' };
const entrada = $('[data-entrada]'), aviso = $('[data-aviso]'), publicar = $('[data-publicar]');
let clave = '', hojas = [], ajustes = {}, listas = [];

const avisa = (t) => { aviso.textContent = t; aviso.hidden = !t; };
function hay(r) {
  const cuando = r.cargado && new Date(r.cargado).toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' });
  $('[data-hay]').hidden = false;
  $('[data-hay]').textContent = r.total ? `Publicado ahora: ${r.estudiantes} estudiantes, ${r.admitidos === r.total ? 'todos admitidos' : `${r.admitidos} admitidos`}. Se cargó el ${cuando}.` : 'Todavía no hay ningún listado publicado.';
}

entrada.addEventListener('submit', async (e) => {
  e.preventDefault();
  const b = entrada.querySelector('button');
  b.disabled = true; avisa('');
  clave = entrada.clave.value.trim();
  const r = await llama('carga_listado', { clave });
  b.disabled = false;
  if (r.error) return avisa(ERRORES[r.error] ?? ERRORES.red);
  entrada.hidden = true; $('[data-subir]').hidden = false;
  hay(r);
});

async function abre(archivo) {
  if (/\.csv$/i.test(archivo.name) || archivo.type === 'text/csv') {
    const b = await archivo.arrayBuffer();
    try { return [['Listado', csv(new TextDecoder('utf-8', { fatal: true }).decode(b))]]; } catch { return [['Listado', csv(new TextDecoder('windows-1252').decode(b))]]; }
  }
  const { default: abreExcel } = await import('read-excel-file/browser');
  return (await abreExcel(archivo)).map((h) => [h.sheet, h.data]);
}

$('[data-archivo]').addEventListener('change', async (e) => {
  const archivo = e.target.files[0];
  if (!archivo) return;
  avisa(''); $('[data-revisar]').hidden = true; $('[data-listo]').hidden = true;
  $('[data-nombre]').textContent = archivo.name;
  try {
    hojas = await abre(archivo);
    ajustes = {};
  } catch {
    return avisa(/\.xls$/i.test(archivo.name) ? 'Ese es un Excel antiguo (.xls). Ábrelo y guárdalo como .xlsx.' : 'No se pudo leer el archivo. Debe ser .xlsx o .csv, sin contraseña.');
  } finally { e.target.value = ''; }
  revisa();
  $('[data-revisar]').hidden = false;
});

$('[data-columnas]').addEventListener('change', (e) => { ajustes[e.target.dataset.k] = e.target.value; revisa(); });

function revisa() {
  const { filas, errores, avisos, choques, repetidas, resumen, columnas, elegidas } = lee(hojas, ajustes);
  listas = filas;
  // títulos para corregir a mano: los reconocidos y, si no se reconoció ninguno, los de las primeras filas
  const opciones = new Map(columnas);
  if (!opciones.size) for (const [, t] of hojas) for (const f of t.slice(0, 10)) for (const x of f) if (typeof x === 'string' && x.length < 50 && llaveTitulo(x)) opciones.set(llaveTitulo(x), x);
  $('[data-columnas]').innerHTML = CAMPOS.map(([k, nombre]) => `<label><span>${nombre}</span><select data-k="${k}"><option value="">No está</option>
    ${[...opciones].map(([v, t]) => `<option value="${esc(v)}"${(ajustes[k] ?? elegidas[k]) === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`).join('');
  if (!filas.length) $('[data-detalle]').open = true;

  const estudiantes = new Set(filas.map((f) => f.documento)).size;
  const grados = [...GRADOS.entries(), [null, 'Sin grado reconocido']].map(([n, g]) => [g, filas.filter((f) => f.nivel === n).length]).filter(([, n]) => n);
  const vacias = resumen.filter((r) => !r.leidas && r.tenia > 3);
  $('[data-resumen]').innerHTML = `
    <p class="total"><b>${estudiantes.toLocaleString('es-CO')}</b> estudiantes admitidos</p>
    ${vacias.length ? `<p class="problemas"><b>Ojo:</b> de ${vacias.length === 1 ? 'esta hoja' : 'estas hojas'} no se leyó a nadie: ${vacias.map((r) => esc(r.hoja)).join(', ')}. ¿Tiene columnas de documento y nombre?</p>` : ''}
    ${errores.length ? `<details class="problemas"><summary><b>${errores.length} ${errores.length === 1 ? 'fila no se puede' : 'filas no se pueden'} publicar.</b> Ver cuáles</summary><ul>${errores.slice(0, 300).map(([h, n, m]) => `<li>${esc(h)}, fila ${n}: ${esc(m)}</li>`).join('')}</ul></details>` : ''}
    ${choques.length ? `<div class="problemas"><b>${choques.length === 1 ? 'Un documento está' : `${choques.length} veces hay un documento`} con dos nombres distintos. Revísalo antes de publicar:</b>${choques.slice(0, 50).map(({ doc, a, b }) => `<p class="choque"><strong>${esc(doc)}</strong><br>${esc(a.nombre)} <small>${esc(a.donde)}</small><br>${esc(b.nombre)} <small>${esc(b.donde)}</small></p>`).join('')}<p>Si son dos estudiantes, uno tiene mal el número y su familia no lo encontrará. Si es el mismo escrito distinto, no hay problema.</p></div>` : ''}
    <div class="tabla"><h3>Por hoja del Excel</h3><ul>${resumen.map((r) => `<li><span>${esc(r.hoja)}</span><b>${r.listas}${r.leidas > r.listas ? ` de ${r.leidas}` : ''}</b></li>`).join('')}</ul></div>
    ${grados.length ? `<div class="tabla"><h3>Por grado</h3><ul>${grados.map(([g, n]) => `<li><span>${g}</span><b>${n}</b></li>`).join('')}</ul></div>` : ''}
    ${avisos.length ? `<div class="problemas leve"><ul>${avisos.slice(0, 30).map((a) => `<li>${esc(a)}</li>`).join('')}</ul></div>` : ''}
    ${repetidas.length ? `<details class="problemas leve"><summary>${repetidas.length} ${repetidas.length === 1 ? 'fila repetida: cuenta' : 'filas repetidas: cuentan'} una sola vez. Ver cuáles</summary><ul>${repetidas.slice(0, 200).map((t) => `<li>${esc(t)}</li>`).join('')}</ul></details>` : ''}
    ${filas.length ? `<h3>Así quedaron los primeros</h3><ul class="muestra">${filas.slice(0, 4).map((f) => `<li>${esc(f.nombre)}<small>${esc(f.documento)}${f.nivel === null ? '' : ` · ${GRADOS[f.nivel]}`}${f.nacimiento ? ` · nació el ${f.nacimiento.split('-').reverse().join('/')}` : ''}</small></li>`).join('')}</ul>` : ''}`;
  publicar.disabled = !filas.length;
  publicar.textContent = filas.length ? `Publicar ${estudiantes.toLocaleString('es-CO')} estudiantes` : 'No hay nada para publicar';
}

publicar.addEventListener('click', async () => {
  publicar.disabled = true; avisa('');
  const antes = publicar.textContent;
  publicar.textContent = 'Publicando…';
  const r = await llama('carga_listado', { clave, filas: listas }, 60000);
  publicar.disabled = false; publicar.textContent = antes;
  if (r.error) { avisa(r.error === 'red' ? 'Se perdió la conexión. Recarga la página para ver si el listado quedó publicado.' : ERRORES[r.error] ?? ERRORES.servidor); aviso.scrollIntoView({ block: 'center' }); return; }
  hay(r);
  $('[data-revisar]').hidden = true;
  const l = $('[data-listo]');
  l.innerHTML = `<h2>Listado publicado</h2><p>${r.estudiantes} estudiantes ya pueden consultar su resultado. <a href="/#consulta">Probar la consulta</a></p>`;
  l.hidden = false; l.focus();
});
