import { MotionConfig } from 'motion/react';
import type { ComponentType } from 'react';
import type { Route } from './app/routes';
import { useApplyPreferences, useReducedMotion } from './app/usePreferences';
import { useLocation } from './app/useRoute';
import { AppShell } from './components/AppShell';
import { ComparePage } from './features/compare/ComparePage';
import { HomePage } from './features/home/HomePage';
import { KnowledgePage } from './features/knowledge/KnowledgePage';
import { OffersPage } from './features/offers/OffersPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { SettingsPage } from './features/settings/SettingsPage';
import { EASE_IOS, DURATION } from './lib/motion';

/** Seiten erhalten die weiteren Pfadteile (z. B. Angebots-ID). */
export interface PageProps {
  params: string[];
}

const PAGES: Readonly<Record<Route, ComponentType<PageProps>>> = {
  home: HomePage,
  profile: ProfilePage,
  offers: OffersPage,
  compare: ComparePage,
  knowledge: KnowledgePage,
  settings: SettingsPage,
};

export function App() {
  useApplyPreferences();
  const reducedMotion = useReducedMotion();
  const location = useLocation();
  const Page = PAGES[location.route];
  return (
    // Reduziert: Motion lässt Bewegungen weg und behält nur Überblendungen.
    <MotionConfig
      reducedMotion={reducedMotion ? 'always' : 'never'}
      transition={{ duration: DURATION.base, ease: EASE_IOS }}
    >
      <AppShell location={location}>
        <Page params={location.params} />
      </AppShell>
    </MotionConfig>
  );
}
