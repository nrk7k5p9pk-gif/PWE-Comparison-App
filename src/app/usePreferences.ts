import { useEffect } from 'react';
import { initI18n } from '../i18n';
import type { Language } from '../i18n/languages';
import { detectLanguage } from '../i18n/languages';
import { useMediaQuery } from '../lib/useMediaQuery';
import { useSettings } from '../store/settings';

export function resolveLanguage(preference: Language | 'system'): Language {
  return preference === 'system' ? detectLanguage(navigator.languages) : preference;
}

/** Aktive Sprache (aus Einstellung oder Gerätesprache). */
export function useLanguage(): Language {
  return resolveLanguage(useSettings((s) => s.language));
}

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Systemeinstellung „Bewegung reduzieren“. */
export function useSystemReducedMotion(): boolean {
  return useMediaQuery(REDUCED_MOTION_QUERY);
}

/** Animationen reduzieren, wenn der Schalter in der App an ist ODER das Gerät es verlangt. */
export function useReducedMotion(): boolean {
  const setting = useSettings((s) => s.reduceMotion);
  const system = useSystemReducedMotion();
  return setting || system;
}

/** Gleiche Entscheidung ohne React (für den Start vor dem ersten Rendern). */
export function isReducedMotionAtBoot(): boolean {
  return useSettings.getState().reduceMotion || window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Ob gerade der Dunkelmodus aktiv ist (Einstellung oder System). */
export function useIsDark(): boolean {
  const theme = useSettings((s) => s.theme);
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  return theme === 'dark' || (theme === 'system' && systemDark);
}

/** Wendet Sprache und Hell/Dunkel-Modus auf das Dokument an. */
export function useApplyPreferences(): void {
  const language = useLanguage();
  const theme = useSettings((s) => s.theme);
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  const dark = theme === 'dark' || (theme === 'system' && systemDark);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    initI18n(language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#06111d' : '#f1f4f8');
  }, [dark]);

  useEffect(() => {
    // CSS-Effekte (Press, Hover-Bewegungen) richten sich nach diesem Attribut.
    document.documentElement.toggleAttribute('data-reduce-motion', reducedMotion);
  }, [reducedMotion]);
}
