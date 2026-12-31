// La regla de la consulta: número de documento + fecha de nacimiento, y un solo resultado por estudiante.
import { ESTUDIANTES } from './datos-demo.js';

export const GRADOS = ['Prejardín', 'Jardín', 'Transición', 'Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo', 'Once'];

/** "1.043.567.890" y "1043567890" son el mismo documento; se aceptan letras (PPT, documentos extranjeros) */
export const limpiaDoc = (v) => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

/** acepta solo fechas que existen, en formato AAAA-MM-DD */
export function fechaValida(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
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
  const nacimiento = cuerpo?.nacimiento;
  if (doc.length < 5 || doc.length > 20 || !fechaValida(nacimiento)) return { status: 400, json: { error: 'datos' } };
  const est = await buscar(doc);
  // la misma respuesta si falla el documento o la fecha: no se confirma que un documento exista
  if (!est || est.nacimiento !== nacimiento) return { status: 404, json: { error: 'no_encontrado' } };
  const r = resuelve(est.solicitudes);
  return { status: 200, json: { ...r, nombre: `${est.nombres} ${est.apellidos}`, nombres: est.nombres, nivel: r.grado ? GRADOS.indexOf(r.grado) : null } };
}
