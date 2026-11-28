import { describe, expect, it } from 'vitest';
import { DEFAULT_RED_FLAG_THRESHOLDS, DEFAULT_SCORE_WEIGHTS } from './assumptions';
import type { ScoreInput } from './scoring';
import {
  categoryPoints,
  economicsPoints,
  pricePoints,
  scoreBand,
  scoreOffer,
  warrantyPoints,
} from './scoring';

const strong: ScoreInput = {
  pricePerKwpExcludingBatteryEur: 1300,
  paybackYears: 6,
  moduleBrand: 'known',
  inverterBrand: 'known',
  batteryBrand: null,
  warranties: {
    moduleProductYears: 25,
    modulePerformanceYears: 30,
    inverterYears: 10,
    batteryYears: null,
    installerYears: 5,
  },
  scopeShare: 1,
  autarkyRate: 1,
  selfConsumptionRate: 1,
  batteryOversized: false,
  redFlags: { high: 0, medium: 0 },
};

describe('Bewertung: Skalen', () => {
  it('Preis: Korridor 1.300 € = 100, 2.000 € = 50, 2.700 € = 0', () => {
    expect(pricePoints(1300, DEFAULT_RED_FLAG_THRESHOLDS)).toBe(100);
    expect(pricePoints(1000, DEFAULT_RED_FLAG_THRESHOLDS)).toBe(100);
    expect(pricePoints(2000, DEFAULT_RED_FLAG_THRESHOLDS)).toBe(50);
    expect(pricePoints(2700, DEFAULT_RED_FLAG_THRESHOLDS)).toBe(0);
  });

  it('Wirtschaftlichkeit: Amortisation 6 Jahre = 100, 13 = 50, 20+ = 0, nie = 0', () => {
    expect(economicsPoints(6)).toBe(100);
    expect(economicsPoints(13)).toBe(50);
    expect(economicsPoints(25)).toBe(0);
    expect(economicsPoints(null)).toBe(0);
  });

  it('Garantien: Richtwerte aus dem Fachwissen', () => {
    expect(warrantyPoints(25, 12, 25)).toBe(100);
    expect(warrantyPoints(12, 12, 25)).toBe(70);
    expect(warrantyPoints(6, 12, 25)).toBe(35);
    expect(warrantyPoints(10, 10)).toBe(100);
    expect(warrantyPoints(null, 2)).toBe(0);
  });

  it('Ampelgrenzen', () => {
    expect(scoreBand(75)).toBe('good');
    expect(scoreBand(74)).toBe('warn');
    expect(scoreBand(50)).toBe('warn');
    expect(scoreBand(49)).toBe('bad');
  });
});

describe('Bewertung: gesamt', () => {
  it('ein in allem starkes Angebot bekommt 100', () => {
    expect(scoreOffer(strong)).toMatchObject({ weighted: 100, penalty: 0 });
    expect(scoreOffer(strong)).toMatchObject({
      total: 100,
      band: 'good',
      categories: {
        price: 100,
        economics: 100,
        components: 100,
        warranties: 100,
        scope: 100,
        fit: 100,
      },
    });
  });

  it('Komponenten: bekannte Marke 100, andere 60, ohne Angabe 30', () => {
    const c = categoryPoints({ ...strong, moduleBrand: 'other', inverterBrand: 'missing' });
    expect(c.components).toBe(45);
  });

  it('zu großer Speicher senkt die Passung', () => {
    const c = categoryPoints({
      ...strong,
      autarkyRate: 0.8,
      selfConsumptionRate: 0.6,
      batteryOversized: true,
    });
    expect(c.fit).toBeCloseTo(56, 6);
  });

  it('gewichteter Durchschnitt mit normierten Gewichten', () => {
    const input = { ...strong, paybackYears: 20 }; // Wirtschaftlichkeit 0
    const total = scoreOffer(input).total;
    const w = DEFAULT_SCORE_WEIGHTS;
    const sum = Object.values(w).reduce((a, b) => a + b, 0);
    expect(total).toBe(Math.round((100 * (sum - w.economics)) / sum));
  });

  it('Gewichte sind änderbar; Gewicht 0 schaltet eine Kategorie ab', () => {
    const input = { ...strong, paybackYears: 20 };
    const onlyEconomics = {
      price: 0,
      economics: 1,
      components: 0,
      warranties: 0,
      scope: 0,
      fit: 0,
    };
    expect(scoreOffer(input, onlyEconomics).total).toBe(0);
    const noEconomics = { ...DEFAULT_SCORE_WEIGHTS, economics: 0 };
    expect(scoreOffer(input, noEconomics).total).toBe(100);
  });
});

describe('Bewertung: Warnsignale', () => {
  it('jedes Warnsignal kostet Punkte (6 wichtig, 3 weiteres)', () => {
    const r = scoreOffer({ ...strong, redFlags: { high: 2, medium: 1 } });
    expect(r.penalty).toBe(15);
    expect(r.total).toBe(85);
    expect(r.weighted).toBe(100);
  });

  it('nie unter 0', () => {
    expect(
      scoreOffer({ ...strong, paybackYears: null, redFlags: { high: 20, medium: 0 } }).total,
    ).toBe(0);
  });
});
