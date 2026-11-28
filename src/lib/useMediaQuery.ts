import { useCallback, useSyncExternalStore } from 'react';

/** Reagiert live auf Media Queries (z. B. beim Drehen des iPads oder in Split View). */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Breakpoints laut CLAUDE.md 5.1 (Fensterbreite, nicht Gerät). */
export const BREAKPOINTS = {
  /** ab hier iPad-Layout mit Seitenleiste */
  tablet: 700,
  /** ab hier feste, immer ausgeklappte Seitenleiste */
  desktop: 1100,
} as const;
