import type {
  Bug,
  BugId,
  Food,
  FoodId,
  Upgrade,
  UpgradeId,
} from './types';
import { BUG_IDS, FOOD_IDS } from './types';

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

export const MYSTERY_ODDS = {
  common: 0.6,
  uncommon: 0.3,
  rare: 0.1,
} as const;

export const UPGRADE_IDS: UpgradeId[] = ['speed', 'tips', 'capacity'];

export const BUGS: Bug[] = [
  {
    id: 'ladybug',
    name: 'Ladybug',
    latin: 'Coccinella septempunctata',
    diet: 'Aphids and other soft-bodied insects',
    preferredFoodId: 'aphid_mash',
    tipMultiplier: 1,
    unlockAtServes: 0,
    rarity: 'common',
    status: 'Least Concern',
    funFact: 'A hungry seven-spot ladybug can eat dozens of aphids in a single day.',
    whyItMatters: 'Ladybugs are natural pest control, protecting gardens and crops without chemicals.',
    clues: [
      'I crunch aphids all day long.',
      'I wear red with black polka dots.',
      'Gardeners cheer when I move in.',
    ],
    accent: '#C94B37',
    paper: '#F8DCD4',
  },
  {
    id: 'monarch',
    name: 'Monarch',
    latin: 'Danaus plexippus',
    diet: 'Nectar from flowers',
    preferredFoodId: 'flower_nectar',
    tipMultiplier: 1.15,
    unlockAtServes: 0,
    rarity: 'common',
    status: 'Endangered',
    funFact: 'Some monarchs fly nearly 5,000 km from Canada to their winter forests in Mexico.',
    whyItMatters: 'Monarchs need nectar corridors and milkweed all along their enormous migration.',
    clues: [
      'I sip nectar through a straw-like tongue.',
      'My wings are orange with black veins.',
      'I migrate thousands of kilometres every year.',
    ],
    accent: '#D9782A',
    paper: '#F9E1BE',
  },
  {
    id: 'honeybee',
    name: 'Honeybee',
    latin: 'Apis mellifera',
    diet: 'Nectar and pollen',
    preferredFoodId: 'flower_nectar',
    tipMultiplier: 1.2,
    unlockAtServes: 0,
    rarity: 'common',
    status: 'Least Concern',
    funFact: 'A honeybee visits around 50–100 flowers on a single foraging trip.',
    whyItMatters: 'Honeybees and wild pollinators help produce a huge share of the food we eat.',
    clues: [
      'I turn nectar into a golden syrup.',
      'I live in a colony with a queen.',
      'I carry pollen in little baskets on my legs.',
    ],
    accent: '#D3A122',
    paper: '#F9E8B8',
  },
  {
    id: 'caterpillar',
    name: 'Monarch Caterpillar',
    latin: 'Danaus plexippus (larva)',
    diet: 'Milkweed leaves',
    preferredFoodId: 'leaf_wrap',
    tipMultiplier: 1.2,
    unlockAtServes: 10,
    rarity: 'common',
    status: 'Endangered',
    funFact: 'Monarch caterpillars store milkweed toxins, making themselves taste bad to predators.',
    whyItMatters: 'Milkweed is the only food a monarch caterpillar can eat — no milkweed, no monarchs.',
    clues: [
      'I eat only one kind of leaf.',
      'I am the baby of a famous orange butterfly.',
      'I wear yellow, black and white stripes.',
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
    id: 'fruit_fly',
    name: 'Fruit Fly',
    latin: 'Drosophila melanogaster',
    diet: 'Rotting fruit and fermenting sugars',
    preferredFoodId: 'fruit_mash',
    tipMultiplier: 1.1,
    unlockAtServes: 25,
    rarity: 'uncommon',
    status: 'Least Concern',
    funFact: 'Fruit flies can taste with their feet.',
    whyItMatters: 'Fruit flies have helped scientists understand genetics, development and disease.',
    clues: [
      'I am tiny and love overripe fruit.',
      'I have bright red eyes.',
      'I am a superstar in genetics labs.',
    ],
    accent: '#C27A56',
    paper: '#F4DFC7',
  },
  {
    id: 'ant',
    name: 'Ant',
    latin: 'Formica fusca',
    diet: 'Sugars, nectar and protein',
    preferredFoodId: 'sugar_drop',
    tipMultiplier: 1.15,
    unlockAtServes: 25,
    rarity: 'uncommon',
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
    id: 'praying_mantis',
    name: 'Praying Mantis',
    latin: 'Mantis religiosa',
    diet: 'Live insects',
    preferredFoodId: 'aphid_mash',
    tipMultiplier: 1.5,
    unlockAtServes: 50,
    rarity: 'uncommon',
    status: 'Least Concern',
    funFact: 'A praying mantis can rotate its head almost 180 degrees to watch for prey.',
    whyItMatters: 'Mantises are ambush predators that help keep insect populations balanced.',
    clues: [
      'I ambush my prey with folded arms.',
      'My head can turn almost all the way around.',
      'I look like a leaf with legs.',
    ],
    accent: '#5D8B4A',
    paper: '#DDEAC4',
  },
  {
    id: 'cicada',
    name: 'Cicada',
    latin: 'Cicadetta montana',
    diet: 'Plant sap',
    preferredFoodId: 'sap_drop',
    tipMultiplier: 1.4,
    unlockAtServes: 50,
    rarity: 'uncommon',
    status: 'Least Concern',
    funFact: 'Cicada nymphs can spend years underground before emerging for a few noisy weeks.',
    whyItMatters: 'Cicadas are a summer soundscape and an important food source for birds and mammals.',
    clues: [
      'I drink plant sap with a needle-like mouth.',
      'I sing loudly on hot summer days.',
      'I spend years underground before I emerge.',
    ],
    accent: '#7C8E45',
    paper: '#E5E2C5',
  },
  {
    id: 'firefly',
    name: 'Firefly',
    latin: 'Lampyris noctiluca',
    diet: 'Nectar and pollen',
    preferredFoodId: 'flower_nectar',
    tipMultiplier: 1.65,
    unlockAtServes: 100,
    rarity: 'rare',
    status: 'Least Concern',
    funFact: 'Fireflies make cold light through a chemical reaction — almost no heat is wasted.',
    whyItMatters: 'Firefly glow is a sign of healthy, dark, damp meadows.',
    clues: [
      'I make my own light without a bulb.',
      'I glow to find a mate at dusk.',
      'I love damp meadows and long grass.',
    ],
    accent: '#758B35',
    paper: '#E0E8BC',
  },
  {
    id: 'luna_moth',
    name: 'Luna Moth',
    latin: 'Actias luna',
    diet: 'Nothing as an adult — it lives on stored energy',
    preferredFoodId: 'rest_leaf',
    tipMultiplier: 1.8,
    unlockAtServes: 100,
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
  {
    id: 'bumblebee',
    name: 'Bumblebee',
    latin: 'Bombus terrestris',
    diet: 'Nectar and pollen',
    preferredFoodId: 'flower_nectar',
    tipMultiplier: 1.5,
    unlockAtServes: 150,
    rarity: 'rare',
    status: 'Vulnerable',
    funFact: 'Bumblebees buzz-pollinate tomatoes by shaking the flowers until pollen falls out.',
    whyItMatters: 'Fuzzy bumblebees pollinate in cool weather when many other bees stay home.',
    clues: [
      'I am round, fuzzy and loud.',
      'I shake flowers to release their pollen.',
      'I can fly in colder weather than many bees.',
    ],
    accent: '#D2992D',
    paper: '#F7E4B6',
  },
];

export const FOODS: Food[] = [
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
    unlockAtServes: 10,
    futureAction: 'fold',
    description: 'A fresh milkweed leaf, folded into a crunchy wrap.',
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
    unlockAtServes: 25,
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
    unlockAtServes: 25,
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
    unlockAtServes: 50,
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
    unlockAtServes: 100,
    futureAction: 'plate',
    description: 'No food, just a soft leaf and a quiet place to rest.',
    color: '#8AAE77',
    soft: '#E5EED8',
  },
];

export const UPGRADES: Record<UpgradeId, Upgrade> = {
  speed: {
    id: 'speed',
    name: 'Faster Prep',
    shortName: 'Speed',
    description: 'Shave 10% off prep time per level.',
    maxLevel: 5,
    costs: [50, 100, 200, 400, 800],
    color: '#4D87A8',
    soft: '#D9EAF2',
    icon: 'bolt',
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
    icon: 'cash',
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
    icon: 'people',
  },
};

export const BUG_BY_ID = Object.fromEntries(
  BUGS.map((bug) => [bug.id, bug])
) as Record<BugId, Bug>;

export const FOOD_BY_ID = Object.fromEntries(
  FOODS.map((food) => [food.id, food])
) as Record<FoodId, Food>;

export const BUG_ORDER = BUG_IDS;
export const FOOD_ORDER = FOOD_IDS;

export function statusLabel(status: Bug['status']) {
  if (status === 'Least Concern') return 'Least concern';
  return status;
}
