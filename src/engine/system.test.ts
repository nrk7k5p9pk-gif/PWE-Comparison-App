import { describe, expect, it } from 'vitest';
import {
  batteryPriceEur,
  estimateBatteryPriceEur,
  pricePerKwp,
  pricePerKwpExcludingBattery,
  pricePerUsableBatteryKwh,
  systemSizeKwp,
} from './system';

describe('Anlagengröße', () => {
  it('berechnet kWp aus Modulleistung und Anzahl', () => {
    expect(systemSizeKwp(420, 12)).toBeCloseTo(5.04, 10);
    expect(systemSizeKwp(450, 0)).toBe(0);
  });
});

describe('Speicherpreis-Schätzung (Listenpreise SotySolar)', () => {
  it('trifft die Stützpunkte aus dem Fachwissen', () => {
    expect(estimateBatteryPriceEur(5)).toBe(4180);
    expect(estimateBatteryPriceEur(10)).toBe(6410);
    expect(estimateBatteryPriceEur(15)).toBe(8828);
  });

  it('ergibt ca. 590–840 €/kWh', () => {
    expect(estimateBatteryPriceEur(5) / 5).toBeCloseTo(836, 6);
    expect(estimateBatteryPriceEur(15) / 15).toBeCloseTo(588.53, 2);
  });

  it('interpoliert und schreibt fort', () => {
    expect(estimateBatteryPriceEur(7.5)).toBeCloseTo(5295, 6);
    expect(estimateBatteryPriceEur(2.5)).toBeCloseTo(2090, 6);
    expect(estimateBatteryPriceEur(20)).toBeCloseTo(11246, 6);
    expect(estimateBatteryPriceEur(0)).toBe(0);
  });

  it('bevorzugt den Preis aus dem Angebot', () => {
    expect(batteryPriceEur(10, 5000)).toEqual({ value: 5000, estimated: false });
    expect(batteryPriceEur(10)).toEqual({ value: 6410, estimated: true });
    expect(batteryPriceEur(0, 5000)).toEqual({ value: 0, estimated: false });
  });
});

describe('Preis-Kennzahlen', () => {
  it('€/kWp gesamt', () => {
    expect(pricePerKwp(10000, 5)).toBe(2000);
    expect(pricePerKwp(10000, 0)).toBeNull();
  });

  it('€/kWp ohne Speicheranteil (bekannter Speicherpreis)', () => {
    expect(pricePerKwpExcludingBattery(16000, 5, 10, 6000)).toEqual({
      value: 2000,
      estimated: false,
    });
  });

  it('€/kWp ohne Speicheranteil (geschätzter Speicherpreis)', () => {
    const result = pricePerKwpExcludingBattery(16410, 5, 10);
    expect(result?.estimated).toBe(true);
    expect(result?.value).toBeCloseTo(2000, 6);
  });

  it('€/kWp ohne Speicher entspricht €/kWp gesamt', () => {
    expect(pricePerKwpExcludingBattery(8000, 5, 0)).toEqual({ value: 1600, estimated: false });
  });

  it('€/kWh nutzbarer Speicher', () => {
    expect(pricePerUsableBatteryKwh(10, 6000)).toEqual({ value: 600, estimated: false });
    expect(pricePerUsableBatteryKwh(0)).toBeNull();
  });
});
