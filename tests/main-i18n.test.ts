import assert from 'node:assert/strict';
import { test } from 'node:test';
import { species } from '../src/data/species';
import { localizeSpecies } from '../src/data/speciesEn';
import { translate } from '../src/i18n';

test('main app defaults to Estonian copy and switches the same strings to English', () => {
  assert.equal(translate('et', 'Sinu kogu'), 'Sinu kogu');
  assert.equal(translate('en', 'Sinu kogu'), 'Your collection');
  assert.equal(translate('et', 'nav.home'), 'Avaleht');
  assert.equal(translate('en', 'nav.home'), 'Home');
  assert.equal(
    translate('en', '{n} leitud, {m} ootel.', { n: 2, m: 10 }),
    '2 found, 10 waiting.'
  );
});

test('main app language keeps key screens translated', () => {
  assert.equal(translate('en', 'KEELED'), 'LANGUAGES');
  assert.equal(translate('en', 'Skaneeri kleeps'), 'Scan sticker');
  assert.equal(translate('en', 'Kustuta liik'), 'Delete species');
  assert.equal(translate('en', 'Luba kaamera'), 'Allow camera');
  assert.equal(translate('en', 'Pole kontot? '), 'No account yet? ');
  assert.equal(translate('en', 'Kuhu kadusid mummud?'), 'Where did the bugs go?');
  assert.equal(translate('en', 'mummud?'), 'bugs go?');
  assert.equal(translate('en', 'Ava Mummud'), 'Open the app');
  assert.equal(translate('et', 'Kuhu kadusid mummud?'), 'Kuhu kadusid mummud?');
});

test('English species copy is complete for all twelve bundled species', () => {
  assert.equal(species.length, 12);
  for (const item of species) {
    const en = localizeSpecies('en', item);
    assert.notEqual(en.name, item.name, item.id);
    assert.ok(en.tagline.length > 0);
    assert.ok(en.summary.length > 0);
    assert.ok(en.about.length >= 2);
    assert.ok(en.why.length > 0);
    assert.ok(en.help.length >= 3);
    assert.ok(en.fact.length > 0);
    assert.ok(en.active.length > 0);
    assert.ok(en.food.length > 0);
    assert.ok(en.habitat.length > 0);
    assert.notEqual(en.location.label, item.location.label);
    assert.notEqual(en.statusLabel, item.statusLabel);
  }
  assert.equal(localizeSpecies('et', species[0]), species[0]);
});

test('known English insect names and families are translated', () => {
  const apollo = species.find((item) => item.id === 'mustlaik-apollo');
  assert.ok(apollo);
  if (!apollo) return;
  const en = localizeSpecies('en', apollo);
  assert.equal(en.name, 'Clouded Apollo');
  assert.equal(en.group, 'Butterflies');
  assert.equal(en.statusLabel, 'Vulnerable');
});
