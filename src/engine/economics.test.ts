import { describe, expect, it } from 'vitest';
import type { Assumptions } from './assumptions';
import { DEFAULT_ASSUMPTIONS } from './assumptions';
import { calculateEconomics } from './economics';

// Vereinfachte Annahmen, damit sich die Ergebnisse von Hand nachrechnen lassen.
const flat: Assumptions = {
  ...DEFAULT_ASSUMPTIONS,
  moduleDegradationPerYear: 0,
  electricityPriceIncreasePerYear: 0,
  maintenanceCostEurPerYear: 0,
  inverterReplacementCostEur: 0,
  discountRate: 0,
};

// Pro Jahr: Eigenverbrauch 2.800 kWh × 0,21 € = 588 €; Einspeisung 5.200 kWh × 0,03 € = 156 €
const input = {
  investmentGrossEur: 10000,
  firstYearProductionKwh: 8000,
  consumptionKwh: 7000,
  daytimeShare: 0.4,
  batteryUsableKwh: 0,
  electricityPriceEurPerKwh: 0.21,
  feedInTariffEurPerKwh: 0.03,
};

describe('Wirtschaftlichkeit', () => {
  it('Ersparnis und Einspeiseerlös im ersten Jahr', () => {
    const r = calculateEconomics(input, flat);
    expect(r.firstYearSavingsEur).toBeCloseTo(588, 6);
    expect(r.firstYearFeedInRevenueEur).toBeCloseTo(156, 6);
    expect(r.years).toHaveLength(25);
  });

  it('Amortisation 10.000 € / 744 € = 13,44 Jahre', () => {
    expect(calculateEconomics(input, flat).paybackYears).toBeCloseTo(10000 / 744, 6);
  });

  it('Gewinn nach 20 und 25 Jahren', () => {
    const r = calculateEconomics(input, flat);
    expect(r.profitAfter20YearsEur).toBeCloseTo(744 * 20 - 10000, 6);
    expect(r.profitAfter25YearsEur).toBeCloseTo(744 * 25 - 10000, 6);
  });

  it('Kapitalwert ohne Abzinsung entspricht dem Gewinn nach 25 Jahren', () => {
    const r = calculateEconomics(input, flat);
    expect(r.netPresentValueEur).toBeCloseTo(8600, 6);
  });

  it('Stromgestehungskosten ohne Abzinsung: 10.000 € / (8.000 kWh × 25) = 0,05 €/kWh', () => {
    expect(calculateEconomics(input, flat).lcoeEurPerKwh).toBeCloseTo(0.05, 10);
  });

  it('Abzinsung erhöht die Stromgestehungskosten', () => {
    const r = calculateEconomics(input, { ...flat, discountRate: 0.03 });
    expect(r.lcoeEurPerKwh).toBeGreaterThan(0.05);
  });

  it('berücksichtigt Wartung und Wechselrichter-Tausch im Jahr 15', () => {
    const r = calculateEconomics(input, {
      ...flat,
      maintenanceCostEurPerYear: 100,
      inverterReplacementYear: 15,
      inverterReplacementCostEur: 1500,
    });
    // 644 €/Jahr; Jahr 15: 644 − 1.500 = −856 €
    expect(r.years[14]?.netCashflowEur).toBeCloseTo(-856, 6);
    // kumuliert nach 17 Jahren: −10.000 + 644 × 17 − 1.500 = −552 → Amortisation 17 + 552/644
    expect(r.paybackYears).toBeCloseTo(17 + 552 / 644, 6);
  });

  it('Strompreissteigerung erhöht die Ersparnis jedes Jahr', () => {
    const r = calculateEconomics(input, { ...flat, electricityPriceIncreasePerYear: 0.02 });
    expect(r.years[1]?.savingsEur).toBeCloseTo(588 * 1.02, 6);
  });

  it('meldet keine Amortisation, wenn sie nicht im Zeitraum liegt', () => {
    const r = calculateEconomics({ ...input, investmentGrossEur: 50000 }, flat);
    expect(r.paybackYears).toBeNull();
    expect(r.profitAfter25YearsEur).toBeLessThan(0);
  });

  it('liefert keine 25-Jahres-Werte bei kürzerem Zeitraum', () => {
    const r = calculateEconomics(input, { ...flat, analysisYears: 20 });
    expect(r.profitAfter20YearsEur).not.toBeNull();
    expect(r.profitAfter25YearsEur).toBeNull();
  });
});
