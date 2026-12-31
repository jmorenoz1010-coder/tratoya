// Página privada del colegio: lee el Excel en el propio teléfono o computador, muestra cómo quedó y lo publica con la clave.
import { llama } from './base.js';
import { CAMPOS, GRADOS, reconoce, prepara, csv } from './listado.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ERRORES = { clave: 'Esa clave no es correcta.', espera: 'Demasiados intentos. Espera 15 minutos.', red: 'Sin conexión. Revisa tu internet e inténtalo de nuevo.', servidor: 'No se pudo guardar. No cambió nada: sigue el listado anterior.', filas: 'El listado debe tener entre 1 y 20.000 filas.' };
const ESTADOS = { admitido: 'Admitido', no_admitido: 'No admitido', revision: 'En revisión' };
const entrada = $('[data-entrada]'), aviso = $('[data-aviso]'), publicar = $('[data-publicar]');
let clave = '', tabla = [], lectura = null, listas = [];

const avisa = (t) => { aviso.textContent = t; aviso.hidden = !t; };
function hay(r) {
  const cuando = r.cargado && new Date(r.cargado).toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' });
  $('[data-hay]').hidden = false;
  $('[data-hay]').textContent = r.total ? `Publicado ahora: ${r.estudiantes} estudiantes, ${r.admitidos} solicitudes admitidas. Se cargó el ${cuando}.` : 'Todavía no hay ningún listado publicado.';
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
    try { return [csv(new TextDecoder('utf-8', { fatal: true }).decode(b))]; } catch { return [csv(new TextDecoder('windows-1252').decode(b))]; }
  }
  const { default: lee } = await import('read-excel-file/browser');
  return (await lee(archivo)).map((h) => h.data);
}

$('[data-archivo]').addEventListener('change', async (e) => {
  const archivo = e.target.files[0];
  if (!archivo) return;
  avisa(''); $('[data-revisar]').hidden = true; $('[data-listo]').hidden = true;
  $('[data-nombre]').textContent = archivo.name;
  try {
    // si el libro trae varias hojas, usa la que mejor se reconoce
    const hojas = (await abre(archivo)).map((t) => [t, reconoce(t)]).sort((a, b) => b[1].puntos - a[1].puntos || b[0].length - a[0].length);
    [tabla, lectura] = hojas[0];
  } catch {
    return avisa(/\.xls$/i.test(archivo.name) ? 'Ese es un Excel antiguo (.xls). Ábrelo y guárdalo como .xlsx.' : 'No se pudo leer el archivo. Debe ser .xlsx o .csv, sin contraseña.');
  } finally { e.target.value = ''; }
  if (lectura.puntos < 2) return avisa('No encontré los títulos de las columnas. La primera fila debe decir, por ejemplo: Documento, Nombres, Primer apellido, Segundo apellido, Grado, Resultado.');
  columnas();
  revisa();
  $('[data-revisar]').hidden = false;
});

function columnas() {
  const titulos = tabla[lectura.fila];
  $('[data-columnas]').innerHTML = CAMPOS.map(([k, nombre]) => `<label><span>${nombre}</span><select data-k="${k}"><option value="">No está</option>
    ${k === 'estado' ? '<option value="todos">Todos son admitidos</option>' : ''}
    ${titulos.map((t, i) => (t === null || t === '' ? '' : `<option value="${i}"${lectura.columnas[k] === i ? ' selected' : ''}>${esc(t)}</option>`)).join('')}</select></label>`).join('');
}
$('[data-columnas]').addEventListener('change', () => {
  lectura = { fila: lectura.fila, columnas: {} };
  for (const s of document.querySelectorAll('[data-k]')) {
    if (s.value === 'todos') lectura.todos = 'admitido';
    else if (s.value !== '') lectura.columnas[s.dataset.k] = +s.value;
  }
  revisa();
});

function revisa() {
  const c = lectura.columnas, faltan = [];
  if (c.documento === undefined) faltan.push('el documento');
  if (c.completo === undefined && c.apellido1 === undefined) faltan.push('los apellidos');
  if (c.completo === undefined && c.nombre1 === undefined) faltan.push('los nombres');
  if (c.grado === undefined) faltan.push('el grado');
  if (c.estado === undefined && !lectura.todos) faltan.push('el resultado');
  publicar.disabled = true;
  if (faltan.length) {
    listas = [];
    publicar.textContent = 'Publicar';
    $('[data-resumen]').innerHTML = `<p class="problemas">Falta indicar en qué columna está${faltan.length > 1 ? 'n' : ''}: ${faltan.join(', ')}.</p>`;
    return;
  }
  const { filas, errores, avisos } = prepara(tabla, lectura);
  listas = filas;
  const cuenta = (e) => filas.filter((f) => f.estado === e).length;
  if (c.completo !== undefined) avisos.unshift('Los nombres vienen en una sola columna: los apellidos deben ir primero, porque con el primero entra la familia.');
  $('[data-resumen]').innerHTML = `
    <p class="cuentas">${Object.entries(ESTADOS).map(([k, n]) => `<span><b>${cuenta(k)}</b> ${n.toLowerCase()}</span>`).join('')}</p>
    <ul class="muestra">${filas.slice(0, 5).map((f) => `<li>${esc(f.nombre)}<small>${esc(f.documento)} · apellido: ${esc(f.apellidos.split(' ')[0])} · ${GRADOS[f.nivel]} · ${ESTADOS[f.estado]}${f.nacimiento ? ` · nació el ${f.nacimiento.split('-').reverse().join('/')}` : ''}</small></li>`).join('')}</ul>
    ${errores.length ? `<div class="problemas"><b>${errores.length} filas no se pueden publicar:</b><ul>${errores.slice(0, 12).map(([n, m]) => `<li>Fila ${n}: ${esc(m)}</li>`).join('')}${errores.length > 12 ? `<li>y ${errores.length - 12} más</li>` : ''}</ul></div>` : ''}
    ${avisos.length ? `<div class="problemas leve"><ul>${avisos.slice(0, 12).map((a) => `<li>${esc(a)}</li>`).join('')}</ul></div>` : ''}`;
  publicar.disabled = !filas.length;
  publicar.textContent = `Publicar ${filas.length} solicitudes${errores.length ? ` (sin las ${errores.length} con error)` : ''}`;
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
  l.innerHTML = `<h2>Listado publicado</h2><p>${r.estudiantes} estudiantes: ${r.admitidos} solicitudes admitidas y ${r.no_admitidos} no admitidas. <a href="/#consulta">Probar la consulta</a></p>`;
  l.hidden = false; l.focus();
});
