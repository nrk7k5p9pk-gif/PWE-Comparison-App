import { describe, expect, it } from 'vitest';
import { MARKET_PACKAGES, packageSizeKwp } from '../../data/marketOffers';
import type { Evaluated } from './marketView';
import {
  NO_FILTER,
  fitsHome,
  isFiltered,
  providerInitials,
  providersOf,
  viewPackages,
} from './marketView';

const pkg = (id: string) => {
  const p = MARKET_PACKAGES.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
};

// Feste Werte statt Engine – hier geht es nur um Filtern und Sortieren
const items: Evaluated[] = [
  { pkg: pkg('goldenergy-kit-6-paineis'), kwp: 2.7, perKwp: 1470, paybackYears: 8, profit25: 6000 },
  {
    pkg: pkg('goldenergy-kit-10-paineis'),
    kwp: 4.5,
    perKwp: 1280,
    paybackYears: 9.5,
    profit25: 9700,
  },
  {
    pkg: pkg('edp-kit-energia-solar-edp-8-paineis'),
    kwp: 3.36,
    perKwp: 1625,
    paybackYears: 11,
    profit25: 5000,
  },
  {
    pkg: pkg('sotysolar-autoconsumo-4-6-paineis'),
    kwp: null,
    perKwp: null,
    paybackYears: null,
    profit25: null,
  },
];
const home = { needKwp: 4.4, annualConsumptionKwh: 7000 };

describe('Firmenpreise filtern und sortieren', () => {
  it('sortiert nach Gewinn, Preis oder Amortisation; „ab“-Preise immer am Ende', () => {
    const ids = (sort: 'profit' | 'price' | 'payback') =>
      viewPackages(items, NO_FILTER, sort, home).map((e) => e.pkg.id);
    expect(ids('profit')).toEqual([
      'goldenergy-kit-10-paineis',
      'goldenergy-kit-6-paineis',
      'edp-kit-energia-solar-edp-8-paineis',
      'sotysolar-autoconsumo-4-6-paineis',
    ]);
    expect(ids('price')[0]).toBe('goldenergy-kit-6-paineis');
    expect(ids('payback')).toEqual([
      'goldenergy-kit-6-paineis',
      'goldenergy-kit-10-paineis',
      'edp-kit-energia-solar-edp-8-paineis',
      'sotysolar-autoconsumo-4-6-paineis',
    ]);
  });

  it('filtert nach Firma', () => {
    const view = viewPackages(items, { ...NO_FILTER, provider: 'EDP' }, 'profit', home);
    expect(view.map((e) => e.pkg.provider)).toEqual(['EDP']);
  });

  it('„Passt zu meinem Haus“: Größe nahe am Bedarf, bei „ab“-Preisen der Verbrauchsbereich', () => {
    const view = viewPackages(items, { ...NO_FILTER, fitsHome: true }, 'profit', home);
    expect(view.map((e) => e.pkg.id)).toEqual([
      'goldenergy-kit-10-paineis',
      'edp-kit-energia-solar-edp-8-paineis',
    ]);
    const soty = items[3];
    if (!soty) throw new Error('fehlt');
    // SotySolar 4–6 Module ist für 2.000–4.000 kWh/Jahr gedacht
    expect(fitsHome(soty, 2, 3000)).toBe(true);
    expect(fitsHome(soty, 2, 7000)).toBe(false);
  });

  it('„Mit Speicher“ findet heute kein Paket (keins veröffentlicht einen Speicher)', () => {
    expect(viewPackages(items, { ...NO_FILTER, withBattery: true }, 'profit', home)).toEqual([]);
    expect(MARKET_PACKAGES.some((p) => p.batteryKwh > 0)).toBe(false);
  });

  it('Hilfsfunktionen', () => {
    expect(providersOf(items)).toEqual(['Goldenergy', 'EDP', 'SotySolar']);
    expect(isFiltered(NO_FILTER)).toBe(false);
    expect(isFiltered({ ...NO_FILTER, fitsHome: true })).toBe(true);
    expect(providerInitials('EDP')).toBe('EDP');
    expect(providerInitials('Goldenergy')).toBe('G');
    expect(providerInitials('sotysolar')).toBe('S');
    expect(packageSizeKwp(pkg('goldenergy-kit-10-paineis'))).toBeCloseTo(4.5);
  });
});
