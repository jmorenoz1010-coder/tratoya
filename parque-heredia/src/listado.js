// Convierte el Excel del colegio en filas para la base de datos. No toca la pantalla ni la red: se prueba con `npm test`.
export const GRADOS = ['Prejardín', 'Jardín', 'Transición', 'Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo', 'Once'];

export const CAMPOS = [
  // [campo, nombre en pantalla, títulos de columna que se reconocen solos]
  ['documento', 'Número de documento', /^(N|NO|NRO|NUM|NUMERO)?(DE)?(DOCUMENTO|DOC|IDENTIFICACION|IDENTIDAD|ID|NUIP|TI|RC)(DE)?(IDENTIDAD|IDENTIFICACION)?(DEL?)?(ESTUDIANTE|ALUMNO|ASPIRANTE|MENOR)?$/],
  ['nombre1', 'Nombres', /^(PRIMER)?NOMBRES?1?(DEL?)?(ESTUDIANTE|ALUMNO|ASPIRANTE)?$/],
  ['nombre2', 'Segundo nombre (si va aparte)', /^(SEGUNDONOMBRE|NOMBRE2)/],
  ['apellido1', 'Primer apellido o apellidos', /^(PRIMERAPELLIDO|APELLIDO1?$|APELLIDOS(DEL?)?(ESTUDIANTE|ALUMNO|ASPIRANTE)?$)/],
  ['apellido2', 'Segundo apellido (si va aparte)', /^(SEGUNDOAPELLIDO|APELLIDO2)/],
  ['completo', 'Apellidos y nombres en una sola columna', /^(APELLIDOSY?NOMBRES?|NOMBRES?Y?APELLIDOS?|NOMBRECOMPLETO|ESTUDIANTE|ALUMNO|ASPIRANTE)/],
  ['nacimiento', 'Fecha de nacimiento (opcional)', /NACIMIENTO|^FECHANAC/],
  ['grado', 'Grado', /^(GRADO|CURSO|NIVEL)/],
  ['estado', 'Resultado', /^(ESTADO|RESULTADO|ADMITIDO|ADMISION|DECISION|ASIGNACION)/],
];
const AJENO = /ACUDIENTE|PADRE|MADRE|RESPONSABLE|^TIPO|EXPEDICION|LUGAR/;

const plano = (v) => String(v ?? '').normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
const titulo = (v) => plano(v).replace(/[^A-Z0-9]/g, '');
const texto = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
const enlace = new Set(['de', 'del', 'la', 'las', 'los', 'y']);
/** "SARA LUCÍA DE LA HOZ" -> "Sara Lucía de la Hoz" */
export const bonito = (v) => texto(v).toLocaleLowerCase('es').split(' ').map((p, i) => (i && enlace.has(p) ? p : p.replace(/(^|[-'’])\p{L}/gu, (l) => l.toLocaleUpperCase('es')))).join(' ');

export function nivel(v) {
  const t = plano(v);
  if (/PRE.?JARDIN/.test(t)) return 0;
  const i = [/JARDIN/, /TRANSICION|\bCERO\b/, /PRIMER/, /SEGUND/, /TERCER/, /CUART/, /QUINT/, /SEXT/, /SEPTIM/, /OCTAV/, /NOVEN/, /DECIM/, /UNDECIM|\bONCE/].findIndex((r) => r.test(t));
  if (/UNDECIM/.test(t)) return 13;
  if (i >= 0) return i + 1;
  const m = t.match(/^\D*?(-?\d+)/);
  if (!m) return null;
  let n = +m[1];
  if (n >= 100) n = Math.floor(n / 100); // 601 es sexto
  return n >= -2 && n <= 11 ? n + 2 : null;
}

export function estado(v) {
  const t = plano(v).trim();
  if (/^(NO?\b|INADMIT|RECHAZ|NEGAD|SIN CUPO)|NO (FUE )?(ADMITID|ACEPTAD|ASIGNAD|SELECC)/.test(t)) return 'no_admitido';
  if (/ESPERA|PENDIENTE|REVISION/.test(t)) return 'revision';
  if (/^(SI|S|X|A)$|ADMITID|ACEPTAD|APROBAD|ASIGNAD|SELECCIONAD|CON CUPO|MATRICULAD/.test(t)) return 'admitido';
  return null;
}

/** año-mes-día, o null. Las fechas escritas como texto se leen día/mes/año */
export function fecha(v) {
  if (typeof v === 'number' && v > 30000 && v < 60000) v = new Date(Math.round((v - 25569) * 864e5));
  if (v instanceof Date) return Number.isNaN(+v) ? null : v.toISOString().slice(0, 10);
  const t = texto(v);
  let a, m, d, x;
  if ((x = t.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/))) [, a, m, d] = x;
  else if ((x = t.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/))) [, d, m, a] = x;
  else return null;
  const f = new Date(Date.UTC(+a, m - 1, +d));
  return f.getUTCMonth() === m - 1 && f.getUTCDate() === +d && +a > 1990 && +a < 2030 ? f.toISOString().slice(0, 10) : null;
}

/** encuentra la fila de títulos entre las primeras 20 y reconoce las columnas */
export function reconoce(tabla) {
  let mejor = { fila: 0, columnas: {}, puntos: 0 };
  tabla.slice(0, 20).forEach((f, fila) => {
    const columnas = {};
    f.forEach((celda, i) => {
      const t = titulo(celda);
      if (!t || AJENO.test(t)) return;
      const c = CAMPOS.find(([k, , r]) => columnas[k] === undefined && r.test(t));
      if (c) columnas[c[0]] = i;
    });
    const puntos = Object.keys(columnas).length;
    if (puntos > mejor.puntos) mejor = { fila, columnas, puntos };
  });
  const c = mejor.columnas;
  if (c.apellido1 !== undefined) delete c.completo;
  else if (c.completo === undefined && c.nombre1 !== undefined) { c.completo = c.nombre1; delete c.nombre1; }
  return mejor;
}

/** columnas: { campo: índice }. todos: 'admitido' si el listado solo trae admitidos y no tiene columna de resultado */
export function prepara(tabla, { fila, columnas: c, todos }) {
  const filas = [], errores = [], avisos = [], vistas = new Set(), dueno = new Map();
  let sinFecha = 0, repetidas = 0;
  tabla.slice(fila + 1).forEach((f, i) => {
    const v = (k) => (c[k] === undefined ? '' : f[c[k]]);
    if (!f.some((x) => texto(x))) return;
    const n = fila + i + 2, falla = (m) => errores.push([n, m]);
    const documento = plano(v('documento')).replace(/[^A-Z0-9]/g, '');
    const apellidos = c.completo !== undefined ? texto(texto(v('completo')).replace(/,/g, ' ')) : texto(`${v('apellido1') ?? ''} ${v('apellido2') ?? ''}`);
    const nombre = c.completo !== undefined ? bonito(texto(v('completo')).replace(/,/g, ' ')) : bonito(`${v('nombre1') ?? ''} ${v('nombre2') ?? ''} ${apellidos}`);
    const g = nivel(v('grado')), e = c.estado === undefined ? todos : estado(v('estado'));
    if (documento.length < 5 || documento.length > 20) return falla(documento ? `Documento "${texto(v('documento'))}" no parece válido` : 'Falta el documento');
    if (plano(apellidos).replace(/[^A-Z]/g, '').length < 2) return falla('Falta el apellido');
    if (nombre.length > 160) return falla('Nombre demasiado largo');
    if (g === null) return falla(`Grado "${texto(v('grado'))}" no reconocido`);
    if (!e) return falla(`Resultado "${texto(v('estado'))}" no reconocido`);
    const nacimiento = fecha(v('nacimiento'));
    if (!nacimiento) sinFecha++;
    const llave = [documento, g, e].join('|');
    if (vistas.has(llave) && dueno.get(documento) === titulo(apellidos)) { repetidas++; return; }
    if (dueno.has(documento) && dueno.get(documento) !== titulo(apellidos)) avisos.push(`Fila ${n}: el documento ${documento} ya aparece con otros apellidos.`);
    vistas.add(llave); if (!dueno.has(documento)) dueno.set(documento, titulo(apellidos));
    filas.push({ documento, nombre, apellidos, nacimiento, nivel: g, estado: e });
  });
  if (repetidas) avisos.push(`${repetidas} filas repetidas: cuentan una sola vez.`);
  if (sinFecha && filas.length) avisos.push(`${sinFecha} sin fecha de nacimiento: verán "Tarjeta de identidad, si tiene 7 años o más".`);
  return { filas, errores, avisos };
}

export function csv(t) {
  const primera = t.split(/\r?\n/, 1)[0];
  const sep = [';', '\t', ','].sort((a, b) => primera.split(b).length - primera.split(a).length)[0];
  const tabla = [[]];
  let celda = '', dentro = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (dentro) { if (ch !== '"') celda += ch; else if (t[i + 1] === '"') { celda += '"'; i++; } else dentro = false; }
    else if (ch === '"') dentro = true;
    else if (ch === sep) { tabla.at(-1).push(celda); celda = ''; }
    else if (ch === '\n') { tabla.at(-1).push(celda.replace(/\r$/, '')); celda = ''; tabla.push([]); }
    else celda += ch;
  }
  tabla.at(-1).push(celda);
  return tabla;
}
