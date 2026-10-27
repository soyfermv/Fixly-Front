import test from 'node:test';
import assert from 'node:assert/strict';
import { readPlan, savePlan } from '../src/Utils/planStorage.js';

function storage(raw) {
  const data = new Map(raw === undefined ? [] : [['plan', raw]]);
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) };
}

test('ignora y limpia planes inválidos sin bloquear el inicio', () => {
  for (const raw of ['undefined', '[object Object]', '<html>', '{', '42', '"pro"', '[]']) {
    const store = storage(raw);
    assert.equal(readPlan(store), null);
    assert.equal(store.getItem('plan'), null);
  }
});

test('conserva planes válidos y elimina los ausentes', () => {
  const store = storage();
  const plan = { slug: 'pro', features: { reportes: 'true' } };
  assert.equal(readPlan(store), null);
  assert.deepEqual(savePlan(store, plan), plan);
  assert.deepEqual(readPlan(store), plan);
  assert.equal(savePlan(store, undefined), null);
  assert.equal(store.getItem('plan'), null);
});

test('tolera almacenamiento no disponible', () => {
  const unavailable = () => { throw new Error('Storage unavailable'); };
  const store = { getItem: unavailable, setItem: unavailable, removeItem: unavailable };
  assert.equal(readPlan(store), null);
  assert.deepEqual(savePlan(store, { slug: 'pro' }), { slug: 'pro' });
});
