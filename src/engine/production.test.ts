import { describe, expect, it } from 'vitest';
import { DEFAULT_ASSUMPTIONS } from './assumptions';
import { expectedAnnualProductionKwh, productionInYearKwh, specificYield } from './production';

describe('Erwartete Jahresproduktion', () => {
  it('5 kWp, Süd, ohne Verschattung: 5 × 1.600 = 8.000 kWh', () => {
    expect(expectedAnnualProductionKwh(5, 'south', 'none')).toBe(8000);
  });

  it('berücksichtigt Ausrichtung und Verschattung: 5 × 1.600 × 0,85 × 0,90 = 6.120 kWh', () => {
    expect(expectedAnnualProductionKwh(5, 'eastWest', 'light')).toBeCloseTo(6120, 6);
  });

  it('nutzt geänderte Annahmen', () => {
    const assumptions = { ...DEFAULT_ASSUMPTIONS, specificYieldKwhPerKwp: 1400 };
    expect(expectedAnnualProductionKwh(5, 'south', 'none', assumptions)).toBe(7000);
  });

  it('berücksichtigt die Degradation pro Jahr', () => {
    expect(productionInYearKwh(8000, 1, 0.004)).toBe(8000);
    expect(productionInYearKwh(8000, 2, 0.004)).toBeCloseTo(7968, 6);
  });

  it('berechnet den spezifischen Ertrag einer Anbieterangabe', () => {
    expect(specificYield(9500, 5)).toBe(1900);
    expect(specificYield(9500, 0)).toBeNull();
  });
});
