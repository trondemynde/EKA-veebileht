import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import {
  BUGS,
  BUG_BY_ID,
  CUSTOMER_SPAWN_SECONDS,
  FOOD_BY_ID,
  FOOD_ORDER,
  SAVE_KEY,
  UPGRADES,
  VIP_LINK_REWARD,
  isVipBugId,
} from './data';
import { BUG_IDS } from './types';
import { localizeBug, localizeFood, tr } from '../i18n';
import {
  buildMysteryOptions,
  capacityFor,
  comboWindow,
  customerPatience,
  fieldBonusFor,
  mysteryRarity,
  mysteryReward,
  newUnlocks,
  pickCustomerBug,
  pickMysteryBug,
  randomMysteryCountdown,
  rewardForServe,
  unlockedBugs,
  unlockedFoods,
  upgradeCost,
} from './logic';
import type {
  Announcement,
  Bug,
  BugId,
  Customer,
  Food,
  FoodId,
  Mystery,
  PersistedGame,
  Recipe,
  Rarity,
  UpgradeId,
} from './types';
import { useLanguageStore } from '../../lib/languageStore';
import { useAuthStore } from '../../lib/authStore';
import { backend } from '../../lib/backend';

type ServeResult =
  | { type: 'ignored' }
  | { type: 'no_food' }
  | { type: 'wrong'; bug: Bug; food: Food }
  | {
      type: 'correct';
      bug: Bug;
      food: Food;
      reward: number;
      combo: number;
      newRecipe: boolean;
      unlockedBugs: BugId[];
      unlockedFoods: FoodId[];
      mysteryTriggered: boolean;
      hotMix: boolean;
    };

type BuyResult =
  | { ok: false; reason: 'crumbs' | 'max' }
  | { ok: true; cost: number; level: number };

type MysteryResult = {
  correct: boolean;
  bug: Bug;
  reward: number;
  newRecipe: boolean;
  rarity: Rarity;
  chosenFood: Food;
};

type GameStore = {
  hydrated: boolean;
  loadError: boolean;
  crumbs: number;
  serves: number;
  wrongServes: number;
  combo: number;
  comboRemaining: number;
  maxCombo: number;
  customers: Customer[];
  selectedFoodId: FoodId;
  readyFoodId: FoodId | null;
  readyHotMix: boolean;
  nextSpawnIn: number;
  upgrades: Record<UpgradeId, number>;
  recipes: Record<BugId, Recipe>;
  servesUntilMystery: number;
  mysteriesSeen: number;
  mysteriesSolved: number;
  pity: number;
  mystery: Mystery | null;
  tutorialSeen: boolean;
  soundOn: boolean;
  announcement: Announcement | null;
  scanBoosts: Partial<Record<BugId, number>>;
  fieldCollected: BugId[];
  linkedVipIds: BugId[];

  hydrate: () => Promise<void>;
  resetForAuthChange: () => void;
  startGuestSession: () => void;
  endGuestSession: () => Promise<void>;
  tick: (deltaSeconds: number) => void;
  selectFood: (foodId: FoodId) => void;
  completePrep: (hotMix?: boolean) => void;
  discardReady: () => void;
  serveCustomer: (customerId: string) => ServeResult;
  buyUpgrade: (track: UpgradeId) => BuyResult;
  resolveMystery: (foodId: FoodId) => MysteryResult | null;
  closeMystery: () => void;
  dismissTutorial: () => void;
  toggleSound: () => void;
  dismissAnnouncement: () => void;
  resetGame: (clearField?: boolean) => Promise<void>;
  scanBoost: (bugId: BugId) => void;
  syncFieldCollection: (speciesIds: string[]) => void;
};

const defaultUpgrades: Record<UpgradeId, number> = {
  speed: 0,
  tips: 0,
  capacity: 0,
};

function defaultRecipes(): Record<BugId, Recipe> {
  return Object.fromEntries(
    BUG_IDS.map((id) => [id, { unlocked: false, served: 0 }])
  ) as Record<BugId, Recipe>;
}

function makeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function makeCustomer(
  serves: number,
  existing: Customer[],
  boosts: Partial<Record<BugId, number>>,
  fieldCollected: BugId[] = [],
  forcedBugId?: BugId
): Customer {
  const tutorialBugId = serves < 3 ? 'caterpillar' : forcedBugId;
  const bug = tutorialBugId
    ? BUG_BY_ID[tutorialBugId]
    : pickCustomerBug(
        serves,
        existing
          .filter((customer) => customer.state === 'waiting')
          .map((customer) => customer.bugId),
        Math.random,
        boosts,
        fieldCollected
      );
  const maxPatience = customerPatience(serves);
  return {
    id: makeId(),
    bugId: bug.id,
    orderFoodId: bug.preferredFoodId,
    patience: maxPatience,
    maxPatience,
    state: 'waiting',
    clearIn: 0,
    reward: 0,
  };
}

function snapshot(state: GameStore): PersistedGame {
  return {
    version: 1,
    crumbs: state.crumbs,
    serves: state.serves,
    wrongServes: state.wrongServes,
    upgrades: state.upgrades,
    recipes: state.recipes,
    servesUntilMystery: state.servesUntilMystery,
    mysteriesSeen: state.mysteriesSeen,
    pity: state.pity,
    tutorialSeen: state.tutorialSeen,
    soundOn: state.soundOn,
    maxCombo: state.maxCombo,
    mysteriesSolved: state.mysteriesSolved,
    scanBoosts: state.scanBoosts,
    fieldCollected: state.fieldCollected,
    linkedVipIds: state.linkedVipIds,
  };
}

let loadedCloudOwner: string | null = null;
let cloudLoadOwner: string | null = null;
let cloudLoadPromise: Promise<void> | null = null;
let pendingCloudSave: { token: string; state: PersistedGame } | null = null;
let cloudSaveLoop: Promise<void> | null = null;

function queueCloudSave(token: string, state: PersistedGame) {
  pendingCloudSave = { token, state };
  if (cloudSaveLoop) return;
  cloudSaveLoop = (async () => {
    try {
      while (pendingCloudSave) {
        const job = pendingCloudSave;
        pendingCloudSave = null;
        try {
          if (backend.saveGameSave) await backend.saveGameSave(job.token, job.state);
        } catch (error) {
          console.warn('Could not sync the snack bar save.', error);
        }
      }
    } finally {
      cloudSaveLoop = null;
    }
  })();
}

function persist(state: GameStore) {
  const auth = useAuthStore.getState();
  // Guest sessions are intentionally throwaway: never write their progress
  // into the device save used by real accounts / the presentation demo.
  if (auth.status === 'guest') return;
  if (backend.mode === 'supabase') {
    if (
      auth.status === 'authenticated' &&
      auth.token &&
      auth.user?.id === loadedCloudOwner &&
      state.hydrated
    ) {
      queueCloudSave(auth.token, snapshot(state));
    }
    return;
  }
  AsyncStorage.setItem(SAVE_KEY, JSON.stringify(snapshot(state))).catch(() => undefined);
}

function sanitizeRecipes(raw: unknown): Record<BugId, Recipe> {
  const result = defaultRecipes();
  if (!raw || typeof raw !== 'object') return result;
  for (const bug of BUGS) {
    const entry = (raw as Record<string, unknown>)[bug.id];
    if (entry && typeof entry === 'object') {
      const record = entry as { unlocked?: unknown; served?: unknown };
      result[bug.id] = {
        unlocked: Boolean(record.unlocked),
        served: Math.max(0, Math.floor(Number(record.served) || 0)),
      };
    }
  }
  return result;
}

function sanitizeUpgrades(raw: unknown): Record<UpgradeId, number> {
  const result = { ...defaultUpgrades };
  if (!raw || typeof raw !== 'object') return result;
  for (const id of Object.keys(UPGRADES) as UpgradeId[]) {
    const value = Number((raw as Record<string, unknown>)[id]);
    result[id] = Math.max(0, Math.min(UPGRADES[id].maxLevel, Math.floor(value || 0)));
  }
  return result;
}

function sanitizeVipIds(raw: unknown): BugId[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(
      raw.filter((id): id is string => typeof id === 'string' && isVipBugId(id))
    )
  ) as BugId[];
}

function startingSelectedFood(serves: number): FoodId {
  return unlockedFoods(serves)[0]?.id ?? FOOD_ORDER[0];
}

const freshBase = {
  hydrated: false,
  loadError: false,
  crumbs: 0,
  serves: 0,
  wrongServes: 0,
  combo: 0,
  comboRemaining: 0,
  maxCombo: 0,
  customers: [] as Customer[],
  selectedFoodId: 'aphid_mash' as FoodId,
  readyFoodId: null as FoodId | null,
  readyHotMix: false,
  nextSpawnIn: CUSTOMER_SPAWN_SECONDS,
  upgrades: { ...defaultUpgrades },
  recipes: defaultRecipes(),
  servesUntilMystery: randomMysteryCountdown(Math.random),
  mysteriesSeen: 0,
  mysteriesSolved: 0,
  pity: 0,
  mystery: null as Mystery | null,
  tutorialSeen: false,
  soundOn: true,
  announcement: null as Announcement | null,
  scanBoosts: {} as Partial<Record<BugId, number>>,
  fieldCollected: [] as BugId[],
  linkedVipIds: [] as BugId[],
};

function hydratedState(saved: Partial<PersistedGame> | null) {
  const serves = Math.max(0, Math.floor(Number(saved?.serves) || 0));
  const upgrades = sanitizeUpgrades(saved?.upgrades);
  const recipes = sanitizeRecipes(saved?.recipes);
  const tutorialSeen = Boolean(saved?.tutorialSeen);
  const soundOn = saved?.soundOn === undefined ? true : Boolean(saved.soundOn);
  const scanBoosts =
    saved?.scanBoosts && typeof saved.scanBoosts === 'object' ? saved.scanBoosts : {};
  const fieldCollected = sanitizeVipIds(saved?.fieldCollected);
  const linkedVipIds = Array.from(
    new Set([...sanitizeVipIds(saved?.linkedVipIds), ...fieldCollected])
  ) as BugId[];
  for (const id of fieldCollected) {
    if (recipes[id]) {
      recipes[id] = { ...recipes[id], unlocked: true };
    }
  }
  const initial = makeCustomer(serves, [], scanBoosts, fieldCollected);

  return {
    hydrated: true,
    loadError: false,
    crumbs: Math.max(0, Number(saved?.crumbs) || 0),
    serves,
    wrongServes: Math.max(0, Math.floor(Number(saved?.wrongServes) || 0)),
    combo: 0,
    comboRemaining: 0,
    maxCombo: Math.max(0, Math.floor(Number(saved?.maxCombo) || 0)),
    customers: [initial],
    selectedFoodId: startingSelectedFood(serves),
    readyFoodId: null,
    readyHotMix: false,
    nextSpawnIn: CUSTOMER_SPAWN_SECONDS,
    upgrades,
    recipes,
    servesUntilMystery: Math.max(
      1,
      Math.floor(
        Number(saved?.servesUntilMystery) || randomMysteryCountdown(Math.random)
      )
    ),
    mysteriesSeen: Math.max(0, Math.floor(Number(saved?.mysteriesSeen) || 0)),
    mysteriesSolved: Math.max(0, Math.floor(Number(saved?.mysteriesSolved) || 0)),
    pity: Math.max(0, Math.min(9, Math.floor(Number(saved?.pity) || 0))),
    mystery: null,
    tutorialSeen,
    soundOn,
    announcement: null,
    scanBoosts,
    fieldCollected,
    linkedVipIds,
  };
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...freshBase,

  async hydrate() {
    const auth = useAuthStore.getState();

    if (backend.mode === 'supabase') {
      if (
        auth.status !== 'authenticated' ||
        !auth.token ||
        !auth.user ||
        !backend.loadGameSave
      ) {
        return;
      }
      const ownerId = auth.user.id;
      const token = auth.token;
      const loadGameSave = backend.loadGameSave;
      if (get().hydrated && loadedCloudOwner === ownerId) return;
      if (cloudLoadOwner === ownerId && cloudLoadPromise) return cloudLoadPromise;

      loadedCloudOwner = null;
      cloudLoadOwner = ownerId;
      set({ hydrated: false, loadError: false });

      const request = (async () => {
        // If the same browser is switching accounts quickly, let any queued
        // saves from the previous session land before reading the new state.
        if (cloudSaveLoop) await cloudSaveLoop;
        if (cloudLoadOwner !== ownerId) return;

        let saved: Partial<PersistedGame> | null = null;
        try {
          const raw = await loadGameSave(token);
          saved = raw && typeof raw === 'object' ? (raw as Partial<PersistedGame>) : null;
        } catch {
          if (cloudLoadOwner === ownerId) {
            cloudLoadOwner = null;
            cloudLoadPromise = null;
            set({ hydrated: false, loadError: true });
          }
          return;
        }

        if (cloudLoadOwner !== ownerId) return;
        cloudLoadOwner = null;
        cloudLoadPromise = null;
        loadedCloudOwner = ownerId;
        set(hydratedState(saved));
      })();

      cloudLoadPromise = request;
      await request;
      return;
    }

    if (get().hydrated) return;
    let saved: Partial<PersistedGame> | null = null;
    try {
      const raw = await AsyncStorage.getItem(SAVE_KEY);
      if (raw) saved = JSON.parse(raw) as Partial<PersistedGame>;
    } catch {
      saved = null;
    }
    set(hydratedState(saved));
  },

  resetForAuthChange() {
    loadedCloudOwner = null;
    cloudLoadOwner = null;
    cloudLoadPromise = null;
    set({ ...freshBase });
  },

  startGuestSession() {
    set({
      ...freshBase,
      hydrated: true,
      soundOn: get().soundOn,
      customers: [makeCustomer(0, [], {}, [], 'caterpillar')],
      selectedFoodId: 'aphid_mash',
      upgrades: { ...defaultUpgrades },
      recipes: defaultRecipes(),
      servesUntilMystery: randomMysteryCountdown(Math.random),
    });
  },

  async endGuestSession() {
    set({ hydrated: false });
    await get().hydrate();
  },

  tick(deltaSeconds) {
    const state = get();
    if (!state.hydrated || !state.tutorialSeen || state.mystery) return;
    if (deltaSeconds <= 0) return;
    const step = Math.min(deltaSeconds, 0.6);

    let combo = state.combo;
    let comboRemaining = state.comboRemaining;
    if (combo > 0) {
      comboRemaining = Math.max(0, comboRemaining - step);
      if (comboRemaining === 0) {
        combo = 0;
      }
    }

    let released = false;
    const customers: Customer[] = [];
    for (const customer of state.customers) {
      if (customer.state === 'waiting') {
        const patience = Math.max(0, customer.patience - step);
        if (patience <= 0) {
          customers.push({ ...customer, patience: 0, state: 'left', clearIn: 0.9 });
        } else {
          customers.push({ ...customer, patience });
        }
      } else {
        const clearIn = customer.clearIn - step;
        if (clearIn > 0) {
          customers.push({ ...customer, clearIn });
        } else {
          released = true;
        }
      }
    }

    const capacity = capacityFor(state.upgrades.capacity);
    let nextSpawnIn = state.nextSpawnIn;
    if (customers.length < capacity) {
      nextSpawnIn = released ? Math.min(nextSpawnIn, 1) : nextSpawnIn - step;
      if (nextSpawnIn <= 0) {
        const newCustomer = makeCustomer(
          state.serves,
          customers,
          state.scanBoosts,
          state.fieldCollected
        );
        customers.push(newCustomer);
        nextSpawnIn = CUSTOMER_SPAWN_SECONDS + Math.random() * 0.8;
      }
    } else {
      nextSpawnIn = 0;
    }

    set({
      customers,
      nextSpawnIn,
      combo,
      comboRemaining: combo === 0 ? 0 : comboRemaining,
    });
  },

  selectFood(foodId) {
    const state = get();
    if (state.readyFoodId) return;
    if (!unlockedFoods(state.serves).some((food) => food.id === foodId)) return;
    set({ selectedFoodId: foodId });
  },

  completePrep(hotMix = false) {
    const state = get();
    if (state.readyFoodId) return;
    if (!unlockedFoods(state.serves).some((food) => food.id === state.selectedFoodId)) return;
    set({ readyFoodId: state.selectedFoodId, readyHotMix: Boolean(hotMix) });
  },

  discardReady() {
    set({ readyFoodId: null, readyHotMix: false });
  },

  serveCustomer(customerId) {
    const state = get();
    const customer = state.customers.find((item) => item.id === customerId);
    if (!customer || customer.state !== 'waiting') {
      return { type: 'ignored' };
    }
    if (!state.readyFoodId) {
      return { type: 'no_food' };
    }
    const food = FOOD_BY_ID[state.readyFoodId];
    const bug = BUG_BY_ID[customer.bugId];
    const correct = bug.preferredFoodId === food.id;

    if (!correct) {
      const customers = state.customers.map((item) =>
        item.id === customerId
          ? { ...item, state: 'sad' as const, reward: 0, clearIn: 1.3 }
          : item
      );
      set({
        customers,
        readyFoodId: null,
        readyHotMix: false,
        combo: 0,
        comboRemaining: 0,
        wrongServes: state.wrongServes + 1,
        announcement: null,
      });
      persist(get());
      return { type: 'wrong', bug, food };
    }

    const nextServes = state.serves + 1;
    const nextCombo = state.combo + 1;
    const hotMix = state.readyHotMix;
    const reward = rewardForServe(
      nextCombo,
      bug.tipMultiplier,
      state.upgrades.tips,
      fieldBonusFor(state.fieldCollected.length),
      hotMix
    );
    const previousRecipe = state.recipes[bug.id];
    const newRecipe = !previousRecipe?.unlocked;
    const recipes: Record<BugId, Recipe> = {
      ...state.recipes,
      [bug.id]: {
        unlocked: true,
        served: (previousRecipe?.served ?? 0) + 1,
      },
    };
    const unlocks = newUnlocks(state.serves, nextServes);
    const availableFoods = unlockedFoods(nextServes);
    let announcement: Announcement | null = null;

    if (unlocks.bugs.length || unlocks.foods.length) {
      const foodNames = unlocks.foods
        .map((item) => localizeFood(useLanguageStore.getState().language, item).name)
        .join(' + ');
      const bugNames = unlocks.bugs
        .map((item) => localizeBug(useLanguageStore.getState().language, item).name)
        .join(' + ');
      announcement = {
        id: Date.now(),
        title: tr(useLanguageStore.getState().language, 'New on the menu!'),
        body: tr(
          useLanguageStore.getState().language,
          '{names} unlocked. Check the recipe tray and get ready for new customers.',
          { names: [foodNames, bugNames].filter(Boolean).join(' · ') },
        ),
        tone: 'leaf',
        icon: 'sparkles',
      };
    } else if (newRecipe) {
      const localizedBug = localizeBug(useLanguageStore.getState().language, bug);
      announcement = {
        id: Date.now(),
        title: tr(useLanguageStore.getState().language, 'Recipe card unlocked!'),
        body: tr(useLanguageStore.getState().language, '{name} joined your journal. {fact}', {
          name: localizedBug.name,
          fact: localizedBug.funFact,
        }),
        tone: 'honey',
        icon: 'book',
      };
    }

    let servesUntilMystery = state.servesUntilMystery;
    let mystery: Mystery | null = null;
    let mysteryTriggered = false;
    if (nextServes >= 3) {
      servesUntilMystery -= 1;
      if (servesUntilMystery <= 0) {
        mysteryTriggered = true;
        servesUntilMystery = randomMysteryCountdown(Math.random);
        const rarity = mysteryRarity(state.pity, Math.random);
        const mysteryBug = pickMysteryBug(
          rarity,
          availableFoods,
          Math.random,
          state.scanBoosts,
          state.fieldCollected
        );
        if (mysteryBug) {
          mystery = {
            bugId: mysteryBug.id,
            rarity,
            options: buildMysteryOptions(
              mysteryBug.preferredFoodId,
              availableFoods,
              Math.random
            ),
            stage: 'asking',
            reward: mysteryReward(Math.random),
            newRecipe: false,
            selectedFoodId: null,
          };
        }
      }
    }

    const customers = state.customers.map((item) =>
      item.id === customerId
        ? { ...item, state: 'happy' as const, reward, clearIn: 1.15 }
        : item
    );

    set({
      crumbs: state.crumbs + reward,
      serves: nextServes,
      combo: nextCombo,
      comboRemaining: comboWindow(),
      maxCombo: Math.max(state.maxCombo, nextCombo),
      recipes,
      customers,
      readyFoodId: null,
      readyHotMix: false,
      servesUntilMystery,
      mystery,
      announcement,
    });
    persist(get());

    return {
      type: 'correct',
      bug,
      food,
      reward,
      combo: nextCombo,
      newRecipe,
      unlockedBugs: unlocks.bugs.map((item) => item.id),
      unlockedFoods: unlocks.foods.map((item) => item.id),
      mysteryTriggered,
      hotMix,
    };
  },

  buyUpgrade(track) {
    const state = get();
    const level = state.upgrades[track];
    const cost = upgradeCost(track, level);
    if (cost === null) return { ok: false, reason: 'max' };
    if (state.crumbs < cost) return { ok: false, reason: 'crumbs' };
    const upgrades = { ...state.upgrades, [track]: level + 1 };
    set({
      crumbs: state.crumbs - cost,
      upgrades,
    });
    persist(get());
    return { ok: true, cost, level: level + 1 };
  },

  resolveMystery(foodId) {
    const state = get();
    if (!state.mystery || state.mystery.stage !== 'asking') return null;
    const bug = BUG_BY_ID[state.mystery.bugId];
    const chosenFood = FOOD_BY_ID[foodId];
    const correct = bug.preferredFoodId === foodId;
    const wasUnlocked = state.recipes[bug.id]?.unlocked ?? false;
    const recipes = correct
      ? {
          ...state.recipes,
          [bug.id]: {
            unlocked: true,
            served: (state.recipes[bug.id]?.served ?? 0) + 1,
          },
        }
      : state.recipes;
    const pity =
      state.mystery.rarity === 'rare' ? 0 : Math.min(9, state.pity + 1);
    const reward = correct ? state.mystery.reward : 5;

    set({
      crumbs: state.crumbs + reward,
      recipes,
      pity,
      mysteriesSeen: state.mysteriesSeen + 1,
      mysteriesSolved: state.mysteriesSolved + (correct ? 1 : 0),
      mystery: {
        ...state.mystery,
        stage: correct ? 'correct' : 'wrong',
        newRecipe: correct && !wasUnlocked,
        selectedFoodId: foodId,
      },
    });
    persist(get());
    return {
      correct,
      bug,
      reward,
      newRecipe: correct && !wasUnlocked,
      rarity: state.mystery.rarity,
      chosenFood,
    };
  },

  closeMystery() {
    set({ mystery: null, nextSpawnIn: Math.min(get().nextSpawnIn, 1.2) });
  },

  dismissTutorial() {
    set({ tutorialSeen: true });
    persist(get());
  },

  toggleSound() {
    set({ soundOn: !get().soundOn });
    persist(get());
  },


  dismissAnnouncement() {
    set({ announcement: null });
  },

  async resetGame(clearField = false) {
    const state = get();
    const soundOn = state.soundOn;
    const fieldCollected = clearField ? [] : state.fieldCollected;
    const linkedVipIds = clearField ? [] : state.linkedVipIds;
    const scanBoosts = clearField ? {} : state.scanBoosts;
    const recipes = defaultRecipes();
    if (!clearField) {
      for (const id of fieldCollected) {
        if (recipes[id]) recipes[id] = { ...recipes[id], unlocked: true };
      }
    }
    if (backend.mode !== 'supabase') await AsyncStorage.removeItem(SAVE_KEY);
    const initial = makeCustomer(0, [], scanBoosts, fieldCollected, 'caterpillar');
    set({
      ...freshBase,
      hydrated: true,
      soundOn,
      fieldCollected,
      linkedVipIds,
      scanBoosts,
      recipes,
      customers: [initial],
      selectedFoodId: 'aphid_mash',
      upgrades: { ...defaultUpgrades },
      servesUntilMystery: randomMysteryCountdown(Math.random),
    });
    persist(get());
  },

  scanBoost(bugId) {
    const state = get();
    const current = state.scanBoosts[bugId] ?? 1;
    const scanBoosts = { ...state.scanBoosts, [bugId]: current * 2 };
    set({ scanBoosts });
    persist(get());
  },

  syncFieldCollection(speciesIds) {
    const state = get();
    if (!state.hydrated) return;
    const valid = Array.from(
      new Set(speciesIds.filter((id) => isVipBugId(id)))
    ) as BugId[];
    const alreadyCollected = new Set(state.fieldCollected);
    const sameField =
      valid.length === state.fieldCollected.length &&
      valid.every((id) => alreadyCollected.has(id));
    const linked = new Set(state.linkedVipIds);
    const newVipIds = valid.filter((id) => !linked.has(id));
    if (sameField && newVipIds.length === 0) return;

    const recipes = { ...state.recipes };
    const scanBoosts = { ...state.scanBoosts };
    const removed = state.fieldCollected.filter((id) => !valid.includes(id));
    for (const id of valid) {
      if (recipes[id]) {
        recipes[id] = { ...recipes[id], unlocked: true };
      }
      scanBoosts[id] = Math.max(2, scanBoosts[id] ?? 1);
    }
    for (const id of removed) {
      if (recipes[id]) {
        recipes[id] = { ...recipes[id], unlocked: false };
      }
      delete scanBoosts[id];
    }
    for (const id of newVipIds) linked.add(id);

    const newNames = newVipIds
      .map((id) => BUG_BY_ID[id] && localizeBug(useLanguageStore.getState().language, BUG_BY_ID[id]).name)
      .filter(Boolean) as string[];
    const reward = newVipIds.length * VIP_LINK_REWARD;
    const announcement =
      newNames.length > 0
        ? {
            id: Date.now(),
            title: tr(useLanguageStore.getState().language, 'New VIP at the snack bar!'),
            body: tr(
              useLanguageStore.getState().language,
              '{names} joined from your field journal. +{n} crumbs and doubled Mystery odds.',
              { names: newNames.join(', '), n: reward },
            ),
            tone: 'plum' as const,
            icon: 'star' as const,
          }
        : state.announcement;

    set({
      fieldCollected: valid,
      linkedVipIds: Array.from(linked) as BugId[],
      recipes,
      scanBoosts,
      customers: state.customers.filter(
        (customer) => !removed.includes(customer.bugId)
      ),
      crumbs: state.crumbs + reward,
      announcement,
    });
    persist(get());
  },
}));

export function getUnlockedFoods(serves: number) {
  return unlockedFoods(serves);
}

export function getUnlockedBugs(serves: number) {
  return unlockedBugs(serves);
}
