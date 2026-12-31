// La regla de la consulta: número de documento + primer apellido, y un solo resultado por estudiante.
import { ESTUDIANTES } from './datos-demo.js';
import { CITA } from '../src/config.js';

export const GRADOS = ['Prejardín', 'Jardín', 'Transición', 'Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo', 'Once'];

/** "1.043.567.890" y "1043567890" son el mismo documento; se aceptan letras (PPT, documentos extranjeros) */
export const limpiaDoc = (v) => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

/** "Peñalosa", "PENALOSA" y " peñalosa " son el mismo apellido; "De la Hoz" y "Delahoz", también */
export const limpiaApellido = (v) => String(v ?? '').normalize('NFD').toUpperCase().replace(/[^A-Z]/g, '');

/** quien escriba los dos apellidos también acierta */
const coincide = (est, escrito) => {
  const uno = limpiaApellido(est.apellido1);
  return escrito === uno || escrito === uno + limpiaApellido(est.apellido2);
};

/** ¿tendrá 7 años el día de la cita? null si el listado no trae la fecha de nacimiento */
export function cumple7(nacimiento) {
  if (!nacimiento) return null;
  const [a, m, d] = nacimiento.split('-').map(Number), [ca, cm, cd] = CITA.iso.split('-').map(Number);
  return ca - a - (cm < m || (cm === m && cd < d) ? 1 : 0) >= 7;
}

/** de dónde sale el estudiante: aquí se conecta la base de datos real */
async function buscar(doc) {
  return ESTUDIANTES.find((e) => e.doc === doc) ?? null;
}

/**
 * Un estudiante puede tener varias solicitudes (inscrito dos veces o en dos cursos):
 *  - admitido en un solo curso: ese es el resultado, aunque en otro no haya quedado;
 *  - admitido en más de un curso: "revision", lo aclara el colegio;
 *  - ninguna admitida: "no_admitido".
 */
export function resuelve(solicitudes) {
  const admitidos = [...new Set(solicitudes.filter((s) => s.estado === 'admitido').map((s) => s.grado))];
  if (admitidos.length === 1) return { estado: 'admitido', grado: admitidos[0] };
  if (admitidos.length > 1) return { estado: 'revision' };
  if (solicitudes.length && solicitudes.every((s) => s.estado === 'no_admitido')) return { estado: 'no_admitido', grado: solicitudes[0].grado };
  return { estado: 'revision' };
}

// Freno contra quien prueba números al azar: 12 consultas por minuto y por conexión. Vive en la memoria de cada instancia;
// con datos reales, se refuerza con una regla del firewall de Vercel.
const VENTANA = 60_000, MAXIMO = 12;
const visitas = new Map();
function frena(ip, ahora) {
  if (visitas.size > 5000) for (const [k, v] of visitas) if (ahora - v.desde > VENTANA) visitas.delete(k);
  const v = visitas.get(ip);
  if (!v || ahora - v.desde > VENTANA) { visitas.set(ip, { desde: ahora, n: 1 }); return false; }
  v.n += 1;
  return v.n > MAXIMO;
}

export async function consulta(cuerpo, { ip = 'local', ahora = Date.now() } = {}) {
  if (frena(ip, ahora)) return { status: 429, json: { error: 'espera' } };
  const doc = limpiaDoc(cuerpo?.documento);
  const apellido = limpiaApellido(cuerpo?.apellido);
  if (doc.length < 5 || doc.length > 20 || apellido.length < 2 || apellido.length > 60) return { status: 400, json: { error: 'datos' } };
  const est = await buscar(doc);
  // la misma respuesta si falla el documento o el apellido: no se confirma que un documento exista
  if (!est || !coincide(est, apellido)) return { status: 404, json: { error: 'no_encontrado' } };
  const r = resuelve(est.solicitudes);
  return { status: 200, json: { ...r, nombre: [est.nombres, est.apellido1, est.apellido2].filter(Boolean).join(' '), nombres: est.nombres, nivel: r.grado ? GRADOS.indexOf(r.grado) : null, siete: cumple7(est.nacimiento) } };
}
