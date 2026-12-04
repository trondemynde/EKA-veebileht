import assert from 'node:assert/strict';
import { test } from 'node:test';
import { species } from '../src/data/species';
import { APP_SHARE_URL, parseStickerCode, qrPayloadFor } from '../src/lib/qr';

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

test('QR payload points at the public bug page and still parses', () => {
  assert.equal(
    qrPayloadFor('MUMM-09'),
<<<<<<< HEAD
    `${APP_SHARE_URL}?bug=09`
=======
    `${APP_SHARE_URL}?bug=MUMM-09`
>>>>>>> 376148a4361ec82a463c3c6539f336884ccba18a
  );
  const result = parseStickerCode(qrPayloadFor('MUMM-09'));
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.species.id, 'paasusaba');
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

test('accepts admin-created codes and generated QR payloads', () => {
  const custom = {
    ...species[0],
    id: 'testmardikas',
    name: 'Testmardikas',
    latin: 'Testus mardikus',
    code: 'MUMM-09',
  };
  const direct = parseStickerCode('MUMM-09', [custom]);
  assert.equal(direct.ok, true);
  if (direct.ok) {
    assert.equal(direct.species.id, 'testmardikas');
    assert.equal(direct.code, 'MUMM-09');
  }
  const qr = parseStickerCode('MUMMUD:MUMM-09', [custom]);
  assert.equal(qr.ok, true);
  if (qr.ok) assert.equal(qr.species.id, 'testmardikas');
});

test('does not accept an admin code that is not in the active catalog', () => {
  const result = parseStickerCode('MUMM-99', species);
  assert.equal(result.ok, false);
});
