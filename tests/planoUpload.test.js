import test from 'node:test';
import assert from 'node:assert/strict';
import { validarPlano, errorSubidaPlano } from '../src/Utils/planoUpload.js';

test('acepta imágenes permitidas hasta 5 MB y rechaza las mayores', () => {
  for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
    assert.equal(validarPlano({ type, size: 5 * 1024 * 1024 }), '');
  }
  assert.match(validarPlano({ type: 'image/png', size: 6 * 1024 * 1024 }), /6.0 MB.*5 MB/);
  assert.match(validarPlano({ type: 'application/pdf', size: 100 }), /JPG, PNG o WEBP/);
});

test('muestra el motivo del servidor para archivos rechazados', () => {
  const detalle = 'El límite de carga por archivo es 2M.';
  assert.equal(errorSubidaPlano({ response: { status: 422, data: { errors: { plano: [detalle] } } } }), detalle);
  assert.match(errorSubidaPlano({ response: { status: 422, data: { errors: { plano: ['The plano failed to upload.'] } } } }), /límite de carga/);
  assert.match(errorSubidaPlano({ response: { status: 413 } }), /límite de carga/);
  assert.match(errorSubidaPlano({}), /conectar con el servidor/);
  assert.equal(errorSubidaPlano({ response: { status: 500, data: { message: 'Servicio no disponible' } } }), 'Servicio no disponible');
});
