import test from 'node:test';
import assert from 'node:assert/strict';
import { createAsyncAction } from '../src/Utils/asyncAction.js';

test('bloquea clics repetidos hasta que termine la operación', async () => {
  const states = [];
  const run = createAsyncAction(value => states.push(value));
  let finish;
  let calls = 0;
  const operation = () => { calls++; return new Promise(resolve => { finish = resolve; }); };
  const first = run(operation);
  await run(operation);
  assert.equal(calls, 1);
  assert.deepEqual(states, [true]);
  finish('guardado');
  assert.equal(await first, 'guardado');
  assert.deepEqual(states, [true, false]);
});

test('libera el bloqueo al fallar y permite reintentar', async () => {
  const states = [];
  const run = createAsyncAction(value => states.push(value));
  await assert.rejects(run(() => Promise.reject(new Error('Error de red'))), /Error de red/);
  assert.equal(await run(() => Promise.resolve('ok')), 'ok');
  assert.deepEqual(states, [true, false, true, false]);
});

test('una validación sin petición no deja el botón cargando', async () => {
  const states = [];
  const run = createAsyncAction(value => states.push(value));
  await run(() => undefined);
  await assert.rejects(run(() => { throw new Error('Validación'); }), /Validación/);
  assert.equal(await run(() => 5), 5);
  assert.deepEqual(states, []);
});
