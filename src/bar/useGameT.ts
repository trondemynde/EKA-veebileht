import { tr, type GameLanguage } from './i18n';
import { useLanguageStore } from '../lib/languageStore';

export type Translate = (
  source: string,
  vars?: Record<string, string | number>,
) => string;

export function useGameT(): { language: GameLanguage; t: Translate } {
  const language = useLanguageStore((state) => state.language);
  return {
    language,
    t: (source, vars) => tr(language, source, vars),
  };
}
