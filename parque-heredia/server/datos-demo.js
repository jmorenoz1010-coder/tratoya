// DATOS FICTICIOS, solo para mostrar la plataforma. Este repositorio es público: el listado real NUNCA va aquí.
// Para usar el listado real, cambia `buscar` en server/consulta.js por una consulta a la base de datos de la Secretaría.
export const ESTUDIANTES = [
  { doc: '1000000001', nacimiento: '2022-03-14', nombres: 'Valentina', apellidos: 'Ejemplo Marrugo', solicitudes: [{ grado: 'Jardín', estado: 'admitido' }] },
  { doc: '1000000002', nacimiento: '2015-08-02', nombres: 'Samuel David', apellidos: 'Ejemplo Marrugo', solicitudes: [{ grado: 'Sexto', estado: 'admitido' }] },
  { doc: '1000000003', nacimiento: '2018-11-20', nombres: 'Mateo', apellidos: 'Ejemplo Castro', solicitudes: [{ grado: 'Tercero', estado: 'no_admitido' }] },
  // hermanos gemelos: mismo apellido y misma fecha; los separa su propio número de documento
  { doc: '1000000004', nacimiento: '2019-05-09', nombres: 'Isabella', apellidos: 'Ejemplo Julio', solicitudes: [{ grado: 'Segundo', estado: 'admitido' }] },
  { doc: '1000000005', nacimiento: '2019-05-09', nombres: 'Emiliano', apellidos: 'Ejemplo Julio', solicitudes: [{ grado: 'Segundo', estado: 'no_admitido' }] },
  // el mismo estudiante inscrito dos veces: vale la solicitud admitida
  { doc: '1000000006', nacimiento: '2013-01-30', nombres: 'Sara Lucía', apellidos: 'Ejemplo Puello', solicitudes: [{ grado: 'Séptimo', estado: 'no_admitido' }, { grado: 'Octavo', estado: 'admitido' }] },
  // admitido en dos cursos a la vez: lo resuelve una persona
  { doc: '1000000007', nacimiento: '2016-06-17', nombres: 'Juan José', apellidos: 'Ejemplo Torres', solicitudes: [{ grado: 'Cuarto', estado: 'admitido' }, { grado: 'Quinto', estado: 'admitido' }] },
];
