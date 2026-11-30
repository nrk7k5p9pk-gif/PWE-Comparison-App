export const ROUTES = [
  'home',
  'profile',
  'offers',
  'compare',
  'more',
  'knowledge',
  'settings',
  'legal',
] as const;
export type Route = (typeof ROUTES)[number];

/** Aktuelle Adresse: Hauptbereich + weitere Pfadteile (z. B. #/offers/abc/edit → offers, [abc, edit]). */
export interface AppLocation {
  route: Route;
  params: string[];
  /** Normalisierter Pfad, z. B. „offers/abc/edit“ – dient als Schlüssel für Seitenübergänge. */
  path: string;
}

/** Hash-Routing (#/offers), damit Unterseiten auf GitHub Pages und offline funktionieren. */
export function parseHash(hash: string): AppLocation {
  const parts =
    hash
      .replace(/^#\/?/, '')
      .split('?')[0]
      ?.split('/')
      .filter(Boolean)
      .map((p) => decodeURIComponent(p)) ?? [];
  const [name = '', ...params] = parts;
  if (!(ROUTES as readonly string[]).includes(name))
    return { route: 'home', params: [], path: 'home' };
  const route = name as Route;
  return { route, params, path: [route, ...params].join('/') };
}

export function routeFromHash(hash: string): Route {
  return parseHash(hash).route;
}

export function hrefFor(route: Route, ...params: string[]): string {
  if (route === 'home') return '#/';
  return `#/${[route, ...params.map(encodeURIComponent)].join('/')}`;
}

/** Navigiert per Hash (für Aktionen nach dem Speichern o. Ä.). */
export function navigate(route: Route, ...params: string[]): void {
  window.location.hash = hrefFor(route, ...params);
}

/**
 * Richtung eines Seitenwechsels: +1 vorwärts (weiter rechts in der Navigation oder tiefer),
 * −1 zurück, 0 unverändert.
 */
export function navigationDirection(from: AppLocation, to: AppLocation): number {
  if (from.path === to.path) return 0;
  if (from.route === to.route) return Math.sign(to.params.length - from.params.length) || 1;
  return Math.sign(ROUTES.indexOf(to.route) - ROUTES.indexOf(from.route));
}
