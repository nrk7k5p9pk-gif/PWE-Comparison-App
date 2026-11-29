import { describe, expect, it } from 'vitest';
import { isAnalyzable, offerGrossPrice } from './analysis';
import {
  MARKET_DATA_AS_OF,
  MARKET_PACKAGES,
  REQUEST_ONLY_PROVIDERS,
  isExactPackage,
  packagePricePerKwp,
  packageSizeKwp,
  packageToOffer,
  sizeForAnnualConsumptionKwp,
} from './marketOffers';

describe('Marktpreise – Daten', () => {
  it('jedes Paket hat Quelle (https), Stand-Datum und Anfrage-Link', () => {
    for (const p of MARKET_PACKAGES) {
      expect(p.source.url).toMatch(/^https:\/\//);
      expect(p.requestUrl).toMatch(/^https:\/\//);
      expect(p.source.asOf <= MARKET_DATA_AS_OF).toBe(true);
      expect(p.priceGrossEur).toBeGreaterThan(0);
    }
  });

  it('IDs sind eindeutig', () => {
    const ids = [...MARKET_PACKAGES.map((p) => p.id), ...REQUEST_ONLY_PROVIDERS.map((p) => p.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('Goldenergy: Preis = Module × 450 Wp × veröffentlichter €/Wp (Fachwissen 14.1)', () => {
    const six = MARKET_PACKAGES.find((p) => p.id === 'goldenergy-6');
    const ten = MARKET_PACKAGES.find((p) => p.id === 'goldenergy-10');
    expect(six?.priceGrossEur).toBe(3969); // 2.700 Wp × 1,47 €
    expect(ten?.priceGrossEur).toBe(5760); // 4.500 Wp × 1,28 €
    expect(six && packagePricePerKwp(six)).toBeCloseTo(1470, 0);
  });

  it('Pakete mit genauer Größe liegen in einem plausiblen €/kWp-Bereich', () => {
    for (const p of MARKET_PACKAGES.filter(isExactPackage)) {
      const perKwp = packagePricePerKwp(p);
      expect(perKwp).not.toBeNull();
      expect(perKwp).toBeGreaterThan(900);
      expect(perKwp).toBeLessThan(3500);
    }
  });

  it('„ab“-Preise ohne Modulleistung haben keine Größe und sind nicht übernehmbar', () => {
    const soty = MARKET_PACKAGES.filter((p) => p.provider === 'SotySolar');
    expect(soty.length).toBe(3);
    for (const p of soty) {
      expect(isExactPackage(p)).toBe(false);
      expect(packageSizeKwp(p)).toBeNull();
      expect(p.vatIncluded).toBeNull();
    }
  });
});

describe('Marktpreise – Übernahme in eigene Angebote', () => {
  it('macht aus einem Paket ein vollständiges Angebot inkl. IVA mit Quellenhinweis', () => {
    const pkg = MARKET_PACKAGES.find((p) => p.id === 'goldenergy-8');
    expect(pkg).toBeDefined();
    if (!pkg) return;
    const offer = packageToOffer(pkg, 'Richtpreis');
    expect(isAnalyzable(offer)).toBe(true);
    expect(offer.vatMode).toBe('included');
    expect(offerGrossPrice(offer)).toBe(pkg.priceGrossEur);
    expect(offer.installer).toBe('Goldenergy');
    expect(offer.modules).toMatchObject({ powerW: 450, count: 8 });
    expect(offer.warranties.inverterYears).toBe(5);
    expect(offer.scope.dgegRegistration).toBe(true);
    expect(offer.notes).toBe('Richtpreis');
    expect(offer.isDemo).toBe(false);
  });
});

describe('Bedarf', () => {
  it('Größe, die den Jahresverbrauch deckt', () => {
    // 7.000 kWh / (1.600 kWh/kWp × 1 × 1) = 4,375 kWp
    expect(sizeForAnnualConsumptionKwp(7000, 1600, 1, 1)).toBeCloseTo(4.375, 3);
    // Ost/West (0,85) und leichter Schatten (0,9) brauchen mehr Fläche
    expect(sizeForAnnualConsumptionKwp(7000, 1600, 0.85, 0.9)).toBeCloseTo(5.72, 2);
    expect(sizeForAnnualConsumptionKwp(7000, 0, 1, 1)).toBe(0);
  });
});
