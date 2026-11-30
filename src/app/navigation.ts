import type { ComponentType, SVGProps } from 'react';
import { CompareIcon, HomeIcon, MoreIcon, OffersIcon } from '../components/icons';
import type { Route } from './routes';

export interface NavItem {
  route: Route;
  labelKey: `nav.${Route}`;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

/**
 * Nur vier Hauptbereiche – in Seitenleiste (iPad) und Tab-Leiste (Handy).
 * Haushalt erreicht man über „Start“, Wissen, Einstellungen und Rechtliches über „Mehr“.
 */
export const MAIN_NAV: readonly NavItem[] = [
  { route: 'home', labelKey: 'nav.home', Icon: HomeIcon },
  { route: 'offers', labelKey: 'nav.offers', Icon: OffersIcon },
  { route: 'compare', labelKey: 'nav.compare', Icon: CompareIcon },
  { route: 'more', labelKey: 'nav.more', Icon: MoreIcon },
];

/** Welcher Eintrag der Navigation für eine Seite markiert ist. */
export function navRouteFor(route: Route): Route {
  switch (route) {
    case 'profile':
      return 'home';
    case 'knowledge':
    case 'settings':
    case 'legal':
      return 'more';
    default:
      return route;
  }
}
