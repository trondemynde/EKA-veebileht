import type { SpeciesId } from '../../data/species';

export const FIELD_BUG_IDS = [
  'eremiitpornikas',
  'vaike-punalamesklane',
  'nomme-tahniksinitiib',
  'suur-kuldtiib',
  'mustlaik-apollo',
  'rohe-vesihobu',
  'mannisinelane',
] as const satisfies readonly SpeciesId[];

export type FieldBugId = (typeof FIELD_BUG_IDS)[number];

export const COMMON_BUG_IDS = ['caterpillar', 'dung_beetle', 'ant', 'luna_moth'] as const;

export type CommonBugId = (typeof COMMON_BUG_IDS)[number];

export const BUG_IDS = [...FIELD_BUG_IDS, ...COMMON_BUG_IDS] as const;

export type BugId = (typeof BUG_IDS)[number];

export const FOOD_IDS = [
  'aphid_mash',
  'flower_nectar',
  'leaf_wrap',
  'dung_ball',
  'fruit_mash',
  'sugar_drop',
  'sap_drop',
  'rest_leaf',
] as const;

export type FoodId = (typeof FOOD_IDS)[number];

export type ConservationStatus = 'Least Concern' | 'Vulnerable' | 'Endangered';
export type Rarity = 'common' | 'uncommon' | 'rare';
export type UpgradeId = 'speed' | 'tips' | 'capacity';
export type RedListStatus = 'CR' | 'EN' | 'VU' | 'LC';

export type Bug = {
  id: BugId;
  name: string;
  latin: string;
  diet: string;
  preferredFoodId: FoodId;
  tipMultiplier: number;
  unlockAtServes: number;
  rarity: Rarity;
  status: ConservationStatus;
  funFact: string;
  whyItMatters: string;
  clues: [string, string, string];
  accent: string;
  paper: string;
  isVip?: boolean;
  fieldSpeciesId?: SpeciesId;
  requiresCollection?: boolean;
  redListStatus?: RedListStatus;
};

export type Food = {
  id: FoodId;
  name: string;
  shortName: string;
  basePrepTime: number;
  unlockAtServes: number;
  futureAction: 'mash' | 'pour' | 'fold' | 'roll' | 'timedTap' | 'tap' | 'plate';
  description: string;
  color: string;
  soft: string;
};

export type Upgrade = {
  id: UpgradeId;
  name: string;
  shortName: string;
  description: string;
  maxLevel: number;
  costs: number[];
  color: string;
  soft: string;
  icon: 'bolt' | 'cash' | 'people';
};

export type Recipe = {
  unlocked: boolean;
  served: number;
};

export type Customer = {
  id: string;
  bugId: BugId;
  patience: number;
  maxPatience: number;
  state: 'waiting' | 'happy' | 'sad' | 'left';
  clearIn: number;
  reward: number;
  orderFoodId: FoodId;
};

export type Mystery = {
  bugId: BugId;
  rarity: Rarity;
  options: FoodId[];
  stage: 'asking' | 'correct' | 'wrong';
  reward: number;
  newRecipe: boolean;
  selectedFoodId: FoodId | null;
};

export type Announcement = {
  id: number;
  tone: 'honey' | 'leaf' | 'plum';
  title: string;
  body: string;
  icon: 'sparkles' | 'book' | 'star';
};

export type PersistedGame = {
  version: 1;
  crumbs: number;
  serves: number;
  wrongServes: number;
  upgrades: Record<UpgradeId, number>;
  recipes: Record<BugId, Recipe>;
  servesUntilMystery: number;
  mysteriesSeen: number;
  pity: number;
  tutorialSeen: boolean;
  soundOn: boolean;
  maxCombo: number;
  mysteriesSolved: number;
  scanBoosts: Partial<Record<BugId, number>>;
  fieldCollected: BugId[];
  linkedVipIds: BugId[];
  /** Legacy mirror from older saves; language is now owned by the language store. */
  language?: 'et' | 'en';
};
