import { describe, expect, it } from 'vitest';
import { estimateAnnualConsumptionFromMonthlyBill } from './consumption';

describe('Verbrauch aus Monatsbetrag schätzen', () => {
  it('122,50 € pro Monat bei 0,21 €/kWh ≈ 7.000 kWh im Jahr', () => {
    expect(estimateAnnualConsumptionFromMonthlyBill(122.5, 0.21)).toBe(7000);
  });

  it('rundet auf 10 kWh', () => {
    expect(estimateAnnualConsumptionFromMonthlyBill(100, 0.21)).toBe(5710);
  });

  it('ohne Strompreis keine Schätzung', () => {
    expect(estimateAnnualConsumptionFromMonthlyBill(100, 0)).toBeNull();
  });

  it('lehnt negative Werte ab', () => {
    expect(() => estimateAnnualConsumptionFromMonthlyBill(-1, 0.21)).toThrow(RangeError);
  });
});
