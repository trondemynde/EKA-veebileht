import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BUGS, FOODS, UPGRADES } from '../src/bar/game/data';
import { effectText, localizeBug, localizeFood, tr } from '../src/bar/i18n';

test('game UI defaults to Estonian through the ET dictionary and has English fallback', () => {
  assert.equal(tr('et', 'Counter'), 'Leti');
  assert.equal(tr('et', 'THE RECIPE JOURNAL'), 'RETSEPTIPÄEVIK');
  assert.equal(tr('en', 'Counter'), 'Counter');
  assert.equal(tr('et', 'You need {n} more crumbs.', { n: 12 }), 'Sul on vaja veel 12 puru.');
});

test('field VIP names switch to English while their basic Estonian names stay in ET', () => {
  const hermit = BUGS.find((bug) => bug.id === 'eremiitpornikas');
  assert.ok(hermit);
  if (!hermit) return;
  assert.equal(localizeBug('et', hermit).name, 'Eremiitpõrnikas');
  assert.equal(localizeBug('en', hermit).name, 'Hermit beetle');
});

test('Estonian mode translates every bug fact, food and upgrade description', () => {
  for (const bug of BUGS) {
    const localized = localizeBug('et', bug);
    assert.ok(localized.diet.length > 0);
    assert.ok(localized.funFact.length > 0);
    assert.ok(localized.whyItMatters.length > 0);
    for (const clue of localized.clues) assert.ok(clue.length > 0);
  }
  for (const food of FOODS) {
    const localized = localizeFood('et', food);
    assert.ok(localized.name.length > 0);
    assert.ok(localized.description.length > 0);
  }
  assert.equal(tr('et', UPGRADES.speed.name), 'Kiirem ettevalmistus');
  assert.equal(tr('et', UPGRADES.tips.description), 'Saad iga tasemega 20% rohkem purusid.');
  assert.equal(effectText('et', 'capacity', 1), '2 kliendikohta');
  assert.equal(effectText('en', 'capacity', 1), '2 customer seats');
});
