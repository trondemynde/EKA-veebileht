import { species as allFieldSpecies } from '../../data/species';
import type { FieldBugId, FoodId, ConservationStatus, Bug } from './types';
import { BUG_IDS, FIELD_BUG_IDS, FOOD_IDS } from './types';

const fieldSpecies = FIELD_BUG_IDS.map((id) =>
  allFieldSpecies.find((item) => item.id === id),
).filter((item): item is (typeof allFieldSpecies)[number] => Boolean(item));

export const GAME_TITLE = 'Bug Snack Bar';
export const GAME_SUBTITLE = 'Meadow branch · est. today';
export const SAVE_KEY = 'bug-snack-bar.save.v1';

export const BASE_TIP = 5;
export const TIP_PER_MULTIPLIER = 2;
export const COMBO_WINDOW_SECONDS = 8;
export const BASE_PATIENCE_SECONDS = 44;
export const MIN_PATIENCE_SECONDS = 27;
export const CUSTOMER_SPAWN_SECONDS = 1.7;
export const MYSTERY_MIN_SERVES = 10;
export const MYSTERY_MAX_SERVES = 15;
export const MYSTERY_PITY = 10;
export const MYSTERY_REWARDS = { min: 25, max: 100, wrong: 5 } as const;
export const VIP_LINK_REWARD = 75;
export const FIELD_TIP_BONUS = 0.05;

export const MYSTERY_ODDS = {
  common: 0.6,
  uncommon: 0.3,
  rare: 0.1,
} as const;

export const UPGRADE_IDS: ('speed' | 'tips' | 'capacity')[] = ['speed', 'tips', 'capacity'];

type FieldMeta = {
  preferredFoodId: FoodId;
  tipMultiplier: number;
  diet: string;
  funFact: string;
  whyItMatters: string;
  clues: [string, string, string];
};

const FIELD_META: Record<FieldBugId, FieldMeta> = {
  eremiitpornikas: {
    preferredFoodId: 'fruit_mash',
    tipMultiplier: 2.2,
    diet: 'Tree sap and overripe fruit',
    funFact:
      'An adult hermit beetle lives only a few weeks, but its larva can spend three or four years inside a hollow tree.',
    whyItMatters:
      'Old hollow trees and veteran forests are disappearing; the hermit beetle is critically endangered in Estonia.',
    clues: [
      'I live inside old hollow trees.',
      'I can smell like sweet fruit to attract a mate.',
      'I am one of Estonia’s largest beetles.',
    ],
  },
  'vaike-punalamesklane': {
    preferredFoodId: 'aphid_mash',
    tipMultiplier: 2.0,
    diet: 'Bark and insects living under bark',
    funFact:
      'This flat red beetle is an indicator of old, continuity-rich aspen forests.',
    whyItMatters:
      'Old aspen forests and large dead wood are rare; the species depends on continuity.',
    clues: [
      'I am flat, bright red and hide under bark.',
      'I depend on old aspen trees.',
      'I am a beetle that loves dead wood.',
    ],
  },
  'nomme-tahniksinitiib': {
    preferredFoodId: 'flower_nectar',
    tipMultiplier: 2.2,
    diet: 'Thyme (caterpillar), nectar (adult)',
    funFact:
      'The caterpillar spends months in an ant nest, mimicking ant larvae by smell and sound.',
    whyItMatters:
      'Heathlands are overgrowing; the butterfly needs short vegetation and its host ants.',
    clues: [
      'My caterpillar eats wild thyme.',
      'Ants raise my caterpillar underground.',
      'I am a blue butterfly of dry heaths.',
    ],
  },
  'soo-tahniksinitiib': {
    preferredFoodId: 'flower_nectar',
    tipMultiplier: 2.4,
    diet: 'Marsh gentian (caterpillar), nectar (adult)',
    funFact:
      'The Alcon blue can spend almost a year inside an ant nest.',
    whyItMatters:
      'Draining and peat extraction destroy the few remaining bog habitats.',
    clues: [
      'My caterpillar feeds on marsh gentian.',
      'Ants raise my caterpillar underground.',
      'I am a blue butterfly of bogs.',
    ],
  },
  'suur-kuldtiib': {
    preferredFoodId: 'flower_nectar',
    tipMultiplier: 2.0,
    diet: 'Sorrel (caterpillar), nectar (adult)',
    funFact:
      'Males are bright orange, females duller and larger — a difference mostly noticed by experienced watchers.',
    whyItMatters:
      'Damp meadows are being drained and overgrown; late mowing protects its sorrel food plant.',
    clues: [
      'I am a large orange copper butterfly.',
      'My caterpillar eats sorrel.',
      'I love damp riverside meadows.',
    ],
  },
  'mustlaik-apollo': {
    preferredFoodId: 'flower_nectar',
    tipMultiplier: 2.1,
    diet: 'Fumitory (caterpillar), nectar (adult)',
    funFact:
      'Its wing pattern is so distinctive that it cannot be confused with any other Estonian butterfly.',
    whyItMatters:
      'Semi-open wooded meadows are disappearing as traditional mowing stops.',
    clues: [
      'I am creamy white with black spots and red eyes.',
      'My caterpillar eats fumitory.',
      'I fly in spring woodland meadows.',
    ],
  },
  'rohe-vesihobu': {
    preferredFoodId: 'aphid_mash',
    tipMultiplier: 2.0,
    diet: 'Small insects',
    funFact:
      'The nymph lives buried in river sand for years and breathes through gills in its abdomen.',
    whyItMatters:
      'River straightening, bank reinforcement and pollution destroy the sandy riverbed habitat.',
    clues: [
      'I am a dragonfly with a green thorax.',
      'My nymph lives buried in river sand.',
      'I need clean, flowing rivers.',
    ],
  },
  mannisinelane: {
    preferredFoodId: 'sap_drop',
    tipMultiplier: 2.2,
    diet: 'Bark and organisms living under bark',
    funFact:
      'This beetle is a memory of fire: its habitats often appear where a forest recently burned or fell.',
    whyItMatters:
      'Dead pine wood is cleaned away and natural disturbances are suppressed.',
    clues: [
      'I am a flat beetle under pine bark.',
      'I like burnt or storm-damaged pines.',
      'I am a rare forest relic.',
    ],
  },
};

function mapStatus(status: 'CR' | 'EN' | 'VU' | 'LC'): ConservationStatus {
  if (status === 'LC') return 'Least Concern';
  return status === 'VU' ? 'Vulnerable' : 'Endangered';
}

const VIP_BUGS: Bug[] = fieldSpecies.map((item) => {
  const meta = FIELD_META[item.id as FieldBugId];
  return {
    id: item.id as FieldBugId,
    name: item.name,
    latin: item.latin,
    diet: meta.diet,
    preferredFoodId: meta.preferredFoodId,
    tipMultiplier: meta.tipMultiplier,
    unlockAtServes: 0,
    rarity: item.status === 'VU' ? 'uncommon' : 'rare',
    status: mapStatus(item.status),
    funFact: meta.funFact,
    whyItMatters: meta.whyItMatters,
    clues: meta.clues,
    accent: item.accent,
    paper: item.paper,
    isVip: true,
    fieldSpeciesId: item.id,
    requiresCollection: true,
    redListStatus: item.status,
  };
});

const COMMON_BUGS: Bug[] = [
  {
    id: 'caterpillar',
    name: 'Caterpillar',
    latin: 'Lepidoptera larva',
    diet: 'Fresh leaves',
    preferredFoodId: 'leaf_wrap',
    tipMultiplier: 1.2,
    unlockAtServes: 0,
    rarity: 'common',
    status: 'Least Concern',
    funFact: 'A caterpillar can eat many times its own body weight in leaves before pupating.',
    whyItMatters: 'Caterpillars are the leaf-eating machines that become butterflies and moths.',
    clues: [
      'I eat fresh leaves all day.',
      'I will become a butterfly or moth.',
      'I wear tiny legs along my whole body.',
    ],
    accent: '#5F8A45',
    paper: '#DCEBC7',
  },
  {
    id: 'dung_beetle',
    name: 'Dung Beetle',
    latin: 'Scarabaeus sacer',
    diet: 'Animal dung',
    preferredFoodId: 'dung_ball',
    tipMultiplier: 1.35,
    unlockAtServes: 10,
    rarity: 'uncommon',
    status: 'Least Concern',
    funFact: 'Some dung beetles navigate at night using the Milky Way.',
    whyItMatters: 'Dung beetles bury waste and recycle nutrients back into the soil.',
    clues: [
      'I roll my dinner into a perfect ball.',
      'I work in pastures and grasslands.',
      'Ancient Egyptians thought I was sacred.',
    ],
    accent: '#7D5838',
    paper: '#E9D9C2',
  },
  {
    id: 'ant',
    name: 'Ant',
    latin: 'Formica fusca',
    diet: 'Sugars, nectar and protein',
    preferredFoodId: 'sugar_drop',
    tipMultiplier: 1.15,
    unlockAtServes: 10,
    rarity: 'common',
    status: 'Least Concern',
    funFact: 'Ants can carry objects many times heavier than their own bodies.',
    whyItMatters: 'Ants aerate soil, spread seeds and clean up organic matter.',
    clues: [
      'I follow chemical trails left by my sisters.',
      'I can lift many times my own body weight.',
      'I live in a colony with a queen.',
    ],
    accent: '#6C4A33',
    paper: '#E8D8C9',
  },
  {
    id: 'luna_moth',
    name: 'Luna Moth',
    latin: 'Actias luna',
    diet: 'Nothing as an adult — it lives on stored energy',
    preferredFoodId: 'rest_leaf',
    tipMultiplier: 1.8,
    unlockAtServes: 25,
    rarity: 'rare',
    status: 'Least Concern',
    funFact: 'Adult luna moths have no mouthparts and live for only about a week.',
    whyItMatters: 'Luna moths remind us that some adults are built for one job: finding a mate.',
    clues: [
      'I do not eat at all as an adult.',
      'I have long, twisty tails on my wings.',
      'I live for about a week.',
    ],
    accent: '#6C9D7D',
    paper: '#D8EAD8',
  },
];

export const BUGS: Bug[] = [...VIP_BUGS, ...COMMON_BUGS];

export const FOODS = [
  {
    id: 'aphid_mash',
    name: 'Aphid Mash',
    shortName: 'Aphid Mash',
    basePrepTime: 1.35,
    unlockAtServes: 0,
    futureAction: 'mash',
    description: 'A protein-packed mash for hungry hunters.',
    color: '#7FA24F',
    soft: '#E4ECCB',
  },
  {
    id: 'flower_nectar',
    name: 'Flower Nectar',
    shortName: 'Nectar',
    basePrepTime: 1.7,
    unlockAtServes: 0,
    futureAction: 'pour',
    description: 'A tiny cup of sweet flower nectar.',
    color: '#E0A33B',
    soft: '#FBE8BB',
  },
  {
    id: 'leaf_wrap',
    name: 'Leaf Wrap',
    shortName: 'Leaf Wrap',
    basePrepTime: 1.45,
    unlockAtServes: 0,
    futureAction: 'fold',
    description: 'A fresh leaf, folded into a crunchy wrap.',
    color: '#669A57',
    soft: '#DDEBCB',
  },
  {
    id: 'dung_ball',
    name: 'Dung Ball',
    shortName: 'Dung Ball',
    basePrepTime: 1.9,
    unlockAtServes: 10,
    futureAction: 'roll',
    description: 'A perfectly rolled takeaway special. Don’t ask.',
    color: '#9A6B3F',
    soft: '#EADBC6',
  },
  {
    id: 'fruit_mash',
    name: 'Fruit Mash',
    shortName: 'Fruit Mash',
    basePrepTime: 1.35,
    unlockAtServes: 0,
    futureAction: 'mash',
    description: 'Overripe fruit, mashed to a fragrant pulp.',
    color: '#D86A4A',
    soft: '#F7D7CA',
  },
  {
    id: 'sugar_drop',
    name: 'Sugar Drop',
    shortName: 'Sugar',
    basePrepTime: 1.1,
    unlockAtServes: 10,
    futureAction: 'timedTap',
    description: 'A shiny crystal of fast energy.',
    color: '#E8B73D',
    soft: '#FBE9B4',
  },
  {
    id: 'sap_drop',
    name: 'Sap Drop',
    shortName: 'Sap',
    basePrepTime: 1.5,
    unlockAtServes: 0,
    futureAction: 'tap',
    description: 'A slow drip of sweet tree sap.',
    color: '#B97C2E',
    soft: '#F2DEBE',
  },
  {
    id: 'rest_leaf',
    name: 'Resting Leaf',
    shortName: 'Rest Leaf',
    basePrepTime: 0.95,
    unlockAtServes: 10,
    futureAction: 'plate',
    description: 'No food, just a soft leaf and a quiet place to rest.',
    color: '#8AAE77',
    soft: '#E5EED8',
  },
] as const;

export const UPGRADES = {
  speed: {
    id: 'speed',
    name: 'Faster Prep',
    shortName: 'Speed',
    description: 'Shave 10% off prep time per level.',
    maxLevel: 5,
    costs: [50, 100, 200, 400, 800],
    color: '#4D87A8',
    soft: '#D9EAF2',
    icon: 'bolt' as const,
  },
  tips: {
    id: 'tips',
    name: 'Better Tips',
    shortName: 'Tips',
    description: 'Earn 20% more crumbs per level.',
    maxLevel: 5,
    costs: [75, 150, 300, 600, 1200],
    color: '#C58A1D',
    soft: '#F8E6B7',
    icon: 'cash' as const,
  },
  capacity: {
    id: 'capacity',
    name: 'More Seats',
    shortName: 'Seats',
    description: 'Add another customer seat. Caps at 3 seats.',
    maxLevel: 2,
    costs: [100, 300],
    color: '#5F8D4E',
    soft: '#DDEBCB',
    icon: 'people' as const,
  },
} as const;

export const BUG_BY_ID = Object.fromEntries(
  BUGS.map((bug) => [bug.id, bug])
) as Record<Bug['id'], Bug>;

export const FOOD_BY_ID = Object.fromEntries(
  FOODS.map((food) => [food.id, food])
) as Record<FoodId, (typeof FOODS)[number]>;

export const BUG_ORDER = BUG_IDS;
export const FOOD_ORDER = FOOD_IDS;
export const VIP_BUG_ID_SET = new Set<string>(FIELD_BUG_IDS);

export function isVipBugId(id: string | undefined): id is FieldBugId {
  return Boolean(id && VIP_BUG_ID_SET.has(id));
}

export function fieldBugForSpecies(speciesId: string): FieldBugId | null {
  return isVipBugId(speciesId) ? speciesId : null;
}

export function statusLabel(status: Bug['status']) {
  if (status === 'Least Concern') return 'Least concern';
  return status;
}
