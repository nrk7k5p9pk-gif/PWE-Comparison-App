import { describe, expect, it } from 'vitest';
import { DEFAULT_SCORE_WEIGHTS } from '../engine';
import { KNOWN_BRANDS, brandStatus } from './components';
import { defaultProfile, emptyOffer } from './defaults';
import { demoOffers } from './demoOffers';
import { DEFAULT_CALC_SETTINGS, evaluateOffer, scopeShare } from './evaluate';
import { ALGARVE_INSTALLERS, INSTALLER_SUGGESTIONS } from './installers';

const today = '2026-11-28';
const profile = defaultProfile();
const [a, b, c] = demoOffers(new Date(`${today}T10:00:00Z`));
const evalOf = (o: typeof a) =>
  o ? evaluateOffer(o, profile, DEFAULT_CALC_SETTINGS, today) : null;

describe('Marken (Fachwissen Abschnitt 9)', () => {
  it('erkennt bekannte Marken unabhängig von Schreibweise', () => {
    expect(brandStatus('LONGi Solar', KNOWN_BRANDS.modules)).toBe('known');
    expect(brandStatus('ja solar', KNOWN_BRANDS.modules)).toBe('known');
    expect(brandStatus('Unbekannt GmbH', KNOWN_BRANDS.modules)).toBe('other');
    expect(brandStatus('  ', KNOWN_BRANDS.modules)).toBe('missing');
  });
});

describe('Anbieterliste (Fachwissen Abschnitt 11)', () => {
  it('enthält die neun Anbieter aus der Algarve und landesweite Anbieter', () => {
    expect(ALGARVE_INSTALLERS).toHaveLength(9);
    expect(INSTALLER_SUGGESTIONS).toContain('Tecnisul');
    expect(INSTALLER_SUGGESTIONS).toContain('EDP');
    expect(new Set(ALGARVE_INSTALLERS.map((i) => i.id)).size).toBe(9);
  });
});

describe('Bewertung der Beispiele', () => {
  it('A und C ohne Warnsignale', () => {
    expect(evalOf(a)?.flags).toEqual([]);
    expect(evalOf(c)?.flags).toEqual([]);
  });

  it('B zeigt die typischen Warnsignale', () => {
    const ids = evalOf(b)?.flags.map((f) => f.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'claimedYieldTooHigh',
        'downPaymentHigh',
        'dgegMissing',
        'installerWarrantyShort',
        'telecontagemMissing',
        'inverterWarrantyShort',
        'priceBelowMarket',
        'batteryOversized',
      ]),
    );
  });

  it('B liegt in der Gesamtbewertung hinter A und C', () => {
    const [sa, sb, sc] = [a, b, c].map((o) => evalOf(o)?.score?.total ?? 0);
    expect(sb).toBeLessThan(sa ?? 0);
    expect(sb).toBeLessThan(sc ?? 0);
  });

  it('Küstennähe ohne Salznebel-Zertifizierung trifft nur B', () => {
    const coast = { ...profile, nearCoast: true };
    expect(
      b && evaluateOffer(b, coast, DEFAULT_CALC_SETTINGS, today).flags.map((f) => f.id),
    ).toContain('saltMistMissing');
    expect(a && evaluateOffer(a, coast, DEFAULT_CALC_SETTINGS, today).flags).toEqual([]);
  });

  it('Gewichte aus dem Experten-Modus wirken', () => {
    const onlyPrice = {
      ...DEFAULT_SCORE_WEIGHTS,
      economics: 0,
      components: 0,
      warranties: 0,
      scope: 0,
      fit: 0,
    };
    const s =
      b && evaluateOffer(b, profile, { ...DEFAULT_CALC_SETTINGS, weights: onlyPrice }, today);
    // 1.065 €/kWp ohne Speicher liegt unter dem Korridor → volle Preispunkte, aber Abzüge für Warnsignale
    expect(s?.score?.weighted).toBe(100);
    expect(s?.score?.total).toBeLessThan(100);
  });
});

describe('Unvollständige Angebote', () => {
  it('ohne Kennzahlen keine Bewertung, aber Warnsignale', () => {
    const e = evaluateOffer(
      { ...emptyOffer(), vatMode: 'unknown' },
      profile,
      DEFAULT_CALC_SETTINGS,
      today,
    );
    expect(e.analysis).toBeNull();
    expect(e.score).toBeNull();
    expect(e.flags.map((f) => f.id)).toContain('vatUnknown');
  });

  it('Leistungsumfang zählt ohne Wallbox', () => {
    expect(c && scopeShare(c)).toBeCloseTo(8 / 9, 6);
  });
});

describe('Eigene Werte (Experten-Modus)', () => {
  it('ohne eigene Werte gelten die Standardwerte', async () => {
    const { mergeCalc } = await import('./evaluate');
    expect(mergeCalc()).toEqual(DEFAULT_CALC_SETTINGS);
  });

  it('eigene Werte überschreiben nur, was geändert wurde', async () => {
    const { mergeCalc, countOverrides, EMPTY_OVERRIDES } = await import('./evaluate');
    const o = {
      ...EMPTY_OVERRIDES,
      assumptions: { specificYieldKwhPerKwp: 1500 },
      shadingFactors: { light: 0.8 },
      weights: { price: 40 },
    };
    const m = mergeCalc(o);
    expect(m.assumptions.specificYieldKwhPerKwp).toBe(1500);
    expect(m.assumptions.shadingFactors).toEqual({ none: 1, light: 0.8, heavy: 0.75 });
    expect(m.weights.price).toBe(40);
    expect(m.weights.economics).toBe(DEFAULT_SCORE_WEIGHTS.economics);
    expect(countOverrides(o)).toBe(3);
  });

  it('zurückgesetzte Werte (undefined) fallen auf den Standard zurück', async () => {
    const { mergeCalc, EMPTY_OVERRIDES } = await import('./evaluate');
    const m = mergeCalc({ ...EMPTY_OVERRIDES, assumptions: { discountRate: undefined } });
    expect(m.assumptions.discountRate).toBe(DEFAULT_CALC_SETTINGS.assumptions.discountRate);
  });
});
