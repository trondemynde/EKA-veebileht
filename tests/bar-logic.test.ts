import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BUGS,
  BUG_BY_ID,
  FOODS,
  FOOD_BY_ID,
  MYSTERY_REWARDS,
  UPGRADES,
} from '../src/bar/game/data';
import { FIELD_BUG_IDS } from '../src/bar/game/types';
import {
  buildMysteryOptions,
  capacityFor,
  comboMultiplier,
  customerPatience,
  effectForLevel,
  fieldBonusFor,
  formatCrumbs,
  isUpgradeMaxed,
  mysteryCandidates,
  mysteryRarity,
  mysteryReward,
  newUnlocks,
  pickCustomerBug,
  pickMysteryBug,
  rewardForServe,
  unlockedBugs,
  unlockedFoods,
  upgradeCost,
} from '../src/bar/game/logic';
import { HOT_MIX_BONUS, hotMixWindowMs, tapsForPrep } from '../src/bar/game/prep';

function sequence(values: number[]) {
  let index = 0;
  return () => {
    const value = values[index % values.length];
    index += 1;
    return value;
  };
}

test('seed data merges the field collection with four bar regulars', () => {
  assert.equal(BUGS.length, 11);
  assert.equal(FIELD_BUG_IDS.length, 7);
  assert.equal(BUGS.filter((bug) => bug.isVip).length, 7);
  assert.equal(FOODS.length, 8);
  assert.equal(new Set(BUGS.map((bug) => bug.id)).size, 11);
  for (const bug of BUGS) {
    assert.ok(FOOD_BY_ID[bug.preferredFoodId], `${bug.name} has a valid food`);
    assert.ok(FOOD_BY_ID[bug.preferredFoodId].unlockAtServes <= bug.unlockAtServes);
    assert.equal(bug.clues.length, 3);
    assert.ok(bug.funFact.length > 20);
    assert.ok(bug.whyItMatters.length > 20);
    assert.ok(['common', 'uncommon', 'rare'].includes(bug.rarity));
    if (bug.isVip) {
      assert.equal(bug.requiresCollection, true);
      assert.ok(bug.fieldSpeciesId);
    }
  }
});

test('combo multipliers follow the 5/10/20 thresholds', () => {
  assert.equal(comboMultiplier(0), 1);
  assert.equal(comboMultiplier(4), 1);
  assert.equal(comboMultiplier(5), 1.5);
  assert.equal(comboMultiplier(9), 1.5);
  assert.equal(comboMultiplier(10), 2);
  assert.equal(comboMultiplier(19), 2);
  assert.equal(comboMultiplier(20), 3);
  assert.equal(comboMultiplier(200), 3);
});

test('serve reward uses base tip, combo, bug tip, upgrades and field bonus', () => {
  assert.equal(rewardForServe(1, 1, 0), 7);
  assert.equal(rewardForServe(5, 1, 0), 8);
  assert.equal(rewardForServe(10, 1, 0), 9);
  assert.equal(rewardForServe(20, 1, 0), 11);
  assert.equal(rewardForServe(10, 1.5, 2), Math.round(9 * 1.5 * 1.4));
  assert.equal(fieldBonusFor(0), 1);
  assert.equal(fieldBonusFor(2), 1.1);
  assert.equal(rewardForServe(10, 1, 0, 1.1), Math.round(9 * 1.1));
  assert.equal(rewardForServe(1, 1, 0, 1, true), 7 + HOT_MIX_BONUS);
});

test('tap-to-mix needs three taps and drops to two at speed level 3', () => {
  assert.equal(tapsForPrep(0), 3);
  assert.equal(tapsForPrep(2), 3);
  assert.equal(tapsForPrep(3), 2);
  assert.equal(tapsForPrep(5), 2);
  assert.equal(hotMixWindowMs(0), 1600);
  assert.equal(hotMixWindowMs(2), 2200);
  assert.equal(hotMixWindowMs(5), 3100);
  assert.equal(effectForLevel('speed', 2), '3 taps · 2.2s Hot Mix');
  assert.equal(effectForLevel('speed', 3), '2 taps · 2.5s Hot Mix');
  assert.equal(effectForLevel('speed', 2, 'et'), '3 vajutust · Kuum segu 2,2 s');
});

test('customer capacity caps at 3', () => {
  assert.equal(capacityFor(0), 1);
  assert.equal(capacityFor(1), 2);
  assert.equal(capacityFor(2), 3);
  assert.equal(capacityFor(8), 3);
});

test('upgrade costs, effects and max levels are correct', () => {
  assert.equal(upgradeCost('speed', 0), 50);
  assert.equal(upgradeCost('speed', 4), 800);
  assert.equal(upgradeCost('speed', 5), null);
  assert.equal(upgradeCost('tips', 0), 75);
  assert.equal(upgradeCost('capacity', 0), 100);
  assert.equal(upgradeCost('capacity', 1), 300);
  assert.equal(upgradeCost('capacity', 2), null);
  assert.equal(isUpgradeMaxed('tips', 5), true);
  assert.equal(isUpgradeMaxed('tips', 4), false);
  assert.equal(effectForLevel('speed', 2), '3 taps · 2.2s Hot Mix');
  assert.match(effectForLevel('tips', 3), /60%/);
  assert.match(effectForLevel('capacity', 1), /2 customer/);
  assert.equal(UPGRADES.capacity.maxLevel, 2);
});

test('field species are hidden from the regular rotation until collected', () => {
  assert.deepEqual(
    unlockedFoods(0).map((food) => food.id),
    ['aphid_mash', 'flower_nectar', 'leaf_wrap', 'fruit_mash', 'sap_drop']
  );
  assert.ok(unlockedBugs(0).length > 1);
  assert.equal(unlockedBugs(25).length, 11);

  for (let serves = 0; serves <= 40; serves += 5) {
    for (let roll = 0; roll < 10; roll += 1) {
      const bug = pickCustomerBug(serves, [], () => roll / 10);
      assert.equal(Boolean(bug.requiresCollection), false);
      assert.ok(FOOD_BY_ID[bug.preferredFoodId].unlockAtServes <= serves);
    }
  }

  const withVip = pickCustomerBug(30, [], () => 0.3, {}, ['mustlaik-apollo']);
  assert.ok(withVip.id === 'mustlaik-apollo' || withVip.requiresCollection !== true);
});

test('new unlocks at 10 serves include the two regulars and three recipes', () => {
  const unlock = newUnlocks(9, 10);
  assert.deepEqual(
    unlock.bugs.map((bug) => bug.id).sort(),
    ['ant', 'dung_beetle']
  );
  assert.deepEqual(
    unlock.foods.map((food) => food.id).sort(),
    ['dung_ball', 'rest_leaf', 'sugar_drop']
  );
});

test('customer patience tightens but never gets unfair', () => {
  assert.ok(customerPatience(0) > customerPatience(50));
  assert.ok(customerPatience(500) >= 27);
});

test('mystery rarity respects the drop table and pity rule', () => {
  assert.equal(mysteryRarity(0, () => 0.1), 'common');
  assert.equal(mysteryRarity(0, () => 0.7), 'uncommon');
  assert.equal(mysteryRarity(0, () => 0.95), 'rare');
  assert.equal(mysteryRarity(9, () => 0.1), 'rare');
});

test('mystery pool expands with the field collection', () => {
  const foods = unlockedFoods(10);
  const noCollection = mysteryCandidates(
    'rare',
    foods.map((food) => food.id),
    []
  );
  assert.deepEqual(
    noCollection.map((bug) => bug.id),
    ['luna_moth']
  );

  const collected = mysteryCandidates(
    'rare',
    foods.map((food) => food.id),
    ['eremiitpornikas', 'vaike-punalamesklane']
  );
  assert.ok(collected.some((bug) => bug.id === 'eremiitpornikas'));
  assert.ok(collected.some((bug) => bug.id === 'vaike-punalamesklane'));

  const rareBug = pickMysteryBug(
    'rare',
    foods,
    sequence([0.1]),
    {},
    ['eremiitpornikas']
  );
  assert.ok(rareBug);
  assert.equal(rareBug?.rarity, 'rare');
});

test('mystery options include the correct food exactly once', () => {
  const foods = unlockedFoods(10);
  const options = buildMysteryOptions('flower_nectar', foods, sequence([0.1, 0.9, 0.3, 0.7]));
  assert.equal(options.length, 3);
  assert.equal(new Set(options).size, 3);
  assert.ok(options.includes('flower_nectar'));
});

test('mystery reward stays inside the documented range', () => {
  assert.equal(mysteryReward(() => 0), MYSTERY_REWARDS.min);
  assert.equal(mysteryReward(() => 0.999999), MYSTERY_REWARDS.max);
  for (let i = 0; i < 20; i += 1) {
    const value = mysteryReward(() => i / 20);
    assert.ok(value >= MYSTERY_REWARDS.min && value <= MYSTERY_REWARDS.max);
  }
});

test('number formatting is readable', () => {
  assert.equal(formatCrumbs(999), '999');
  assert.equal(formatCrumbs(1200), '1,200');
  assert.equal(formatCrumbs(12500), '12.5k');
});

test('every bug id resolves in the data map', () => {
  for (const id of Object.keys(BUG_BY_ID)) {
    assert.equal(BUG_BY_ID[id as keyof typeof BUG_BY_ID].id, id);
  }
});
