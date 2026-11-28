import type { ComponentType, SVGProps } from 'react';
import {
  CompareIcon,
  HomeIcon,
  HouseholdIcon,
  KnowledgeIcon,
  OffersIcon,
  SettingsIcon,
} from '../components/icons';
import type { Route } from './routes';

export interface NavItem {
  route: Route;
  labelKey: `nav.${Route}`;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

/** Hauptbereiche – erscheinen in Seitenleiste (iPad) und Tab-Leiste (Handy). */
export const MAIN_NAV: readonly NavItem[] = [
  { route: 'home', labelKey: 'nav.home', Icon: HomeIcon },
  { route: 'profile', labelKey: 'nav.profile', Icon: HouseholdIcon },
  { route: 'offers', labelKey: 'nav.offers', Icon: OffersIcon },
  { route: 'compare', labelKey: 'nav.compare', Icon: CompareIcon },
  { route: 'knowledge', labelKey: 'nav.knowledge', Icon: KnowledgeIcon },
];

/** Einstellungen: unten in der Seitenleiste bzw. oben rechts auf dem Handy. */
export const SETTINGS_NAV: NavItem = {
  route: 'settings',
  labelKey: 'nav.settings',
  Icon: SettingsIcon,
};
