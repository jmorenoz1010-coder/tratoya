import test from 'node:test';
import assert from 'node:assert/strict';
import { nivel, estado, fecha, bonito, documento, lee, csv } from './listado.js';

test('grados escritos de muchas formas', () => {
  for (const [v, n] of [['PREJARDÍN', 0], ['Pre-jardin', 0], ['Jardín', 1], ['TRANSICIÓN 1', 2], [0, 2], [-1, 1], [1, 3], ['6°', 8], ['SEXTO 01', 8], ['601', 8], [1101, 13], ['Undécimo', 13], ['Once', 13], ['10°', 12], ['Grado 5', 7], ['Décimo', 12]]) assert.equal(nivel(v), n, String(v));
  for (const v of ['', null, 'Kinder', 14]) assert.equal(nivel(v), null, String(v));
});
test('resultados', () => {
  for (const v of ['ADMITIDO', 'Admitida', 'Sí', 'aceptado', 'Con cupo']) assert.equal(estado(v), 'admitido', v);
  for (const v of ['NO ADMITIDO', 'no', 'No fue admitido', 'Rechazado', 'Sin cupo', 'NO']) assert.equal(estado(v), 'no_admitido', v);
  assert.equal(estado('Lista de espera'), 'revision');
  for (const v of ['', 'Inscrito', null]) assert.equal(estado(v), null, String(v));
});
test('fechas', () => {
  assert.equal(fecha('5/3/2018'), '2018-03-05'); assert.equal(fecha('2018-03-05'), '2018-03-05');
  assert.equal(fecha(new Date(Date.UTC(2018, 2, 5))), '2018-03-05'); assert.equal(fecha(43164), '2018-03-05');
  assert.equal(fecha('31/02/2018'), null); assert.equal(fecha(''), null);
});
test('nombres', () => { assert.equal(bonito('SARA  LUCÍA DE LA HOZ NÚÑEZ'), 'Sara Lucía de la Hoz Núñez'); assert.equal(bonito("O'NEILL"), "O'Neill"); });

test('documentos', () => { for (const v of [1043567890, '1.043.567.890', 'TI 1043567890', '1043567890.0', 'T.I. 1.043.567.890']) assert.equal(documento(v), '1043567890', String(v)); assert.equal(documento('AB12345'), 'AB12345'); });

const T = ['No', 'Tipo documento', 'Número de documento', 'APELLIDO1', 'APELLIDO2', 'NOMBRE1', 'NOMBRE2', 'Fecha de nacimiento', 'Grado', 'Estado', 'Documento acudiente'];
test('títulos en la tercera fila, columnas del acudiente y filas incompletas', () => {
  const r = lee([['Hoja1', [['IE PARQUE HEREDIA'], [], T, [1, 'TI', 1043567890, 'PEÑA', 'DÍAZ', 'ANA', 'LUZ', '5/3/2018', 3, 'INSCRITO', 99], [2, 'TI', 1043567890, 'PEÑA', 'DÍAZ', 'ANA', 'LUZ', '5/3/2018', 3, '', 99],
    [3, 'RC', '1.043.111.222', 'Ruiz', null, 'Leo', null, null, 'Kinder', null, 98], [4, 'RC', '', 'X', 'Y', 'Z', '', '', 1, '', 1], ['Total', 4], []]]]);
  assert.deepEqual(r.filas, [
    { documento: '1043567890', nombre: 'Ana Luz Peña Díaz', apellidos: 'PEÑA DÍAZ', nacimiento: '2018-03-05', nivel: 5, estado: 'admitido' },
    { documento: '1043111222', nombre: 'Leo Ruiz', apellidos: 'Ruiz', nacimiento: null, nivel: null, estado: 'admitido' }]);
  assert.equal(r.errores.length, 1);
  assert.deepEqual([r.resumen[0].leidas, r.resumen[0].listas], [4, 3]);
});
test('una hoja por grado, con el grado en el nombre de la hoja y hojas sin títulos', () => {
  const t = ['Documento', 'Nombre completo'];
  const r = lee([['PREJARDÍN', [t, [11111111, 'ANA PAZ']]], ['Jardín 2027', [t, [22222222, 'LEO PAZ']]], ['6°', [[33333333, 'EVA PAZ']]], ['Hoja4', [t, [44444444, 'IAN PAZ']]], ['Notas', [['algo']]]]);
  assert.deepEqual(r.filas.map((f) => f.nivel), [0, 1, 8, null]);
  assert.ok(r.filas.every((f) => f.estado === 'admitido'));
});
test('grupos en una misma hoja: títulos repetidos, grado en una fila sola y celdas combinadas', () => {
  const t = ['Identificación', 'Estudiante'];
  const r = lee([['Hoja1', [['GRADO: TRANSICIÓN'], t, [11111111, 'ANA PAZ'], [], ['PRIMERO 01'], t, [22222222, 'LEO PAZ'], [33333333, 'EVA PAZ']]]]);
  assert.deepEqual(r.filas.map((f) => f.nivel), [2, 3, 3]);
  const q = lee([['Hoja1', [['Documento', 'Alumno', 'Grado'], [11111111, 'ANA PAZ', '6°'], [22222222, 'LEO PAZ', null], [33333333, 'EVA PAZ', 'Décimo']]]]);
  assert.deepEqual(q.filas.map((f) => f.nivel), [8, 8, 12]);
});
test('columna corregida a mano y no admitidos explícitos', () => {
  const t = csv('Cod;Quien;Resultado\r\n1043567890;"MARRUGO DÍAZ, ANA";NO ADMITIDO\r\n');
  assert.equal(lee([['x', t]]).filas.length, 0);
  const [f] = lee([['x', t]], { documento: 'COD', completo: 'QUIEN' }).filas;
  assert.equal(f.apellidos, 'MARRUGO DÍAZ ANA'); assert.equal(f.estado, 'no_admitido');
});
test('un documento con dos nombres y filas repetidas dicen dónde están', () => {
  const t = ['Documento', 'Nombre completo'];
  const r = lee([['CUARTO', [t, [11111111, 'ANA PAZ'], [11111111, 'ANA PAZ']]], ['QUINTO', [t, [11111111, 'LEO RUIZ']]]]);
  assert.equal(r.filas.length, 2);
  assert.deepEqual(r.choques, [{ doc: '11111111', a: { quien: 'ANAPAZ', nombre: 'Ana Paz', donde: 'CUARTO, fila 2' }, b: { nombre: 'Leo Ruiz', donde: 'QUINTO, fila 2' } }]);
  assert.deepEqual(r.repetidas, ['Ana Paz (11111111): CUARTO, fila 2 y CUARTO, fila 3']);
});
