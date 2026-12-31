import test from 'node:test';
import assert from 'node:assert/strict';
import { consulta, resuelve, cumple7, limpiaApellido, limpiaDoc } from './consulta.js';

const pide = (documento, apellido, ip = documento) => consulta({ documento, apellido }, { ip });

test('admitido, con el documento escrito con puntos', async () => {
  const r = await pide('1.000.000.002', ' marrugo ');
  assert.equal(r.status, 200); assert.equal(r.json.estado, 'admitido'); assert.equal(r.json.grado, 'Sexto'); assert.equal(r.json.nivel, 8);
});
test('no admitido', async () => assert.equal((await pide('1000000003', 'Castro')).json.estado, 'no_admitido'));
test('gemelos: mismo apellido, resultado propio', async () => {
  assert.equal((await pide('1000000004', 'Julio')).json.nombres, 'Isabella');
  assert.equal((await pide('1000000005', 'Julio')).json.estado, 'no_admitido');
});
test('inscrito dos veces: vale la admitida', async () => assert.equal((await pide('1000000006', 'Puello')).json.grado, 'Octavo'));
test('admitido en dos cursos: revisión', async () => assert.equal((await pide('1000000007', 'Torres')).json.estado, 'revision'));
test('apellido equivocado y documento inexistente responden igual', async () => {
  assert.deepEqual(await pide('1000000002', 'Castro', 'a'), await pide('9999999999', 'Marrugo', 'b'));
});
test('datos inválidos', async () => {
  assert.equal((await pide('12', 'Marrugo')).status, 400);
  assert.equal((await pide('1000000002', '')).status, 400);
  assert.equal(limpiaDoc(' ppt-12.345 '), 'PPT12345');
  assert.equal((await consulta(undefined, { ip: 'z' })).status, 400);
});
test('sin solicitudes no inventa un resultado', () => assert.equal(resuelve([]).estado, 'revision'));
test('freno por conexión', async () => {
  let r; for (let i = 0; i < 13; i++) r = await pide('9999999999', 'Marrugo', 'robot');
  assert.equal(r.status, 429);
});
test('apellidos con tilde, eñe, espacios o los dos juntos', async () => {
  assert.equal(limpiaApellido('Peñalosa'), limpiaApellido('PENALOSA'));
  assert.equal(limpiaApellido('De la Hoz'), limpiaApellido('delahoz'));
  assert.equal((await pide('1000000002', 'Marrugo Ejemplo', 'dos')).status, 200);
});
test('la tarjeta de identidad depende de la edad el día de la cita', async () => {
  assert.equal(cumple7('2020-01-12'), true); assert.equal(cumple7('2020-01-13'), false); assert.equal(cumple7(undefined), null);
  assert.equal('nacimiento' in (await pide('1000000001', 'Marrugo')).json, false);
});
