import { DEFAULT_VAT_RATE } from '../engine';
import { emptyOffer } from './defaults';
import { ALGARVE_INSTALLERS } from './installers';
import type { Source } from './knowledge';
import type { InverterTopology, Offer, OfferWarranties, ScopeItem } from './types';

/**
 * Marktübersicht (CLAUDE.md 4.8): öffentlich veröffentlichte Richtpreise von Anbietern, die in der
 * Algarve installieren. Quelle für alle Werte: docs/fachwissen-algarve.md, Abschnitt 14.
 *
 * Wichtig:
 * - Nur Preise, die der Anbieter selbst veröffentlicht hat. Nichts schätzen, nichts erfinden.
 * - Immer mit Quelle und Stand-Datum. Der echte Preis steht erst nach der Besichtigung fest.
 * - Monatlich prüfen und aktualisieren (siehe docs/ANLEITUNG-UND-PROMPTS.md, „Marktpreise aktualisieren“).
 */

/** Datum der letzten Prüfung aller Einträge. */
export const MARKET_DATA_AS_OF = '2026-11-29';

/** Wie der veröffentlichte Preis zu verstehen ist. */
export type PriceBasis =
  /** Barpreis inkl. IVA */
  | 'cash'
  /** Gesamtbetrag bei Zahlung in 60 Monatsraten inkl. IVA (Barpreis kann niedriger sein) */
  | 'installments60'
  /** „ab“-Preis – genaue Größe erst nach Anfrage */
  | 'from';

export interface MarketPackage {
  id: string;
  provider: string;
  /** Produktname des Anbieters (nicht übersetzt). */
  name: string;
  /** Anzahl Module; bei „ab“-Preisen eine Spanne. */
  panels: { min: number; max: number };
  /** Modulleistung in W; `null`, wenn nicht veröffentlicht. */
  panelW: number | null;
  inverter: { brand: string; topology: InverterTopology } | null;
  batteryKwh: number;
  /** Preis wie veröffentlicht. */
  priceGrossEur: number;
  /** IVA im Preis enthalten? `null` = Quelle sagt es nicht. */
  vatIncluded: boolean | null;
  basis: PriceBasis;
  /** Jahresverbrauch, für den der Anbieter das Paket vorsieht (nur bei „ab“-Preisen). */
  forConsumptionKwh?: { min: number; max: number };
  warranties: Partial<OfferWarranties>;
  includes: ScopeItem[];
  /** Übersetzter Hinweis unter `market.notes.<noteKey>`. */
  noteKey: 'goldenergy' | 'edp' | 'sotysolar';
  source: Source & { asOf: string };
  /** Seite, auf der man beim Anbieter anfragen bzw. rechnen kann. */
  requestUrl: string;
}

export interface RequestOnlyProvider {
  id: string;
  name: string;
  /** Ortsnamen, nicht übersetzt. */
  area: string;
  url: string;
  kind: 'installer' | 'simulator';
}

// ---------------------------------------------------------------------------
// Quellen
// ---------------------------------------------------------------------------

const GOLDENERGY_SOURCE = {
  label: 'Goldenergy – Novos painéis solares (22.10.2025)',
  url: 'https://goldenergy.pt/blog/?p=8530',
  asOf: '2025-10-22',
};

const GOLDENERGY_WARRANTIES: Partial<OfferWarranties> = {
  moduleProductYears: 10,
  modulePerformanceYears: 25,
  modulePerformanceEndPercent: 85,
  inverterYears: 5,
};

/** Goldenergy: €/Wp inkl. 23 % IVA je Modulanzahl, 450-Wp-Module (Fachwissen 14.1). */
const GOLDENERGY_EUR_PER_WP: readonly [panels: number, eurPerWp: number][] = [
  [2, 2.0],
  [3, 1.84],
  [4, 1.6],
  [6, 1.47],
  [8, 1.35],
  [10, 1.28],
];
const GOLDENERGY_PANEL_W = 450;

const goldenergyPackages: MarketPackage[] = GOLDENERGY_EUR_PER_WP.map(([panels, eurPerWp]) => ({
  id: `goldenergy-${panels}`,
  provider: 'Goldenergy',
  name: `Kit ${panels} painéis`,
  panels: { min: panels, max: panels },
  panelW: GOLDENERGY_PANEL_W,
  inverter: { brand: 'GoodWe', topology: 'string' },
  batteryKwh: 0,
  priceGrossEur: Math.round(panels * GOLDENERGY_PANEL_W * eurPerWp),
  vatIncluded: true,
  basis: 'cash',
  warranties: GOLDENERGY_WARRANTIES,
  includes: ['mounting', 'cabling', 'dgegRegistration', 'monitoringApp'],
  noteKey: 'goldenergy',
  source: GOLDENERGY_SOURCE,
  requestUrl: 'https://goldenergy.pt/paineis-solares',
}));

/** EDP: Beispielangebote (PDF) – Gesamtbetrag bei 60 Monatsraten inkl. IVA (Fachwissen 14.2). */
const edpPackages: MarketPackage[] = [
  {
    id: 'edp-6',
    provider: 'EDP',
    name: 'Kit Energia Solar EDP – 6 painéis',
    panels: { min: 6, max: 6 },
    panelW: 450,
    inverter: { brand: '', topology: 'micro' },
    batteryKwh: 0,
    priceGrossEur: 4440,
    vatIncluded: true,
    basis: 'installments60',
    warranties: {},
    includes: ['mounting', 'cabling', 'cleaning'],
    noteKey: 'edp',
    source: {
      label: 'EDP – Exemplo de proposta (27.04.2026)',
      url: 'https://www.edp.pt/media/boci4z0r/2026-04-27_43257_edp-simula%C3%A7%C3%A3o-energia-solar.pdf',
      asOf: '2026-04-27',
    },
    requestUrl: 'https://www.edp.pt',
  },
  {
    id: 'edp-8',
    provider: 'EDP',
    name: 'Kit Energia Solar EDP – 8 painéis',
    panels: { min: 8, max: 8 },
    panelW: 420,
    inverter: null,
    batteryKwh: 0,
    priceGrossEur: 5460,
    vatIncluded: true,
    basis: 'installments60',
    warranties: {},
    includes: ['mounting', 'cabling', 'cleaning'],
    noteKey: 'edp',
    source: {
      label: 'EDP – Exemplo de proposta (24.03.2026)',
      url: 'https://www.edp.pt/media/shrnmpmc/2026-03-24_43088_edp-simula%C3%A7%C3%A3o-energia-solar.pdf',
      asOf: '2026-03-24',
    },
    requestUrl: 'https://www.edp.pt',
  },
];

/**
 * SotySolar: „ab“-Preise nach Jahresverbrauch für ein Haus mit ca. 100 m², Süddach 25–30°
 * (Fachwissen 14.3). Die Quelle sagt nicht, ob IVA enthalten ist, und nennt keine Modulleistung.
 */
const SOTYSOLAR_SOURCE = {
  label: 'SotySolar – Painéis solares: preços em 2026 (04.05.2026)',
  url: 'https://sotysolar.pt/blog/quanto-custa-colocar-paineis-solares',
  asOf: '2026-05-04',
};

const SOTYSOLAR_ROWS: readonly [
  panelsMin: number,
  panelsMax: number,
  kwhMin: number,
  kwhMax: number,
  fromEur: number,
][] = [
  [4, 6, 2000, 4000, 2350],
  [7, 10, 4000, 6000, 3500],
  [10, 16, 6000, 8000, 4600],
];

const sotysolarPackages: MarketPackage[] = SOTYSOLAR_ROWS.map(
  ([panelsMin, panelsMax, kwhMin, kwhMax, fromEur]) => ({
    id: `sotysolar-${panelsMin}-${panelsMax}`,
    provider: 'SotySolar',
    name: `Autoconsumo ${panelsMin}–${panelsMax} painéis`,
    panels: { min: panelsMin, max: panelsMax },
    panelW: null,
    inverter: null,
    batteryKwh: 0,
    priceGrossEur: fromEur,
    vatIncluded: null,
    basis: 'from',
    forConsumptionKwh: { min: kwhMin, max: kwhMax },
    warranties: {},
    includes: [],
    noteKey: 'sotysolar',
    source: SOTYSOLAR_SOURCE,
    requestUrl: 'https://sotysolar.pt',
  }),
);

export const MARKET_PACKAGES: readonly MarketPackage[] = [
  ...goldenergyPackages,
  ...edpPackages,
  ...sotysolarPackages,
];

/** Anbieter ohne veröffentlichte Preise: Installateure in der Algarve und Online-Rechner. */
export const REQUEST_ONLY_PROVIDERS: readonly RequestOnlyProvider[] = [
  ...ALGARVE_INSTALLERS.map((i) => ({
    id: i.id,
    name: i.name,
    area: i.area,
    url: `https://${i.web}`,
    kind: 'installer' as const,
  })),
  {
    id: 'galp',
    name: 'Galp',
    area: 'Portugal',
    url: 'https://www.galp.com/pt/casa/blog/paineis-solares-para-casa',
    kind: 'simulator',
  },
  {
    id: 'iberdrola',
    name: 'Iberdrola',
    area: 'Portugal',
    url: 'https://www.iberdrola.pt',
    kind: 'simulator',
  },
];

// ---------------------------------------------------------------------------
// Hilfsfunktionen
// ---------------------------------------------------------------------------

/** Paket mit genau bekannter Größe (kann in die eigenen Angebote übernommen werden). */
export function isExactPackage(p: MarketPackage): boolean {
  return p.basis !== 'from' && p.panelW !== null && p.panels.min === p.panels.max;
}

/** Größe in kWp; `null`, wenn die Modulleistung nicht veröffentlicht ist. */
export function packageSizeKwp(p: MarketPackage): number | null {
  if (p.panelW === null || p.panels.min !== p.panels.max) return null;
  return (p.panels.min * p.panelW) / 1000;
}

export function packagePricePerKwp(p: MarketPackage): number | null {
  const kwp = packageSizeKwp(p);
  return kwp ? p.priceGrossEur / kwp : null;
}

/**
 * Macht aus einem Paket ein Angebot für die eigene Liste bzw. für die Berechnung.
 * Der Hinweis in `notes` sagt, woher der Preis stammt.
 */
export function packageToOffer(p: MarketPackage, note: string, now = new Date()): Offer {
  const base = emptyOffer(now);
  const scope = { ...base.scope };
  for (const item of p.includes) scope[item] = true;
  return {
    ...base,
    installer: p.provider,
    offerDate: p.source.asOf,
    price: p.priceGrossEur,
    vatMode: 'included',
    vatRate: DEFAULT_VAT_RATE,
    modules: {
      ...base.modules,
      powerW: p.panelW,
      count: p.panels.min === p.panels.max ? p.panels.min : null,
    },
    inverter: {
      ...base.inverter,
      brand: p.inverter?.brand ?? '',
      topology: p.inverter?.topology ?? 'string',
    },
    battery: { ...base.battery, usableKwh: p.batteryKwh },
    scope,
    warranties: { ...base.warranties, ...p.warranties },
    paymentPlan: p.basis === 'installments60' ? '60 ×' : '',
    notes: note,
  };
}

/** Anlagengröße, die den Jahresverbrauch rechnerisch deckt. */
export function sizeForAnnualConsumptionKwp(
  annualConsumptionKwh: number,
  specificYieldKwhPerKwp: number,
  orientationFactor: number,
  shadingFactor: number,
): number {
  const perKwp = specificYieldKwhPerKwp * orientationFactor * shadingFactor;
  return perKwp > 0 ? annualConsumptionKwh / perKwp : 0;
}
