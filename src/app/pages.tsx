import type { ComponentType } from 'react';
import { lazy } from 'react';
import type { PageProps } from '../App';
import { HomePage } from '../features/home/HomePage';
import type { Route } from './routes';

type Loader = () => Promise<ComponentType<PageProps>>;

/**
 * Seite, die erst bei Bedarf geladen wird. Ist sie schon geladen (z. B. durch `preloadPages`),
 * wird sie direkt angezeigt – ohne kurzes Aufblitzen des Ladezustands.
 */
function lazyPage(load: Loader) {
  let loaded: ComponentType<PageProps> | null = null;
  const preload = () =>
    load().then((component) => {
      loaded = component;
      return component;
    });
  const Lazy = lazy(() => preload().then((component) => ({ default: component })));
  function Page(props: PageProps) {
    const Component = loaded ?? Lazy;
    return <Component {...props} />;
  }
  return { Page, preload };
}

const lazyPages = {
  profile: lazyPage(() => import('../features/profile/ProfilePage').then((m) => m.ProfilePage)),
  offers: lazyPage(() => import('../features/offers/OffersPage').then((m) => m.OffersPage)),
  compare: lazyPage(() => import('../features/compare/ComparePage').then((m) => m.ComparePage)),
  knowledge: lazyPage(() =>
    import('../features/knowledge/KnowledgePage').then((m) => m.KnowledgePage),
  ),
  settings: lazyPage(() => import('../features/settings/SettingsPage').then((m) => m.SettingsPage)),
  more: lazyPage(() => import('../features/more/MorePage').then((m) => m.MorePage)),
  legal: lazyPage(() => import('../features/legal/LegalPage').then((m) => m.LegalPage)),
};

/** Startseite sofort, alle anderen Seiten bei Bedarf (kleineres Startpaket). */
export const PAGES: Readonly<Record<Route, ComponentType<PageProps>>> = {
  home: HomePage,
  profile: lazyPages.profile.Page,
  offers: lazyPages.offers.Page,
  compare: lazyPages.compare.Page,
  knowledge: lazyPages.knowledge.Page,
  settings: lazyPages.settings.Page,
  more: lazyPages.more.Page,
  legal: lazyPages.legal.Page,
};

/** Lädt alle Seiten im Voraus – nach dem Start in einer ruhigen Sekunde, damit Wechsel sofort gehen. */
export function preloadPages(): Promise<unknown> {
  return Promise.all(Object.values(lazyPages).map((p) => p.preload()));
}
