import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseStickerCode } from '../src/lib/qr';

test('parses an exact sticker code', () => {
  const result = parseStickerCode('MUMM-01');
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.species.id, 'eremiitpornikas');
    assert.equal(result.code, 'MUMM-01');
  }
});

test('accepts lowercase, spaces and a single digit', () => {
  const result = parseStickerCode(' mumm 7 ');
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.code, 'MUMM-07');
    assert.equal(result.species.id, 'rohe-vesihobu');
  }
});

test('extracts a code from a URL query', () => {
  const result = parseStickerCode(
    'https://mummud.ee/#/skaneeri?kood=MUMM-03'
  );
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.species.id, 'nomme-tahniksinitiib');
});

test('extracts a code from an app deep link', () => {
  const result = parseStickerCode('mummud://scan?code=MUMM-05');
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.species.id, 'suur-kuldtiib');
});

test('accepts a species id', () => {
  const result = parseStickerCode('rohe-vesihobu');
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.code, 'MUMM-07');
});

test('keeps backwards compatibility with KLEEPS codes', () => {
  const result = parseStickerCode('KLEEPS-06');
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.code, 'MUMM-06');
});

test('rejects unknown and empty codes', () => {
  assert.deepEqual(parseStickerCode(''), {
    ok: false,
    reason: 'empty',
    raw: '',
  });
  const unknown = parseStickerCode('TERE-MAAILM');
  assert.equal(unknown.ok, false);
  if (!unknown.ok) assert.equal(unknown.reason, 'unknown');
  const outOfRange = parseStickerCode('MUMM-99');
  assert.equal(outOfRange.ok, false);
});
