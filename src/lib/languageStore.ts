import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export type AppLanguage = 'et' | 'en';
export const DEFAULT_APP_LANGUAGE: AppLanguage = 'et';
export const LANGUAGE_KEY = 'mummud.language.v1';
const GAME_SAVE_KEY = 'bug-snack-bar.save.v1';

type LanguageState = {
  language: AppLanguage;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setLanguage: (language: AppLanguage) => Promise<void>;
};

export const useLanguageStore = create<LanguageState>((set, get) => ({
  language: DEFAULT_APP_LANGUAGE,
  hydrated: false,

  async hydrate() {
    if (get().hydrated) return;
    let language: AppLanguage = DEFAULT_APP_LANGUAGE;
    let migrated = false;
    try {
      const raw = await AsyncStorage.getItem(LANGUAGE_KEY);
      if (raw === 'et' || raw === 'en') {
        language = raw;
      } else {
        // Adopt the choice made in the game before the app-wide setting existed,
        // then persist it under the new key so later game saves cannot lose it.
        const gameSave = await AsyncStorage.getItem(GAME_SAVE_KEY);
        if (gameSave) {
          migrated = true;
          const parsed = JSON.parse(gameSave) as { language?: unknown };
          if (parsed.language === 'en') language = 'en';
        }
      }
    } catch {
      language = DEFAULT_APP_LANGUAGE;
    }
    set({ language, hydrated: true });
    if (migrated) {
      try {
        await AsyncStorage.setItem(LANGUAGE_KEY, language);
      } catch {
        // The in-memory language still works if storage is unavailable.
      }
    }
  },

  async setLanguage(language) {
    set({ language });
    try {
      await AsyncStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      // The in-memory language still works if storage is unavailable.
    }
  },
}));
