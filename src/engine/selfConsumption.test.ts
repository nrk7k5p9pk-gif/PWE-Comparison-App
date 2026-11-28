import { describe, expect, it } from 'vitest';
import { calculateEnergyFlows } from './selfConsumption';

// 8.000 kWh Produktion, 7.000 kWh Verbrauch, 40 % tagsüber
// Gleichzeitigkeitsfaktor 0,35, Wirkungsgrad 0,9, 280 Vollzyklen (Standardwerte)
const base = { productionKwh: 8000, consumptionKwh: 7000, daytimeShare: 0.4 };

describe('Eigenverbrauchsmodell', () => {
  it('ohne Speicher: direkt = min(8.000 × 0,35; 7.000 × 0,4) = 2.800 kWh', () => {
    const f = calculateEnergyFlows({ ...base, batteryUsableKwh: 0 });
    expect(f.directSelfConsumptionKwh).toBeCloseTo(2800, 6);
    expect(f.batterySelfConsumptionKwh).toBe(0);
    expect(f.feedInKwh).toBeCloseTo(5200, 6);
    expect(f.gridImportKwh).toBeCloseTo(4200, 6);
    expect(f.autarkyRate).toBeCloseTo(0.4, 10);
    expect(f.selfConsumptionRate).toBeCloseTo(0.35, 10);
  });

  it('mit 10 kWh: Speicher begrenzt durch Kapazität 10 × 0,9 × 280 = 2.520 kWh', () => {
    const f = calculateEnergyFlows({ ...base, batteryUsableKwh: 10 });
    expect(f.batterySelfConsumptionKwh).toBeCloseTo(2520, 6);
    expect(f.batteryLossesKwh).toBeCloseTo(280, 6);
    expect(f.feedInKwh).toBeCloseTo(2400, 6);
    expect(f.selfConsumptionKwh).toBeCloseTo(5320, 6);
    expect(f.autarkyRate).toBeCloseTo(0.76, 10);
  });

  it('mit 20 kWh: Speicher begrenzt durch Nachtverbrauch 4.200 kWh (Überdimensionierung)', () => {
    const f = calculateEnergyFlows({ ...base, batteryUsableKwh: 20 });
    expect(f.batterySelfConsumptionKwh).toBeCloseTo(4200, 6);
    expect(f.gridImportKwh).toBeCloseTo(0, 6);
  });

  it('kleiner Überschuss begrenzt den Speicher (inkl. Verlusten)', () => {
    const f = calculateEnergyFlows({
      productionKwh: 3000,
      consumptionKwh: 7000,
      daytimeShare: 0.4,
      batteryUsableKwh: 10,
    });
    // direkt = min(1.050; 2.800) = 1.050; Überschuss 1.950 → Speicher 1.950 × 0,9 = 1.755
    expect(f.directSelfConsumptionKwh).toBeCloseTo(1050, 6);
    expect(f.batterySelfConsumptionKwh).toBeCloseTo(1755, 6);
    expect(f.feedInKwh).toBeCloseTo(0, 6);
  });

  it('hält die Energiebilanz ein', () => {
    const f = calculateEnergyFlows({ ...base, batteryUsableKwh: 10 });
    expect(
      f.directSelfConsumptionKwh + f.batterySelfConsumptionKwh + f.batteryLossesKwh + f.feedInKwh,
    ).toBeCloseTo(f.productionKwh, 6);
    expect(f.selfConsumptionKwh + f.gridImportKwh).toBeCloseTo(f.consumptionKwh, 6);
  });

  it('ohne Produktion gibt es keinen Eigenverbrauch', () => {
    const f = calculateEnergyFlows({ ...base, productionKwh: 0, batteryUsableKwh: 10 });
    expect(f.selfConsumptionKwh).toBe(0);
    expect(f.selfConsumptionRate).toBe(0);
  });

  it('lehnt ungültige Anteile ab', () => {
    expect(() => calculateEnergyFlows({ ...base, daytimeShare: 1.2, batteryUsableKwh: 0 })).toThrow(
      RangeError,
    );
  });
});
