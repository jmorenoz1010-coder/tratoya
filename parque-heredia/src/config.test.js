import test from 'node:test';
import assert from 'node:assert/strict';
import { DIAS, cita } from './config.js';

test('cada grado tiene un solo día, y es de lunes a viernes', () => {
  assert.deepEqual(DIAS.flatMap(([, n]) => n).sort((a, b) => a - b), Array.from({ length: 14 }, (_, i) => i));
  for (const [iso] of DIAS) assert.ok(![0, 6].includes(new Date(`${iso}T12:00:00Z`).getUTCDay()), iso);
});
test('el reparto aprobado por el colegio', () => {
  assert.deepEqual(Array.from({ length: 14 }, (_, n) => +cita(n).dia), [12, 12, 12, 12, 13, 13, 14, 14, 15, 15, 15, 18, 18, 18]);
});
test('la cita de cada grado', () => {
  assert.deepEqual(cita(0, true), { iso: '2027-01-12', semana: 'martes', dia: '12', mes: 'enero', ano: '2027' });
  assert.equal(cita(13, true).semana, 'lunes'); assert.equal(cita(13, true).dia, '18');
  assert.equal(cita(null, true), null); assert.equal(cita(undefined, true), null); assert.equal(cita(3, false), null);
});
