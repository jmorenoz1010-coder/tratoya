// DATOS FICTICIOS, solo para mostrar la plataforma. Este repositorio es público: el listado real NUNCA va aquí.
// Para usar el listado real, cambia `buscar` en server/consulta.js por una consulta a la base de datos de la Secretaría.
export const ESTUDIANTES = [
  { doc: '1000000001', nacimiento: '2022-03-14', nombres: 'Valentina', apellido1: 'Marrugo', apellido2: 'Ejemplo', solicitudes: [{ grado: 'Jardín', estado: 'admitido' }] },
  { doc: '1000000002', nacimiento: '2015-08-02', nombres: 'Samuel David', apellido1: 'Marrugo', apellido2: 'Ejemplo', solicitudes: [{ grado: 'Sexto', estado: 'admitido' }] },
  { doc: '1000000003', nacimiento: '2018-11-20', nombres: 'Mateo', apellido1: 'Castro', apellido2: 'Ejemplo', solicitudes: [{ grado: 'Tercero', estado: 'no_admitido' }] },
  // hermanos gemelos: mismos apellidos; los separa su propio número de documento
  { doc: '1000000004', nacimiento: '2019-05-09', nombres: 'Isabella', apellido1: 'Julio', apellido2: 'Ejemplo', solicitudes: [{ grado: 'Segundo', estado: 'admitido' }] },
  { doc: '1000000005', nacimiento: '2019-05-09', nombres: 'Emiliano', apellido1: 'Julio', apellido2: 'Ejemplo', solicitudes: [{ grado: 'Segundo', estado: 'no_admitido' }] },
  // el mismo estudiante inscrito dos veces: vale la solicitud admitida
  { doc: '1000000006', nacimiento: '2013-01-30', nombres: 'Sara Lucía', apellido1: 'Puello', apellido2: 'Ejemplo', solicitudes: [{ grado: 'Séptimo', estado: 'no_admitido' }, { grado: 'Octavo', estado: 'admitido' }] },
  // admitido en dos cursos a la vez: lo resuelve una persona
  { doc: '1000000007', nacimiento: '2016-06-17', nombres: 'Juan José', apellido1: 'Torres', apellido2: 'Ejemplo', solicitudes: [{ grado: 'Cuarto', estado: 'admitido' }, { grado: 'Quinto', estado: 'admitido' }] },
];
