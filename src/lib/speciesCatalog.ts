import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import {
  STATUS_META,
  species as seedSpecies,
  type Species,
} from '../data/species';

const CATALOG_KEY = 'mummud.species.catalog.v1';
const RETIRED_SPECIES_IDS = new Set(['soo-tahniksinitiib']);

type PersistedCatalog = {
  version: 1;
  species: Species[];
};

type CatalogStatus = 'idle' | 'loading' | 'ready';

type SpeciesCatalogState = {
  status: CatalogStatus;
  items: Species[];
  hydrate: () => Promise<void>;
  saveSpecies: (next: Species) => Promise<void>;
  deleteSpecies: (id: string) => Promise<void>;
  resetCatalog: () => Promise<void>;
};

function withStatusLabels(item: Species): Species {
  const meta = STATUS_META[item.status];
  return {
    ...item,
    statusLabel: meta.label,
    statusShort: meta.short,
  };
}

function cloneSeed(): Species[] {
  return seedSpecies.map((item) => ({
    ...item,
    about: [...item.about],
    help: [...item.help],
    location: { ...item.location },
  }));
}

function isSpeciesArray(value: unknown): value is Species[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof (item as Species).id === 'string' &&
        typeof (item as Species).name === 'string' &&
        typeof (item as Species).code === 'string'
    )
  );
}

export const useSpeciesCatalog = create<SpeciesCatalogState>((set, get) => ({
  status: 'idle',
  items: cloneSeed(),

  async hydrate() {
    if (get().status !== 'idle') return;
    set({ status: 'loading' });
    try {
      const raw = await AsyncStorage.getItem(CATALOG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedCatalog>;
        if (isSpeciesArray(parsed.species)) {
          const activeSpecies = parsed.species.filter(
            (item) => !RETIRED_SPECIES_IDS.has(item.id),
          );
          if (activeSpecies.length === 0) {
            set({ status: 'ready', items: cloneSeed() });
            return;
          }
          set({
            status: 'ready',
            items: activeSpecies.map(withStatusLabels),
          });
          if (activeSpecies.length !== parsed.species.length) {
            await AsyncStorage.setItem(
              CATALOG_KEY,
              JSON.stringify({
                version: 1,
                species: activeSpecies.map(withStatusLabels),
              } satisfies PersistedCatalog),
            );
          }
          return;
        }
      }
      set({ status: 'ready', items: cloneSeed() });
    } catch {
      set({ status: 'ready', items: cloneSeed() });
    }
  },

  async saveSpecies(next) {
    const normalized = withStatusLabels(next);
    const items = get().items;
    const exists = items.some((item) => item.id === normalized.id);
    const nextItems = exists
      ? items.map((item) => (item.id === normalized.id ? normalized : item))
      : [...items, normalized];
    set({ status: 'ready', items: nextItems });
    await AsyncStorage.setItem(
      CATALOG_KEY,
      JSON.stringify({ version: 1, species: nextItems } satisfies PersistedCatalog),
    );
  },

  async resetCatalog() {
    const items = cloneSeed();
    set({ status: 'ready', items });
    await AsyncStorage.removeItem(CATALOG_KEY);
  },

  async deleteSpecies(id) {
    const items = get().items;
    if (items.length <= 1) {
      throw new Error('LAST_SPECIES');
    }
    const nextItems = items.filter((item) => item.id !== id);
    if (nextItems.length === items.length) return;
    set({ status: 'ready', items: nextItems });
    await AsyncStorage.setItem(
      CATALOG_KEY,
      JSON.stringify({ version: 1, species: nextItems } satisfies PersistedCatalog),
    );
  },
}));

export function nextSpeciesNumber(items: Species[]) {
  const max = items.reduce((current, item) => {
    const value = Number.parseInt(item.number, 10);
    return Number.isFinite(value) ? Math.max(current, value) : current;
  }, 0);
  return String(max + 1).padStart(2, '0');
}

export function nextSpeciesCode(items: Species[]) {
  const numbers = items.map((item) => {
    const match = item.code.match(/(\d+)\s*$/);
    return match ? Number.parseInt(match[1], 10) : 0;
  });
  const max = numbers.reduce((current, value) => Math.max(current, value), 0);
  return `MUMM-${String(max + 1).padStart(2, '0')}`;
}

export function slugifySpeciesName(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function uniqueSpeciesId(items: Species[], base: string) {
  const root = base || 'uus-liik';
  let candidate = root;
  let suffix = 2;
  while (items.some((item) => item.id === candidate)) {
    candidate = `${root}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export function isCodeTaken(items: Species[], code: string, exceptId?: string) {
  const normalized = code.trim().toUpperCase();
  return items.some(
    (item) =>
      item.id !== exceptId && item.code.toUpperCase() === normalized,
  );
}

export function catalogMaps(items: Species[]) {
  return {
    byId: Object.fromEntries(items.map((item) => [item.id, item])) as Record<
      string,
      Species
    >,
    byCode: Object.fromEntries(
      items.map((item) => [item.code.toUpperCase(), item]),
    ) as Record<string, Species>,
  };
}
