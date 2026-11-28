import { describe, expect, it } from 'vitest';
import type { RedFlagInput } from './redFlags';
import { findRedFlags, usefulBatteryKwh } from './redFlags';

/** Ein unauffälliges Angebot: löst keine Regel aus. */
const clean: RedFlagInput = {
  vatMode: 'included',
  pricePerKwpExcludingBatteryEur: 1600,
  sizeKwp: 6,
  claimedSpecificYieldKwhPerKwp: 1600,
  downPaymentShare: 0.2,
  scope: { dgegRegistration: true, telecontagem: true },
  installerWarrantyYears: 5,
  inverterWarrantyYears: 10,
  nearCoast: true,
  saltMistCertified: true,
  validUntil: '2026-12-31',
  today: '2026-11-28',
  batteryUsableKwh: 10,
  annualSurplusKwh: 6000,
  annualNightConsumptionKwh: 4200,
};

const ids = (patch: Partial<RedFlagInput>) => findRedFlags({ ...clean, ...patch }).map((f) => f.id);

describe('Warnsignale', () => {
  it('unauffälliges Angebot hat keine Warnsignale', () => {
    expect(findRedFlags(clean)).toEqual([]);
  });

  it('Preis ohne Angabe zur IVA', () => {
    expect(ids({ vatMode: 'unknown' })).toEqual(['vatUnknown']);
    expect(ids({ vatMode: 'excluded' })).toEqual([]);
  });

  it('abgelaufenes Angebot', () => {
    expect(ids({ validUntil: '2026-11-27' })).toEqual(['expired']);
    expect(ids({ validUntil: '2026-11-28' })).toEqual([]);
    expect(ids({ validUntil: null })).toEqual([]);
  });

  it('Ertragsangabe über 1.850 kWh/kWp (Fachwissen)', () => {
    expect(ids({ claimedSpecificYieldKwhPerKwp: 1875 })).toEqual(['claimedYieldTooHigh']);
    expect(ids({ claimedSpecificYieldKwhPerKwp: 1850 })).toEqual([]);
  });

  it('€/kWp außerhalb des Marktkorridors 1.300–2.000 €', () => {
    expect(ids({ pricePerKwpExcludingBatteryEur: 2100 })).toEqual(['priceAboveMarket']);
    expect(ids({ pricePerKwpExcludingBatteryEur: 1065 })).toEqual(['priceBelowMarket']);
    expect(ids({ pricePerKwpExcludingBatteryEur: 2000 })).toEqual([]);
  });

  it('Anzahlung über 30 %', () => {
    expect(ids({ downPaymentShare: 0.5 })).toEqual(['downPaymentHigh']);
    expect(ids({ downPaymentShare: 0.3 })).toEqual([]);
  });

  it('DGEG-Anmeldung und Telecontagem (ab 4 kW) nicht im Leistungsumfang', () => {
    expect(ids({ scope: { dgegRegistration: false, telecontagem: true } })).toEqual([
      'dgegMissing',
    ]);
    expect(ids({ scope: { dgegRegistration: true, telecontagem: false } })).toEqual([
      'telecontagemMissing',
    ]);
    expect(ids({ sizeKwp: 3.6, scope: { dgegRegistration: true, telecontagem: false } })).toEqual(
      [],
    );
  });

  it('Montagegarantie fehlt oder unter 2 Jahren, Wechselrichter unter 10 Jahren', () => {
    expect(ids({ installerWarrantyYears: null })).toEqual(['installerWarrantyMissing']);
    expect(ids({ installerWarrantyYears: 1 })).toEqual(['installerWarrantyShort']);
    expect(ids({ inverterWarrantyYears: 5 })).toEqual(['inverterWarrantyShort']);
    expect(ids({ inverterWarrantyYears: null })).toEqual([]);
  });

  it('Küstennähe ohne Salznebel-Zertifizierung (IEC 61701)', () => {
    expect(ids({ saltMistCertified: false })).toEqual(['saltMistMissing']);
    expect(ids({ saltMistCertified: false, nearCoast: false })).toEqual([]);
  });

  it('Speicher größer als der typische tägliche Nachtverbrauch (+25 %)', () => {
    // sinnvoll: min(6.000; 4.200) / 365 = 11,5 kWh → Grenze 14,4 kWh
    expect(usefulBatteryKwh(6000, 4200)).toBeCloseTo(11.507, 3);
    expect(ids({ batteryUsableKwh: 15 })).toEqual(['batteryOversized']);
    expect(ids({ batteryUsableKwh: 14 })).toEqual([]);
    expect(ids({ batteryUsableKwh: 0 })).toEqual([]);
  });

  it('wichtige Warnsignale zuerst und mit Werten für den Text', () => {
    const flags = findRedFlags({ ...clean, inverterWarrantyYears: 5, downPaymentShare: 0.5 });
    expect(flags.map((f) => f.id)).toEqual(['downPaymentHigh', 'inverterWarrantyShort']);
    expect(flags[0]?.values).toEqual({ value: 0.5, max: 0.3 });
  });

  it('Schwellen sind änderbar', () => {
    const flags = findRedFlags(
      { ...clean, downPaymentShare: 0.4 },
      {
        marketPriceMinEurPerKwp: 1300,
        marketPriceMaxEurPerKwp: 2000,
        claimedYieldMaxKwhPerKwp: 1850,
        downPaymentMaxShare: 0.5,
        installerWarrantyMinYears: 2,
        inverterWarrantyMinYears: 10,
        telecontagemFromKw: 4,
        batteryOversizeTolerance: 0.25,
      },
    );
    expect(flags).toEqual([]);
  });
});
