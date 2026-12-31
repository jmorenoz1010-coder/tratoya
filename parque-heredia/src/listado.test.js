import test from 'node:test';
import assert from 'node:assert/strict';
import { nivel, estado, fecha, bonito, reconoce, prepara, csv } from './listado.js';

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

test('listado con títulos en la tercera fila y columnas del acudiente', () => {
  const t = [['IE PARQUE HEREDIA'], [], ['No', 'Tipo documento', 'Número de documento', 'APELLIDO1', 'APELLIDO2', 'NOMBRE1', 'NOMBRE2', 'Fecha de nacimiento', 'Grado', 'Estado', 'Documento acudiente'],
    [1, 'TI', 1043567890, 'PEÑA', 'DÍAZ', 'ANA', 'LUZ', '5/3/2018', 3, 'ADMITIDO', 99], [2, 'TI', 1043567890, 'PEÑA', 'DÍAZ', 'ANA', 'LUZ', '5/3/2018', 3, 'ADMITIDO', 99],
    [3, 'RC', '1.043.111.222', 'Ruiz', null, 'Leo', null, null, 'Transición', 'No admitido', 98], [4, 'RC', '', 'X', '', 'Y', '', '', 1, 'Admitido', 1], [5, 'RC', '12345678', 'Paz', '', 'Y', '', '', 1, 'Inscrito', 1], []];
  const r = reconoce(t);
  assert.equal(r.fila, 2);
  assert.deepEqual(r.columnas, { documento: 2, apellido1: 3, apellido2: 4, nombre1: 5, nombre2: 6, nacimiento: 7, grado: 8, estado: 9 });
  const p = prepara(t, r);
  assert.deepEqual(p.filas, [
    { documento: '1043567890', nombre: 'Ana Luz Peña Díaz', apellidos: 'PEÑA DÍAZ', nacimiento: '2018-03-05', nivel: 5, estado: 'admitido' },
    { documento: '1043111222', nombre: 'Leo Ruiz', apellidos: 'Ruiz', nacimiento: null, nivel: 2, estado: 'no_admitido' }]);
  assert.deepEqual(p.errores.map(([n]) => n), [7, 8]);
});
test('nombre en una sola columna y sin columna de resultado', () => {
  const t = csv('Documento;Apellidos y nombres;Grado\r\n1043567890;"MARRUGO DÍAZ, ANA";6°\r\n');
  const r = reconoce(t);
  assert.equal(prepara(t, r).filas.length, 0); // sin resultado no se asume nada
  const [f] = prepara(t, { ...r, todos: 'admitido' }).filas;
  assert.equal(f.apellidos, 'MARRUGO DÍAZ ANA'); assert.equal(f.nivel, 8); assert.equal(f.estado, 'admitido');
});
