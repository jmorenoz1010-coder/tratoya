import test from 'node:test';
import assert from 'node:assert/strict';
import { consulta, resuelve, fechaValida, limpiaDoc } from './consulta.js';

const pide = (documento, nacimiento, ip = documento) => consulta({ documento, nacimiento }, { ip });

test('admitido, con el documento escrito con puntos', async () => {
  const r = await pide('1.000.000.002', '2015-08-02');
  assert.equal(r.status, 200); assert.equal(r.json.estado, 'admitido'); assert.equal(r.json.grado, 'Sexto'); assert.equal(r.json.nivel, 8);
});
test('no admitido', async () => assert.equal((await pide('1000000003', '2018-11-20')).json.estado, 'no_admitido'));
test('gemelos: mismo apellido y fecha, resultado propio', async () => {
  assert.equal((await pide('1000000004', '2019-05-09')).json.nombres, 'Isabella');
  assert.equal((await pide('1000000005', '2019-05-09')).json.estado, 'no_admitido');
});
test('inscrito dos veces: vale la admitida', async () => assert.equal((await pide('1000000006', '2013-01-30')).json.grado, 'Octavo'));
test('admitido en dos cursos: revisión', async () => assert.equal((await pide('1000000007', '2016-06-17')).json.estado, 'revision'));
test('fecha equivocada y documento inexistente responden igual', async () => {
  assert.deepEqual(await pide('1000000002', '2015-08-03', 'a'), await pide('9999999999', '2015-08-02', 'b'));
});
test('datos inválidos', async () => {
  assert.equal((await pide('12', '2015-08-02')).status, 400);
  assert.equal(fechaValida('2015-02-30'), false);
  assert.equal(limpiaDoc(' ppt-12.345 '), 'PPT12345');
  assert.equal((await consulta(undefined, { ip: 'z' })).status, 400);
});
test('sin solicitudes no inventa un resultado', () => assert.equal(resuelve([]).estado, 'revision'));
test('freno por conexión', async () => {
  let r; for (let i = 0; i < 13; i++) r = await pide('9999999999', '2015-08-02', 'robot');
  assert.equal(r.status, 429);
});
