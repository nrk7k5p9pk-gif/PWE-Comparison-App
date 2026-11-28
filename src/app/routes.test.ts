import { describe, expect, it } from 'vitest';
import { hrefFor, navigationDirection, parseHash, routeFromHash } from './routes';

describe('Hash-Routing', () => {
  it('erkennt bekannte Seiten', () => {
    expect(routeFromHash('#/offers')).toBe('offers');
    expect(routeFromHash('#/compare?x=1')).toBe('compare');
    expect(routeFromHash('#/settings/')).toBe('settings');
  });

  it('fällt auf die Übersicht zurück', () => {
    expect(routeFromHash('')).toBe('home');
    expect(routeFromHash('#/')).toBe('home');
    expect(routeFromHash('#/unbekannt')).toBe('home');
  });

  it('liest Unterseiten', () => {
    expect(parseHash('#/offers/abc-1/edit')).toEqual({
      route: 'offers',
      params: ['abc-1', 'edit'],
      path: 'offers/abc-1/edit',
    });
    expect(parseHash('#/offers/new').params).toEqual(['new']);
  });

  it('erzeugt Links', () => {
    expect(hrefFor('home')).toBe('#/');
    expect(hrefFor('knowledge')).toBe('#/knowledge');
    expect(hrefFor('offers', 'a b', 'edit')).toBe('#/offers/a%20b/edit');
    expect(parseHash(hrefFor('offers', 'a b')).params).toEqual(['a b']);
  });

  it('bestimmt die Richtung des Seitenwechsels', () => {
    const p = (h: string) => parseHash(h);
    expect(navigationDirection(p('#/'), p('#/offers'))).toBe(1);
    expect(navigationDirection(p('#/compare'), p('#/profile'))).toBe(-1);
    expect(navigationDirection(p('#/offers'), p('#/offers/x'))).toBe(1);
    expect(navigationDirection(p('#/offers/x/edit'), p('#/offers/x'))).toBe(-1);
    expect(navigationDirection(p('#/offers'), p('#/offers'))).toBe(0);
  });
});
