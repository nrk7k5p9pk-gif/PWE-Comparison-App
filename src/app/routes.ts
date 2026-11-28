export const ROUTES = ['home', 'profile', 'offers', 'compare', 'knowledge', 'settings'] as const;
export type Route = (typeof ROUTES)[number];

/** Hash-Routing (#/offers), damit Unterseiten auf GitHub Pages und offline funktionieren. */
export function routeFromHash(hash: string): Route {
  const name = hash.replace(/^#\/?/, '').split(/[/?]/)[0] ?? '';
  return (ROUTES as readonly string[]).includes(name) ? (name as Route) : 'home';
}

export function hrefFor(route: Route): string {
  return route === 'home' ? '#/' : `#/${route}`;
}
