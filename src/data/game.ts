import type { ImageSourcePropType } from 'react-native';
import { species, type SpeciesId } from './species';

export type GameBackgroundId = 'forest' | 'meadow' | 'desk';
export type GameModeId = 'camera' | GameBackgroundId;

export type AmbientId = 'hiidamblik' | 'uhepaevak' | 'sarvikpornikas';

export type AmbientCreature = {
  id: AmbientId;
  name: string;
  latin: string;
  image: ImageSourcePropType;
  note: string;
  fact: string;
};

export type GameSpawn = {
  key: string;
  kind: 'species' | 'ambient';
  speciesId?: SpeciesId;
  ambientId?: AmbientId;
  x: number;
  y: number;
  depth: number;
  size: number;
  rotate: number;
};

export type GameMode = {
  id: GameModeId;
  label: string;
  hint: string;
  icon:
    | 'camera-outline'
    | 'leaf-outline'
    | 'flower-outline'
    | 'document-text-outline';
  colors: [string, string, string];
  ink: string;
};

export const GAME_MODES: GameMode[] = [
  {
    id: 'camera',
    label: 'Kaamera',
    hint: 'Päris maailm',
    icon: 'camera-outline',
    colors: ['#101A13', '#1E3526', '#284A34'],
    ink: '#FFFDF8',
  },
  {
    id: 'forest',
    label: 'Mets',
    hint: 'Varjus',
    icon: 'leaf-outline',
    colors: ['#0E1B14', '#24422D', '#607B55'],
    ink: '#FFFDF8',
  },
  {
    id: 'meadow',
    label: 'Niit',
    hint: 'Päikeses',
    icon: 'flower-outline',
    colors: ['#8C763D', '#B9A263', '#D8C995'],
    ink: '#17271D',
  },
  {
    id: 'desk',
    label: 'Paber',
    hint: 'Päevikus',
    icon: 'document-text-outline',
    colors: ['#E7DAC4', '#F4ECDD', '#D9C9AE'],
    ink: '#17271D',
  },
];

export const GAME_BACKGROUNDS = GAME_MODES.filter(
  (mode): mode is GameMode & { id: GameBackgroundId } => mode.id !== 'camera'
);

export const GAME_SPRITE_IMAGES: Partial<Record<SpeciesId, ImageSourcePropType>> = {
  eremiitpornikas: require('../../assets/insects/eremiit.png'),
  'rohe-vesihobu': require('../../assets/insects/dragonfly.png'),
  mannisinelane: require('../../assets/insects/bark-beetle.png'),
};

export const AMBIENT_CREATURES: AmbientCreature[] = [
  {
    id: 'hiidamblik',
    name: 'Hiidämblik',
    latin: 'Araneae',
    image: require('../../assets/insects/spider.png'),
    note:
      'Ämblikud ei ole putukad. Neil on kaheksa jalga ja nad kuuluvad ämblikulaadsete hulka. Nad on metsas väga olulised kiskjad, kes hoiavad putukate arvu tasakaalus.',
    fact: 'See metsaelanik ei kuulu sinu kaheksa punase nimestiku liigi hulka. Jäta talle rahu ja vaatle ainult.',
  },
  {
    id: 'uhepaevak',
    name: 'Ühepäevik',
    latin: 'Ephemeroptera',
    image: require('../../assets/insects/mayfly.png'),
    note:
      'Ühepäeviku vastsed elavad vees ja võivad areneda aastaid. Valmikuna elab ta aga väga lühikest aega — mõnikord vaid ühe päeva.',
    fact: 'Puhta vee märk: ühepäevikuid kohtab seal, kus vesi on hapnikurikas ja elupaik terve.',
  },
  {
    id: 'sarvikpornikas',
    name: 'Sarvikpõrnikas',
    latin: 'Lucanus cervus',
    image: require('../../assets/insects/stag-beetle.png'),
    note:
      'Sarvikpõrnikas on Eesti üks suuremaid mardikaid. Isastel on suured sarvjad lõuad, kellega nad omavahel mõõtu võtavad. Teda kohtab vanades tammemetsades.',
    fact: 'Ka tema ei kuulu selle kogu kaheksa liigi hulka, aga vana tammemets on paljudele haruldastele putukatele kodu.',
  },
];

export function getAmbient(id: string | undefined) {
  return AMBIENT_CREATURES.find((creature) => creature.id === id) ?? null;
}

export function getGameSpecies(id: string | undefined) {
  return species.find((item) => item.id === id) ?? null;
}

export const SPAWN_SLOTS = [
  { x: 27, y: 33, depth: 0.78, rotate: -4 },
  { x: 73, y: 38, depth: 0.56, rotate: 5 },
  { x: 48, y: 70, depth: 0.98, rotate: 2 },
] as const;

export const AMBIENT_SLOT = { x: 14, y: 58, depth: 0.22, rotate: -8 } as const;

export function sizeForDepth(depth: number) {
  return Math.round(88 + depth * 96);
}
