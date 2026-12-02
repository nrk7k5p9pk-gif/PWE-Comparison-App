import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { MotionGlobalConfig } from 'motion/react';
import { afterEach, beforeEach } from 'vitest';
import { preloadPages } from '../app/pages';
import { useSettings } from '../store/settings';

// Animationen in Tests sofort abschließen.
MotionGlobalConfig.skipAnimations = true;

// jsdom kennt kein matchMedia – einfache Attrappe (keine Media Query trifft zu = Handy-Breite, hell).
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// jsdom kennt weder ResizeObserver noch IntersectionObserver – leere Attrappen genügen.
class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
window.ResizeObserver ??= NoopObserver as unknown as typeof ResizeObserver;
window.IntersectionObserver ??= NoopObserver as unknown as typeof IntersectionObserver;

// jsdom kennt keinen ResizeObserver (Recharts' ResponsiveContainer braucht ihn).
if (!('ResizeObserver' in window)) {
  (window as unknown as { ResizeObserver: unknown }).ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// jsdom implementiert scrollTo nicht.
window.scrollTo = () => undefined;

// Die kurze Einführung würde sonst in jedem App-Test erscheinen; eigene Tests schalten sie ein.
beforeEach(() => {
  useSettings.setState({ onboardingSeen: true });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  window.location.hash = '';
});

// Seiten werden in der App bei Bedarf geladen; in Tests sofort verfügbar machen.
await preloadPages();
