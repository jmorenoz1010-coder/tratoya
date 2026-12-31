// La lista de documentos a la medida del estudiante: solo lo que le piden según su curso y su edad el día de la cita.
import { CITA } from '../config.js';

export function edadEnCita(iso) {
  const [a, m, d] = iso.split('-').map(Number), [ca, cm, cd] = CITA.iso.split('-').map(Number);
  return ca - a - (cm < m || (cm === m && cd < d) ? 1 : 0);
}

/** nivel: 0 prejardín, 1 jardín, 2 transición, 3 a 7 primaria, 8 en adelante bachillerato */
export function papeles(nivel, nacimiento) {
  const l = [['Registro civil', 'Copia legible']];
  if (edadEnCita(nacimiento) >= 7) l.push(['Tarjeta de identidad', 'Copia por ambos lados']);
  l.push(['Cédula del papá, la mamá o el acudiente', 'Copia']);
  l.push(['Certificado de EPS o ADRES', 'Si es por Sisbén, lleva también la hoja del Sisbén']);
  if (nivel <= 2) {
    l.push(['Carné de vacunas', 'Al día, copia'], ['Certificado de crecimiento y desarrollo', '']);
    l.push(['Boletín final', 'Solo si ya cursó un grado']);
  } else if (nivel <= 7) l.push(['Boletín final o certificado de aprobación', 'Del último grado que cursó']);
  else l.push(['Certificados de estudio', 'Desde 5.° en adelante, incluido el último grado aprobado']);
  l.push(['Recibo de servicio público', 'A veces lo piden para confirmar la dirección']);
  return l;
}
