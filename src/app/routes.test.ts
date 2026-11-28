import { describe, expect, it } from 'vitest';
import { hrefFor, routeFromHash } from './routes';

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

  it('erzeugt Links', () => {
    expect(hrefFor('home')).toBe('#/');
    expect(hrefFor('knowledge')).toBe('#/knowledge');
  });
});
