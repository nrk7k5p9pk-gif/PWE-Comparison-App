import { describe, expect, it } from 'vitest';
import { isAnalyzable, offerGrossPrice } from './analysis';
import {
  MARKET_DATA,
  MARKET_DATA_AS_OF,
  MARKET_PACKAGES,
  REQUEST_ONLY_PROVIDERS,
  isExactPackage,
  packagePricePerKwp,
  packageSizeKwp,
  packageToOffer,
  parseMarketData,
  providerNote,
  sizeForAnnualConsumptionKwp,
} from './marketOffers';

describe('Marktpreise – Datei marktpreise.json', () => {
  // Dieser Test verhindert das Veröffentlichen, wenn die Datei von Hand falsch bearbeitet wurde.
  // Die Meldung nennt den Fehler in einfachen Worten (siehe docs/MARKTPREISE-BEARBEITEN.md).
  it('enthält keine Fehler', () => {
    expect(MARKET_DATA.errors).toEqual([]);
  });

  it('enthält Pakete, Hinweise in allen Sprachen und Online-Rechner', () => {
    expect(MARKET_PACKAGES.length).toBe(11);
    for (const provider of new Set(MARKET_PACKAGES.map((p) => p.provider))) {
      for (const lang of ['de', 'en', 'pt'] as const)
        expect(providerNote(provider, lang)).not.toBe('');
    }
    expect(MARKET_DATA.simulators.map((s) => s.name)).toEqual(['Galp', 'Iberdrola']);
  });
});

describe('Marktpreise – Prüfung von Hand bearbeiteter Einträge', () => {
  const valid = {
    anbieter: 'Test',
    paket: 'Kit 6',
    moduleAnzahl: 6,
    wattProModul: 450,
    speicherKwh: 0,
    preis: 4000,
    preisart: 'bar',
    ivaEnthalten: true,
    enthalten: ['montage', 'dgeg'],
    quelle: 'Test',
    quelleLink: 'https://example.org',
    quelleDatum: '2026-11-01',
    anfrageLink: 'https://example.org',
  };
  const parse = (pkg: object) => parseMarketData({ stand: '2026-11-29', pakete: [pkg] });

  it('akzeptiert einen korrekten Eintrag', () => {
    const r = parse(valid);
    expect(r.errors).toEqual([]);
    expect(r.packages[0]).toMatchObject({
      id: 'test-kit-6',
      basis: 'cash',
      includes: ['mounting', 'dgegRegistration'],
    });
  });

  it('nennt typische Tippfehler verständlich und lässt den Eintrag weg', () => {
    const r = parse({
      ...valid,
      preis: '4.000',
      preisart: 'Bar ',
      enthalten: ['montage', 'Gerüst'],
    });
    expect(r.packages).toHaveLength(0);
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0]).toMatch(/^Paket 1 \(Test – Kit 6\): /);
    expect(r.errors[0]).toMatch(/„preis“ fehlt oder ist keine Zahl/);
    expect(r.errors[0]).toMatch(/„enthalten“: „Gerüst“ ist unbekannt/);
  });

  it('erkennt unplausible Preise (z. B. Tausenderpunkt vergessen)', () => {
    const r = parse({ ...valid, preis: 400 });
    expect(r.errors[0]).toMatch(/Preis pro kWp wäre 148 €/);
  });

  it('Spannen und unbekannte IVA für „ab“-Preise', () => {
    const r = parse({
      ...valid,
      moduleAnzahl: '4-6',
      wattProModul: null,
      preisart: 'ab',
      ivaEnthalten: null,
      fuerVerbrauchKwh: '2000-4000',
    });
    expect(r.errors).toEqual([]);
    expect(r.packages[0]).toMatchObject({
      panels: { min: 4, max: 6 },
      vatIncluded: null,
      forConsumptionKwh: { min: 2000, max: 4000 },
    });
  });

  it('fehlender Stand und Quellendatum in der Zukunft', () => {
    const r = parseMarketData({ pakete: [{ ...valid, quelleDatum: '2027-01-01' }] });
    expect(r.errors[0]).toMatch(/„stand“ fehlt/);
    const r2 = parse({ ...valid, quelleDatum: '2027-01-01' });
    expect(r2.errors[0]).toMatch(/liegt nach dem „stand“/);
  });
});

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
    const six = MARKET_PACKAGES.find((p) => p.id === 'goldenergy-kit-6-paineis');
    const ten = MARKET_PACKAGES.find((p) => p.id === 'goldenergy-kit-10-paineis');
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
    const pkg = MARKET_PACKAGES.find((p) => p.id === 'goldenergy-kit-8-paineis');
    expect(pkg).toBeDefined();
    if (!pkg) return;
    const offer = packageToOffer(pkg, 'Richtpreis');
    expect(isAnalyzable(offer)).toBe(true);
    expect(offer.vatMode).toBe('included');
    expect(offerGrossPrice(offer)).toBe(pkg.priceGrossEur);
    expect(offer.installer).toBe('Goldenergy Kit 8 painéis');
    expect(offer.id).toBe('market-goldenergy-kit-8-paineis');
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
