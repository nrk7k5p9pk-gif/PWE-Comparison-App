import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Language } from '../i18n/languages';

export type ThemePreference = 'system' | 'light' | 'dark';
export type LanguagePreference = Language | 'system';

interface SettingsState {
  language: LanguagePreference;
  theme: ThemePreference;
  /** Seitenleiste im iPad-Hochformat (700–1100 px) eingeklappt. */
  sidebarCollapsed: boolean;
  /** Schalter „Animationen reduzieren“ (zusätzlich zur Systemeinstellung). */
  reduceMotion: boolean;
  setLanguage: (language: LanguagePreference) => void;
  setTheme: (theme: ThemePreference) => void;
  toggleSidebar: () => void;
  setReduceMotion: (reduceMotion: boolean) => void;
}

/** Schlüssel im lokalen Speicher – auch vom Inline-Skript in index.html gelesen (Theme ohne Flackern). */
export const SETTINGS_STORAGE_KEY = 'solarcheck-settings';

/**
 * Kleine UI-Einstellungen (Sprache, Darstellung). Sie liegen im localStorage, weil sie beim Start
 * synchron verfügbar sein müssen. Fachdaten (Profil, Angebote) kommen später in IndexedDB.
 */
export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'system',
      theme: 'system',
      sidebarCollapsed: false,
      reduceMotion: false,
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setReduceMotion: (reduceMotion) => set({ reduceMotion }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ language, theme, sidebarCollapsed }) => ({
        language,
        theme,
        sidebarCollapsed,
      }),
    },
  ),
);
