// Convierte el Excel del colegio en filas para la base de datos. No toca la pantalla ni la red: se prueba con `npm test`.
export const GRADOS = ['Prejardín', 'Jardín', 'Transición', 'Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo', 'Once'];

export const CAMPOS = [
  // [campo, nombre en pantalla, títulos de columna que se reconocen solos]
  ['documento', 'Número de documento', /^(N|NO|NRO|NUM|NUMERO)?(DE)?(DOCUMENTO|DOC|IDENTIFICACION|IDENTIDAD|ID|NUIP|TI|RC)(DE)?(IDENTIDAD|IDENTIFICACION)?(DEL?)?(ESTUDIANTE|ALUMNO|ASPIRANTE|MENOR)?$/],
  ['nombre1', 'Nombres', /^(PRIMER)?NOMBRES?1?(DEL?)?(ESTUDIANTE|ALUMNO|ASPIRANTE)?$/],
  ['nombre2', 'Segundo nombre (si va aparte)', /^(SEGUNDONOMBRE|NOMBRE2)/],
  ['apellido1', 'Primer apellido o apellidos', /^(PRIMERAPELLIDO|APELLIDO1?$|APELLIDOS(DEL?)?(ESTUDIANTE|ALUMNO|ASPIRANTE)?$)/],
  ['apellido2', 'Segundo apellido (si va aparte)', /^(SEGUNDOAPELLIDO|APELLIDO2)/],
  ['completo', 'Nombre completo en una sola columna', /^(APELLIDOSY?NOMBRES?|NOMBRES?Y?APELLIDOS?|NOMBRECOMPLETO|ESTUDIANTE|ALUMNO|ASPIRANTE)/],
  ['nacimiento', 'Fecha de nacimiento (opcional)', /NACIMIENTO|^FECHANAC/],
  ['grado', 'Grado (opcional)', /^(GRADO|CURSO|NIVEL)/],
  ['estado', 'Resultado (opcional)', /^(ESTADO|RESULTADO|ADMITIDO|ADMISION|DECISION|ASIGNACION)/],
];
const AJENO = /ACUDIENTE|PADRE|MADRE|RESPONSABLE|^TIPO|EXPEDICION|LUGAR/;

const plano = (v) => String(v ?? '').normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
const titulo = (v) => plano(v).replace(/[^A-Z0-9]/g, '');
const texto = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
const enlace = new Set(['de', 'del', 'la', 'las', 'los', 'y']);
/** "SARA LUCÍA DE LA HOZ" -> "Sara Lucía de la Hoz" */
export const bonito = (v) => texto(v).toLocaleLowerCase('es').split(' ').map((p, i) => (i && enlace.has(p) ? p : p.replace(/(^|[-'’])\p{L}/gu, (l) => l.toLocaleUpperCase('es')))).join(' ');

export function nivel(v) {
  // Excel convierte el curso "6-1" en la fecha 6 de enero
  if (v instanceof Date) return v.getUTCDate() <= 11 ? v.getUTCDate() + 2 : null;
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

/** "TI 1.043.567.890" y 1043567890 son el mismo documento */
export const documento = (v) => plano(v).replace(/[.,]0$/, '').replace(/[^A-Z0-9]/g, '').replace(/^(TI|RC|CC|NUIP|PPT|PEP|CE|NES|DOC|NO|N)(?=\d{5})/, '');

/** ¿esta fila es de títulos? devuelve { campo: índice } */
export function titulos(f) {
  const c = {};
  f.forEach((celda, i) => {
    const t = titulo(celda);
    if (!t || AJENO.test(t)) return;
    const k = CAMPOS.find(([k, , r]) => c[k] === undefined && r.test(t));
    if (k) c[k[0]] = i;
  });
  if (c.apellido1 !== undefined) delete c.completo;
  else if (c.completo === undefined && c.nombre1 !== undefined) { c.completo = c.nombre1; delete c.nombre1; }
  return c;
}
const sirve = (c) => c.documento !== undefined && (c.completo !== undefined || c.apellido1 !== undefined);
/** quien sí tiene títulos pero no los que conocemos: los elige la persona, por el nombre de la columna */
const elige = (f, a) => {
  const c = titulos(f);
  for (const [k, t] of Object.entries(a)) {
    const i = t ? f.findIndex((x) => titulo(x) === t) : -1;
    if (i >= 0) c[k] = i; else if (!t) delete c[k];
  }
  return c;
};
export const llaveTitulo = titulo;

/**
 * Lee TODAS las hojas: [[nombre, tabla], ...]. Quien está en el listado está admitido, salvo que una columna diga claramente que no.
 * Una fila solo se queda por fuera si le falta el documento o el nombre; lo demás se publica y se avisa.
 * ajustes: { campo: título de columna } cuando la persona corrige una columna a mano.
 */
export function lee(hojas, ajustes = {}) {
  const filas = [], errores = [], avisos = [], resumen = [], columnas = new Map(), vistas = new Set(), dueno = new Map();
  const choques = [], repetidas = [];
  let sinFecha = 0, sinGrado = 0, previa = null, primera = null;
  for (const [hoja, tabla] of hojas) {
    const r = { hoja, leidas: 0, listas: 0 };
    let c = null, grado = nivel(hoja.replace(/^\D*hoja\s*\d+$|^sheet\s*\d+$/i, '').replace(/\b20\d\d\b/g, '')), heredado = null;
    tabla.forEach((f, i) => {
      const llenas = f.filter((x) => texto(x));
      if (!llenas.length) return;
      const t = elige(f, ajustes);
      if (sirve(t)) { // los títulos pueden repetirse en cada grupo
        c = t; previa = { c, ancho: f.length }; heredado = null; primera ??= { f, c };
        for (const x of f) if (titulo(x)) columnas.set(titulo(x), texto(x));
        return;
      }
      // "GRADO: PREJARDÍN" en una fila sola encabeza a los que siguen
      if (llenas.length <= 2 && !llenas.some((x) => /\d{5}/.test(documento(x)))) {
        const g = nivel(llenas.map(texto).join(' ').replace(/\b20\d\d\b/g, '')); if (g !== null) { grado = g; heredado = null; }
        return;
      }
      // hoja sin títulos con la misma forma que la anterior
      if (!c && previa && /^\D{0,5}\d{5,}/.test(documento(f[previa.c.documento]))) c = previa.c;
      if (!c) return;
      const v = (k) => (c[k] === undefined ? '' : f[c[k]] ?? '');
      const doc = documento(v('documento'));
      const junto = c.completo !== undefined && texto(texto(v('completo')).replace(/,/g, ' '));
      const apellidos = junto || texto(`${v('apellido1')} ${v('apellido2')}`);
      const nombre = bonito(junto || `${v('nombre1')} ${v('nombre2')} ${apellidos}`);
      const letras = apellidos.replace(/[^\p{L}]/gu, '').length;
      if (!doc && !letras) return; // totales, firmas, notas
      r.leidas++;
      const falla = (m) => errores.push([hoja, i + 1, m]);
      if (doc.length < 5 || doc.length > 20) return falla(`${nombre || 'Sin nombre'}: ${doc ? `el documento "${texto(v('documento'))}" no parece válido` : 'falta el documento'}`);
      if (letras < 2) return falla(`Documento ${doc}: falta el nombre`);
      // celdas combinadas: el grado solo viene en la primera fila del grupo
      const g0 = texto(v('grado')) ? nivel(v('grado')) : null;
      if (texto(v('grado'))) heredado = g0;
      const g = g0 ?? (texto(v('grado')) ? null : heredado) ?? grado;
      const e = estado(v('estado')) === 'no_admitido' ? 'no_admitido' : 'admitido';
      const nacimiento = fecha(v('nacimiento'));
      const llave = [doc, g, e].join('|'), quien = titulo(apellidos);
      r.listas++;
      const antes = dueno.get(doc), aqui = `${hoja}, fila ${i + 1}`;
      if (vistas.has(llave) && antes.quien === quien) { repetidas.push(`${nombre} (${doc}): ${antes.donde} y ${aqui}`); return; }
      if (antes && antes.quien !== quien) choques.push({ doc, a: antes, b: { nombre, donde: aqui } });
      vistas.add(llave); if (!antes) dueno.set(doc, { quien, nombre, donde: aqui });
      if (!nacimiento) sinFecha++;
      if (g === null) sinGrado++;
      filas.push({ documento: doc, nombre: nombre.slice(0, 160), apellidos: apellidos.slice(0, 160), nacimiento, nivel: g, estado: e });
    });
    r.sinTitulos = !c; r.tenia = tabla.filter((f) => f.filter((x) => texto(x)).length > 2).length;
    resumen.push(r);
  }
  const no = filas.filter((f) => f.estado === 'no_admitido').length;
  if (no) avisos.unshift(`${no} filas dicen claramente que NO fueron admitidos en la columna de resultado.`);
  if (sinGrado) avisos.push(`${sinGrado} sin un grado reconocido: verán que fueron admitidos, sin decir el curso.`);
  if (sinFecha) avisos.push(`${sinFecha} sin fecha de nacimiento: verán "Tarjeta de identidad, si tiene 7 años o más".`);
  return { filas, errores, avisos, choques, repetidas, resumen, columnas, elegidas: primera ? Object.fromEntries(Object.entries(primera.c).map(([k, i]) => [k, titulo(primera.f[i])])) : {} };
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
