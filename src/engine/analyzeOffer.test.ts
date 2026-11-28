import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ANNUAL_CONSUMPTION_KWH,
  DEFAULT_DAYTIME_SHARE,
  DEFAULT_ELECTRICITY_PRICE_EUR_PER_KWH,
  DEFAULT_FEED_IN_TARIFF_EUR_PER_KWH,
} from './assumptions';
import type { HouseholdInput, OfferInput } from './analyzeOffer';
import { analyzeOffer } from './analyzeOffer';

const household: HouseholdInput = {
  annualConsumptionKwh: DEFAULT_ANNUAL_CONSUMPTION_KWH,
  electricityPriceEurPerKwh: DEFAULT_ELECTRICITY_PRICE_EUR_PER_KWH,
  daytimeShare: DEFAULT_DAYTIME_SHARE,
  roofOrientation: 'south',
  shading: 'none',
  feedInTariffEurPerKwh: DEFAULT_FEED_IN_TARIFF_EUR_PER_KWH,
};

// Gleiche Anlage (12 × 450 W = 5,4 kWp, 10 kWh Speicher), unterschiedlich angegebene Preise
const offerNet: OfferInput = {
  price: 14800,
  vatMode: 'excluded',
  modulePowerW: 450,
  moduleCount: 12,
  batteryUsableKwh: 10,
  claimedAnnualProductionKwh: 9500,
};
const offerGross: OfferInput = { ...offerNet, price: 17000, vatMode: 'included' };

describe('analyzeOffer', () => {
  it('rechnet mit dem Bruttopreis', () => {
    expect(analyzeOffer(offerNet, household).grossPriceEur).toBe(18204);
    expect(analyzeOffer(offerGross, household).grossPriceEur).toBe(17000);
  });

  it('berechnet Größe, Produktion und Preis pro kWp', () => {
    const a = analyzeOffer(offerGross, household);
    expect(a.sizeKwp).toBeCloseTo(5.4, 10);
    expect(a.expectedAnnualProductionKwh).toBeCloseTo(8640, 6);
    expect(a.pricePerKwpEur).toBeCloseTo(17000 / 5.4, 6);
    expect(a.pricePerKwpExcludingBatteryEur?.estimated).toBe(true);
    expect(a.pricePerKwpExcludingBatteryEur?.value).toBeCloseTo((17000 - 6410) / 5.4, 6);
    expect(a.pricePerUsableBatteryKwhEur?.value).toBeCloseTo(641, 6);
  });

  it('berechnet den spezifischen Ertrag der Anbieterangabe', () => {
    expect(analyzeOffer(offerGross, household).claimedSpecificYieldKwhPerKwp).toBeCloseTo(
      9500 / 5.4,
      6,
    );
  });

  it('das netto angegebene Angebot ist wirtschaftlich schlechter', () => {
    const net = analyzeOffer(offerNet, household).economics;
    const gross = analyzeOffer(offerGross, household).economics;
    expect(net.profitAfter25YearsEur).not.toBeNull();
    expect(gross.profitAfter25YearsEur).not.toBeNull();
    expect(net.profitAfter25YearsEur ?? 0).toBeLessThan(gross.profitAfter25YearsEur ?? 0);
    expect(net.paybackYears ?? Infinity).toBeGreaterThan(gross.paybackYears ?? Infinity);
  });

  it('liefert endliche Kennzahlen mit den Standardannahmen', () => {
    const a = analyzeOffer(offerGross, household);
    expect(a.firstYearFlows.autarkyRate).toBeGreaterThan(0);
    expect(a.firstYearFlows.autarkyRate).toBeLessThanOrEqual(1);
    expect(Number.isFinite(a.economics.netPresentValueEur)).toBe(true);
    expect(a.economics.lcoeEurPerKwh).toBeGreaterThan(0);
  });
});
