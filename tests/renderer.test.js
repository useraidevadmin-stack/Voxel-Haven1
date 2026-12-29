import test from 'node:test';
import assert from 'node:assert/strict';
import { tileUV } from '../src/renderer.js';

test('atlas UVs remain inside the texture with flipped Y coordinates', () => {
  for (let index = 0; index <= 16; index += 1) {
    const [u0, v0, u1, v1] = tileUV(index);
    assert.ok(u0 >= 0 && u1 <= 1 && u0 < u1);
    assert.ok(v0 >= 0 && v1 <= 1 && v0 < v1);
  }
  const [, firstV0, , firstV1] = tileUV(0);
  assert.ok(firstV0 > 0.8);
  assert.ok(firstV1 > firstV0);
});
