import type { ComponentType } from 'react';
import type { Route } from './app/routes';
import { useApplyPreferences } from './app/usePreferences';
import { useRoute } from './app/useRoute';
import { AppShell } from './components/AppShell';
import { ComparePage } from './features/compare/ComparePage';
import { HomePage } from './features/home/HomePage';
import { KnowledgePage } from './features/knowledge/KnowledgePage';
import { OffersPage } from './features/offers/OffersPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { SettingsPage } from './features/settings/SettingsPage';

const PAGES: Readonly<Record<Route, ComponentType>> = {
  home: HomePage,
  profile: ProfilePage,
  offers: OffersPage,
  compare: ComparePage,
  knowledge: KnowledgePage,
  settings: SettingsPage,
};

export function App() {
  useApplyPreferences();
  const route = useRoute();
  const Page = PAGES[route];
  return (
    <AppShell route={route}>
      <Page />
    </AppShell>
  );
}
