import {
  BASE_PATIENCE_SECONDS,
  BASE_TIP,
  BUGS,
  BUG_BY_ID,
  COMBO_WINDOW_SECONDS,
  FIELD_TIP_BONUS,
  FOODS,
  FOOD_BY_ID,
  MIN_PATIENCE_SECONDS,
  MYSTERY_MAX_SERVES,
  MYSTERY_MIN_SERVES,
  MYSTERY_ODDS,
  MYSTERY_REWARDS,
  TIP_PER_MULTIPLIER,
  UPGRADES,
} from './data';
import type {
  Bug,
  BugId,
  Food,
  FoodId,
  Rarity,
  UpgradeId,
} from './types';

export function comboMultiplier(combo: number) {
  if (combo >= 20) return 3;
  if (combo >= 10) return 2;
  if (combo >= 5) return 1.5;
  return 1;
}

export function comboLabel(combo: number) {
  const multiplier = comboMultiplier(combo);
  return `x${multiplier}`;
}

export function nextComboTier(combo: number) {
  if (combo < 5) return 5;
  if (combo < 10) return 10;
  if (combo < 20) return 20;
  return null;
}

export function rewardForServe(
  comboAfterServe: number,
  bugTipMultiplier: number,
  tipsLevel: number,
  fieldBonusMultiplier = 1
) {
  const combo = comboMultiplier(comboAfterServe);
  const tipBoost = 1 + tipsLevel * 0.2;
  return Math.round(
    (BASE_TIP + combo * TIP_PER_MULTIPLIER) *
      bugTipMultiplier *
      tipBoost *
      fieldBonusMultiplier
  );
}

export function fieldBonusFor(collectedCount: number) {
  return 1 + Math.max(0, collectedCount) * FIELD_TIP_BONUS;
}

export function prepSeconds(foodId: FoodId, speedLevel: number) {
  const food = FOOD_BY_ID[foodId];
  const multiplier = Math.max(0.5, 1 - speedLevel * 0.1);
  return Math.max(0.45, food.basePrepTime * multiplier);
}

export function capacityFor(capacityLevel: number) {
  return Math.min(3, 1 + capacityLevel);
}

export function upgradeCost(track: UpgradeId, currentLevel: number) {
  const upgrade = UPGRADES[track];
  if (currentLevel >= upgrade.maxLevel) return null;
  return upgrade.costs[currentLevel] ?? null;
}

export function isUpgradeMaxed(track: UpgradeId, currentLevel: number) {
  return currentLevel >= UPGRADES[track].maxLevel;
}

export function effectForLevel(track: UpgradeId, level: number) {
  if (track === 'speed') return `${Math.min(50, level * 10)}% faster prep`;
  if (track === 'tips') return `+${level * 20}% crumbs`;
  return `${capacityFor(level)} customer ${capacityFor(level) === 1 ? 'seat' : 'seats'}`;
}

export function unlockedBugs(serves: number) {
  return BUGS.filter((bug) => bug.unlockAtServes <= serves);
}

export function unlockedFoods(serves: number) {
  return FOODS.filter((food) => food.unlockAtServes <= serves);
}

export function newUnlocks(previousServes: number, nextServes: number) {
  return {
    bugs: BUGS.filter(
      (bug) => bug.unlockAtServes > previousServes && bug.unlockAtServes <= nextServes
    ),
    foods: FOODS.filter(
      (food) => food.unlockAtServes > previousServes && food.unlockAtServes <= nextServes
    ),
  };
}

export function customerPatience(serves: number) {
  const shrink = Math.min(17, Math.floor(serves / 10) * 2);
  return Math.max(MIN_PATIENCE_SECONDS, BASE_PATIENCE_SECONDS - shrink);
}

const TIER_WEIGHT: Record<number, number> = {
  0: 3.1,
  10: 2.45,
  25: 2.05,
  50: 1.7,
  100: 1.35,
  150: 1.1,
};

export function weightForBug(bug: Bug, waitingIds: string[]) {
  const base = bug.isVip ? 1.55 : TIER_WEIGHT[bug.unlockAtServes] ?? 1;
  const alreadyHere = waitingIds.includes(bug.id) ? 0.32 : 1;
  return base * alreadyHere;
}

export type RandomSource = () => number;

export function pickCustomerBug(
  serves: number,
  waitingIds: string[],
  random: RandomSource,
  boosts: Partial<Record<BugId, number>> = {},
  collectedFieldIds: string[] = []
) {
  const collected = new Set(collectedFieldIds);
  const available = unlockedBugs(serves).filter(
    (bug) =>
      (!bug.requiresCollection || collected.has(bug.id)) &&
      unlockedFoods(serves).some((food) => food.id === bug.preferredFoodId)
  );
  const pool = available.length ? available : [BUG_BY_ID.caterpillar];
  const weighted = pool.map((bug) => ({
    bug,
    weight: weightForBug(bug, waitingIds) * (boosts[bug.id] ?? 1),
  }));
  const total = weighted.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = random() * total;
  for (const entry of weighted) {
    roll -= entry.weight;
    if (roll <= 0) return entry.bug;
  }
  return pool[pool.length - 1];
}

export function firstBugForGreeting() {
  return BUG_BY_ID.caterpillar;
}

export function randomMysteryCountdown(random: RandomSource) {
  return (
    MYSTERY_MIN_SERVES +
    Math.floor(random() * (MYSTERY_MAX_SERVES - MYSTERY_MIN_SERVES + 1))
  );
}

export function mysteryRarity(pity: number, random: RandomSource): Rarity {
  if (pity + 1 >= 10) return 'rare';
  const roll = random();
  if (roll < MYSTERY_ODDS.common) return 'common';
  if (roll < MYSTERY_ODDS.common + MYSTERY_ODDS.uncommon) return 'uncommon';
  return 'rare';
}

export function mysteryCandidates(
  rarity: Rarity,
  availableFoodIds: FoodId[],
  collectedFieldIds: string[] = []
) {
  const foodSet = new Set(availableFoodIds);
  const collected = new Set(collectedFieldIds);
  return BUGS.filter(
    (bug) =>
      bug.rarity === rarity &&
      foodSet.has(bug.preferredFoodId) &&
      (!bug.requiresCollection || collected.has(bug.id))
  );
}

export function pickWeightedBug(
  candidates: Bug[],
  random: RandomSource,
  boosts: Partial<Record<BugId, number>> = {}
) {
  if (!candidates.length) return null;
  const weighted = candidates.map((bug) => ({
    bug,
    weight: boosts[bug.id] ?? 1,
  }));
  const total = weighted.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = random() * total;
  for (const entry of weighted) {
    roll -= entry.weight;
    if (roll <= 0) return entry.bug;
  }
  return candidates[candidates.length - 1];
}

export function pickMysteryBug(
  rarity: Rarity,
  availableFoods: Food[],
  random: RandomSource,
  boosts: Partial<Record<BugId, number>> = {},
  collectedFieldIds: string[] = []
) {
  let candidates = mysteryCandidates(
    rarity,
    availableFoods.map((food) => food.id),
    collectedFieldIds
  );
  if (!candidates.length) {
    const collected = new Set(collectedFieldIds);
    candidates = BUGS.filter(
      (bug) =>
        (!bug.requiresCollection || collected.has(bug.id)) &&
        availableFoods.some((food) => food.id === bug.preferredFoodId)
    );
  }
  return pickWeightedBug(candidates, random, boosts);
}

export function buildMysteryOptions(
  correctFoodId: FoodId,
  availableFoods: Food[],
  random: RandomSource
) {
  const others = availableFoods.filter((food) => food.id !== correctFoodId);
  const shuffled = [...others].sort(() => random() - 0.5);
  const options = [correctFoodId, ...shuffled.slice(0, 2).map((food) => food.id)];
  for (let index = options.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [options[index], options[swap]] = [options[swap], options[index]];
  }
  return options;
}

export function mysteryReward(random: RandomSource) {
  const { min, max } = MYSTERY_REWARDS;
  return min + Math.floor(random() * (max - min + 1));
}

export function mysteryComboText(combo: number) {
  const next = nextComboTier(combo);
  if (!next) return 'Max combo!';
  return `${next - combo} more for ${comboMultiplier(next)}x`;
}

export function comboWindow() {
  return COMBO_WINDOW_SECONDS;
}

export function formatCrumbs(value: number) {
  if (value >= 10000) return `${(value / 1000).toFixed(1)}k`;
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function formatSeconds(value: number) {
  return `${Math.max(0, Math.ceil(value))}s`;
}

export function bugName(id: BugId) {
  return BUG_BY_ID[id].name;
}
