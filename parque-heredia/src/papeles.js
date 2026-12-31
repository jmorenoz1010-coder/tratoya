// La lista de documentos a la medida del estudiante: solo lo que le piden según su curso y su edad el día de la cita.

/** nivel: null si no se sabe, 0 prejardín, 1 jardín, 2 transición, 3 a 7 primaria, 8 en adelante bachillerato. siete: si tendrá 7 años el día de la cita (null: no se sabe) */
export function papeles(nivel, siete) {
  const l = [['Registro civil', 'Copia legible']];
  if (siete !== false) l.push(['Tarjeta de identidad', siete ? 'Copia por ambos lados' : 'Si tiene 7 años o más']);
  l.push(['Cédula del papá, la mamá o el acudiente', 'Copia']);
  l.push(['Certificado de EPS o ADRES', 'Si es por Sisbén, lleva también la hoja del Sisbén']);
  if (nivel === null) l.push(['Boletín final o certificados de estudio', 'De los últimos grados que cursó'], ['Carné de vacunas', 'Si entra a preescolar']);
  else if (nivel <= 2) {
    l.push(['Carné de vacunas', 'Al día, copia'], ['Certificado de crecimiento y desarrollo', '']);
    l.push(['Boletín final', 'Solo si ya cursó un grado']);
  } else if (nivel <= 7) l.push(['Boletín final o certificado de aprobación', 'Del último grado que cursó']);
  else l.push(['Certificados de estudio', 'Desde 5.° en adelante, incluido el último grado aprobado']);
  l.push(['Recibo de servicio público', 'A veces lo piden para confirmar la dirección']);
  return l;
}
