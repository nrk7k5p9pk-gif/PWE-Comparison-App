import { useMemo, useSyncExternalStore } from 'react';
import type { AppLocation, Route } from './routes';
import { parseHash } from './routes';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** Aktuelle Adresse (reagiert auf Hash-Wechsel). */
export function useLocation(): AppLocation {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => '',
  );
  return useMemo(() => parseHash(hash), [hash]);
}

export function useRoute(): Route {
  return useLocation().route;
}
