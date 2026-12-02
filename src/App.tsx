import { MotionConfig } from 'motion/react';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { PAGES } from './app/pages';
import { useApplyPreferences, useReducedMotion } from './app/usePreferences';
import { useLocation } from './app/useRoute';
import { AppShell } from './components/AppShell';
import { Onboarding } from './features/onboarding/Onboarding';
import { Narrow } from './components/Page';
import { SkeletonRows } from './components/Skeleton';
import { EASE_IOS, DURATION } from './lib/motion';

/** Seiten erhalten die weiteren Pfadteile (z. B. Angebots-ID). */
export interface PageProps {
  params: string[];
}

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
        <Suspense fallback={<PageLoading />}>
          <Page params={location.params} />
        </Suspense>
      </AppShell>
      <Onboarding />
    </MotionConfig>
  );
}

/** Ladezustand, falls eine Seite noch nicht vorgeladen ist: warmer Schimmer statt Spinner. */
function PageLoading() {
  const { t } = useTranslation();
  return (
    <Narrow>
      <div className="shimmer tablet:mb-10 mb-7 h-11 w-2/3 rounded-full" />
      <SkeletonRows label={t('common.loading')} rows={4} />
    </Narrow>
  );
}
