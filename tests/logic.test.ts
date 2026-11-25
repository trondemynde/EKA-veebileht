import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BUGS,
  BUG_BY_ID,
  FOODS,
  FOOD_BY_ID,
  MYSTERY_REWARDS,
  UPGRADES,
} from '../src/game/data';
import {
  buildMysteryOptions,
  capacityFor,
  comboMultiplier,
  customerPatience,
  effectForLevel,
  formatCrumbs,
  isUpgradeMaxed,
  mysteryCandidates,
  mysteryRarity,
  mysteryReward,
  newUnlocks,
  pickCustomerBug,
  pickMysteryBug,
  prepSeconds,
  rewardForServe,
  unlockedBugs,
  unlockedFoods,
  upgradeCost,
} from '../src/game/logic';

function sequence(values: number[]) {
  let index = 0;
  return () => {
    const value = values[index % values.length];
    index += 1;
    return value;
  };
}

test('seed data is complete and internally consistent', () => {
  assert.equal(BUGS.length, 12);
  assert.equal(FOODS.length, 8);
  assert.equal(new Set(BUGS.map((bug) => bug.id)).size, 12);
  assert.equal(new Set(FOODS.map((food) => food.id)).size, 8);
  for (const bug of BUGS) {
    assert.ok(FOOD_BY_ID[bug.preferredFoodId], `${bug.name} has a valid food`);
    assert.ok(FOOD_BY_ID[bug.preferredFoodId].unlockAtServes <= bug.unlockAtServes);
    assert.equal(bug.clues.length, 3);
    assert.ok(bug.funFact.length > 20);
    assert.ok(bug.whyItMatters.length > 20);
    assert.ok(['common', 'uncommon', 'rare'].includes(bug.rarity));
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

test('serve reward uses base tip, combo multiplier, bug tip and upgrade multiplier', () => {
  assert.equal(rewardForServe(1, 1, 0), 7);
  assert.equal(rewardForServe(5, 1, 0), 8);
  assert.equal(rewardForServe(10, 1, 0), 9);
  assert.equal(rewardForServe(20, 1, 0), 11);
  assert.equal(rewardForServe(10, 1.5, 2), Math.round(9 * 1.5 * 1.4));
});

test('prep time improves by 10% per speed level and floors safely', () => {
  const base = FOOD_BY_ID.aphid_mash.basePrepTime;
  assert.equal(prepSeconds('aphid_mash', 0), base);
  assert.equal(prepSeconds('aphid_mash', 1), base * 0.9);
  assert.equal(prepSeconds('aphid_mash', 5), base * 0.5);
  assert.ok(prepSeconds('rest_leaf', 5) >= 0.45);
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
  assert.match(effectForLevel('speed', 2), /20%/);
  assert.match(effectForLevel('tips', 3), /60%/);
  assert.match(effectForLevel('capacity', 1), /2 customer/);
  assert.equal(UPGRADES.capacity.maxLevel, 2);
});

test('bug and food unlocks happen at the right serve thresholds', () => {
  assert.deepEqual(
    unlockedBugs(0).map((bug) => bug.id),
    ['ladybug', 'monarch', 'honeybee']
  );
  assert.deepEqual(
    unlockedFoods(0).map((food) => food.id),
    ['aphid_mash', 'flower_nectar']
  );
  assert.equal(unlockedBugs(10).length, 5);
  assert.equal(unlockedFoods(10).length, 4);
  assert.equal(unlockedBugs(150).length, 12);
  assert.equal(unlockedFoods(100).length, 8);

  const unlock = newUnlocks(9, 10);
  assert.deepEqual(unlock.bugs.map((bug) => bug.id).sort(), ['caterpillar', 'dung_beetle']);
  assert.deepEqual(unlock.foods.map((food) => food.id).sort(), ['dung_ball', 'leaf_wrap']);
});

test('customer patience tightens but never gets unfair', () => {
  assert.ok(customerPatience(0) > customerPatience(50));
  assert.ok(customerPatience(500) >= 27);
});

test('customer spawner only picks unlocked bugs with an available food', () => {
  for (let serves = 0; serves <= 150; serves += 10) {
    for (let roll = 0; roll < 10; roll += 1) {
      const bug = pickCustomerBug(serves, [], () => roll / 10);
      assert.ok(bug.unlockAtServes <= serves);
      assert.ok(FOOD_BY_ID[bug.preferredFoodId].unlockAtServes <= serves);
    }
  }
});

test('mystery rarity respects the drop table and pity rule', () => {
  assert.equal(mysteryRarity(0, () => 0.1), 'common');
  assert.equal(mysteryRarity(0, () => 0.7), 'uncommon');
  assert.equal(mysteryRarity(0, () => 0.95), 'rare');
  assert.equal(mysteryRarity(9, () => 0.1), 'rare');
});

test('mystery pool can reveal rare species early, but only with available food', () => {
  const earlyFoods = unlockedFoods(0);
  const rare = mysteryCandidates('rare', earlyFoods.map((food) => food.id));
  assert.ok(rare.length > 0);
  assert.ok(rare.every((bug) => foodIdsInclude(earlyFoods, bug.preferredFoodId)));
  assert.ok(!rare.some((bug) => bug.id === 'luna_moth'));
  const rareBug = pickMysteryBug('rare', earlyFoods, asyncRandom([0.1]));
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

function foodIdsInclude(foods: typeof FOODS, id: string) {
  return foods.some((food) => food.id === id);
}

function asyncRandom(values: number[]) {
  return sequence(values);
}

// Keep the type import meaningful in tests while checking a real lookup.
test('every bug id resolves in the data map', () => {
  for (const id of Object.keys(BUG_BY_ID)) {
    assert.equal(BUG_BY_ID[id as keyof typeof BUG_BY_ID].id, id);
  }
});
