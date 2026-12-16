import { useMemo } from 'react';
import { localizeSpecies } from '../data/speciesEn';
import { useSpeciesCatalog } from './speciesCatalog';
import { useLanguageStore } from './languageStore';

/** Catalog items with English content applied when the app language is English. */
export function useLocalizedCatalog() {
  const items = useSpeciesCatalog((state) => state.items);
  const language = useLanguageStore((state) => state.language);
  return useMemo(
    () => items.map((item) => localizeSpecies(language, item)),
    [items, language],
  );
}
