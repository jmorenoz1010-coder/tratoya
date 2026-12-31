// Lo que cambia de un año a otro. Lo que todavía no confirma el colegio queda en null y se muestra como "por confirmar".
export const HORA = 'Desde las 9:00\u00a0a.\u00a0m.';
export const LUGAR = null; // p. ej. 'Carrera 00 # 00-00, Parque Heredia'
export const COLEGIO = 'Institución Educativa Parque Heredia';

// Qué grados se atienden cada día (0 prejardín, 1 jardín, 2 transición, 3 primero ... 13 once).
// Mientras DIAS_CONFIRMADOS sea false, las familias ven el rango de fechas y "por confirmar".
export const DIAS_CONFIRMADOS = true;
export const DIAS = [
  ['2027-01-12', [0, 1, 2, 3]],
  ['2027-01-13', [4, 5]],
  ['2027-01-14', [6, 7]],
  ['2027-01-15', [8, 9, 10]],
  ['2027-01-18', [11, 12, 13]],
];
export const RANGO = 'Del 12 al 18 de enero';

/** la cita de un grado: { iso, semana, dia, mes, ano }, o null si no se sabe */
export function cita(nivel, confirmados = DIAS_CONFIRMADOS) {
  const iso = confirmados && nivel != null && DIAS.find(([, n]) => n.includes(nivel))?.[0];
  if (!iso) return null;
  const f = new Date(`${iso}T12:00:00Z`), di = (o) => f.toLocaleDateString('es-CO', { timeZone: 'UTC', ...o });
  return { iso, semana: di({ weekday: 'long' }), dia: String(f.getUTCDate()), mes: di({ month: 'long' }), ano: iso.slice(0, 4) };
}
