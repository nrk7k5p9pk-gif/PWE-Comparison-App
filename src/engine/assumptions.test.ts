import { describe, expect, it } from 'vitest';
import * as A from './assumptions';

// Sichert die Standardwerte aus docs/fachwissen-algarve.md gegen versehentliche Änderungen ab.
describe('Standardwerte aus dem Fachwissen', () => {
  it('Steuern, Strom, Einspeisung', () => {
    expect(A.DEFAULT_VAT_RATE).toBe(0.23);
    expect(A.DEFAULT_ELECTRICITY_PRICE_EUR_PER_KWH).toBe(0.21);
    expect(A.DEFAULT_FEED_IN_TARIFF_EUR_PER_KWH).toBe(0.03);
    expect(A.DEFAULT_ELECTRICITY_PRICE_INCREASE_PER_YEAR).toBe(0.02);
  });

  it('Ertrag und Faktoren', () => {
    expect(A.DEFAULT_SPECIFIC_YIELD_KWH_PER_KWP).toBe(1600);
    expect(A.SPECIFIC_YIELD_CORRIDOR_KWH_PER_KWP).toEqual({ min: 1400, max: 1700 });
    expect(A.CLAIMED_YIELD_RED_FLAG_KWH_PER_KWP).toBe(1850);
    expect(A.ORIENTATION_FACTORS).toEqual({
      south: 1,
      southeastSouthwest: 0.95,
      eastWest: 0.85,
      flat: 0.92,
    });
    expect(A.SHADING_FACTORS).toEqual({ none: 1, light: 0.9, heavy: 0.75 });
    expect(A.DEFAULT_MODULE_DEGRADATION_PER_YEAR).toBe(0.004);
  });

  it('Speicher, Markt, Wartung', () => {
    expect(A.DEFAULT_BATTERY_EFFICIENCY).toBe(0.9);
    expect(A.DEFAULT_BATTERY_FULL_CYCLES_PER_YEAR).toBe(280);
    expect(A.MARKET_PRICE_CORRIDOR_EUR_PER_KWP).toEqual({ min: 1300, max: 2000 });
    expect(A.DEFAULT_MAINTENANCE_COST_EUR_PER_YEAR).toBe(100);
  });

  it('Voreinstellungen für den Tagesanteil liegen zwischen 0 und 1', () => {
    for (const share of Object.values(A.DAYTIME_SHARE_PRESETS)) {
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThan(1);
    }
  });
});
