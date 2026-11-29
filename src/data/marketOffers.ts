import { DEFAULT_VAT_RATE } from '../engine';
import type { Language } from '../i18n/languages';
import { emptyOffer } from './defaults';
import { ALGARVE_INSTALLERS } from './installers';
import type { Source } from './knowledge';
import rawData from './marktpreise.json';
import type { InverterTopology, Offer, OfferWarranties, ScopeItem } from './types';

/**
 * Marktpreise (CLAUDE.md 4.8): öffentlich veröffentlichte Richtpreise von Anbietern, die in der
 * Algarve installieren. Quelle für alle Werte: docs/fachwissen-algarve.md, Abschnitt 14.
 *
 * Die Daten stehen in `marktpreise.json` – bewusst als einfache Datei, die man ohne
 * Programmierkenntnisse im Browser auf GitHub bearbeiten kann (Anleitung:
 * docs/MARKTPREISE-BEARBEITEN.md). Diese Datei liest sie ein und prüft jeden Eintrag.
 * Fehlerhafte Einträge werden in der App weggelassen; die Tests (und damit das Veröffentlichen)
 * schlagen fehl und nennen den Fehler in einfachen Worten.
 */

/** Wie der veröffentlichte Preis zu verstehen ist. */
export type PriceBasis =
  /** Barpreis */
  | 'cash'
  /** Gesamtbetrag bei Zahlung in 60 Monatsraten (Barpreis kann niedriger sein) */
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

export type ProviderNote = Partial<Record<Language, string>>;

export interface MarketData {
  asOf: string;
  packages: MarketPackage[];
  notes: Record<string, ProviderNote>;
  simulators: { name: string; url: string }[];
  /** Fehler in einfachen Worten (leer = alles in Ordnung). */
  errors: string[];
}

// ---------------------------------------------------------------------------
// Einlesen und Prüfen der Datei marktpreise.json
// ---------------------------------------------------------------------------

/** Deutsche Begriffe in der Datei → Leistungsumfang in der App. */
export const INCLUDE_WORDS: Readonly<Record<string, ScopeItem>> = {
  montage: 'mounting',
  geruest: 'scaffolding',
  verkabelung: 'cabling',
  zaehlerschrank: 'meterCabinet',
  dgeg: 'dgegRegistration',
  telecontagem: 'telecontagem',
  monitoring: 'monitoringApp',
  entsorgung: 'disposal',
  reinigung: 'cleaning',
  wallbox: 'wallbox',
};

const BASIS_WORDS: Readonly<Record<string, PriceBasis>> = {
  bar: 'cash',
  '60-raten': 'installments60',
  ab: 'from',
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const RANGE = /^\s*(\d+)\s*[-–]\s*(\d+)\s*$/;

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isPositive = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0;

function slug(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** „6“ oder „4-6“ → { min, max }. */
function readCount(v: unknown): { min: number; max: number } | null {
  if (isPositive(v) && Number.isInteger(v)) return { min: v, max: v };
  if (typeof v === 'string') {
    const m = RANGE.exec(v);
    if (m) {
      const min = Number(m[1]);
      const max = Number(m[2]);
      if (min > 0 && max >= min) return { min, max };
    }
  }
  return null;
}

function readWarranties(v: unknown): Partial<OfferWarranties> {
  if (!isObject(v)) return {};
  const pick = (key: string) => (isPositive(v[key]) ? v[key] : undefined);
  const w: Partial<OfferWarranties> = {
    moduleProductYears: pick('moduleJahre'),
    modulePerformanceYears: pick('leistungJahre'),
    modulePerformanceEndPercent: pick('leistungProzent'),
    inverterYears: pick('wechselrichterJahre'),
    batteryYears: pick('speicherJahre'),
    installerYears: pick('montageJahre'),
  };
  return Object.fromEntries(Object.entries(w).filter(([, x]) => x !== undefined));
}

interface ParsedEntry {
  pkg?: Omit<MarketPackage, 'id'>;
  problems: string[];
}

function parseEntry(entry: Json, asOf: string): ParsedEntry {
  const problems: string[] = [];
  const text = (key: string) => {
    const v = entry[key];
    return typeof v === 'string' ? v.trim() : '';
  };

  const provider = text('anbieter');
  const name = text('paket');
  if (!provider) problems.push('Feld „anbieter“ fehlt');
  if (!name) problems.push('Feld „paket“ fehlt');

  const panels = readCount(entry.moduleAnzahl);
  if (!panels)
    problems.push('„moduleAnzahl“ muss eine Zahl (z. B. 6) oder eine Spanne (z. B. "4-6") sein');

  const rawW = entry.wattProModul ?? null;
  const panelW = isPositive(rawW) && rawW >= 100 && rawW <= 1000 ? rawW : null;
  if (rawW !== null && panelW === null)
    problems.push('„wattProModul“ muss zwischen 100 und 1000 liegen oder null sein');

  const rawBattery = entry.speicherKwh ?? 0;
  const batteryKwh =
    typeof rawBattery === 'number' && rawBattery >= 0 && rawBattery <= 100 ? rawBattery : null;
  if (batteryKwh === null) problems.push('„speicherKwh“ muss eine Zahl zwischen 0 und 100 sein');

  const price =
    isPositive(entry.preis) && entry.preis >= 100 && entry.preis <= 500_000 ? entry.preis : null;
  if (price === null)
    problems.push(
      '„preis“ fehlt oder ist keine Zahl zwischen 100 und 500000 (ohne Punkt oder Komma bei Tausendern)',
    );

  const basis = BASIS_WORDS[text('preisart')];
  if (!basis) problems.push('„preisart“ muss "bar", "60-raten" oder "ab" sein');

  const vat = entry.ivaEnthalten;
  const vatIncluded = vat === true || vat === false || vat === null ? vat : undefined;
  if (vatIncluded === undefined)
    problems.push('„ivaEnthalten“ muss true, false oder null (unbekannt) sein');

  const includes: ScopeItem[] = [];
  const includeList = entry.enthalten ?? [];
  if (!Array.isArray(includeList)) problems.push('„enthalten“ muss eine Liste [ … ] sein');
  else
    for (const word of includeList) {
      const item = typeof word === 'string' ? INCLUDE_WORDS[word.trim().toLowerCase()] : undefined;
      if (item) includes.push(item);
      else
        problems.push(
          `„enthalten“: „${String(word)}“ ist unbekannt (erlaubt: ${Object.keys(INCLUDE_WORDS).join(', ')})`,
        );
    }

  const sourceLabel = text('quelle');
  const sourceUrl = text('quelleLink');
  const sourceDate = text('quelleDatum');
  const requestUrl = text('anfrageLink');
  if (!sourceLabel) problems.push('Feld „quelle“ fehlt');
  if (!sourceUrl.startsWith('https://')) problems.push('„quelleLink“ muss mit https:// beginnen');
  if (!DATE.test(sourceDate)) problems.push('„quelleDatum“ muss das Format JJJJ-MM-TT haben');
  else if (asOf && sourceDate > asOf)
    problems.push('„quelleDatum“ liegt nach dem „stand“ der Datei');
  if (!requestUrl.startsWith('https://')) problems.push('„anfrageLink“ muss mit https:// beginnen');

  let forConsumptionKwh: { min: number; max: number } | undefined;
  if (entry.fuerVerbrauchKwh !== undefined && entry.fuerVerbrauchKwh !== null) {
    const range = readCount(entry.fuerVerbrauchKwh);
    if (range) forConsumptionKwh = range;
    else problems.push('„fuerVerbrauchKwh“ muss eine Spanne wie "2000-4000" sein');
  }

  // Plausibilität: Preis pro kWp (nur bei genauer Größe)
  if (panels && panels.min === panels.max && panelW !== null && price !== null) {
    const perKwp = price / ((panels.min * panelW) / 1000);
    if (perKwp < 300 || perKwp > 6000)
      problems.push(
        `Preis pro kWp wäre ${Math.round(perKwp)} € – bitte Preis, Modulanzahl und Watt prüfen`,
      );
  }

  if (
    problems.length > 0 ||
    !panels ||
    batteryKwh === null ||
    price === null ||
    !basis ||
    vatIncluded === undefined
  )
    return { problems };

  const brand = text('wechselrichter');
  const micro = entry.mikrowechselrichter === true;
  return {
    problems,
    pkg: {
      provider,
      name,
      panels,
      panelW,
      inverter: brand || micro ? { brand, topology: micro ? 'micro' : 'string' } : null,
      batteryKwh,
      priceGrossEur: price,
      vatIncluded,
      basis,
      forConsumptionKwh,
      warranties: readWarranties(entry.garantie),
      includes,
      source: { label: sourceLabel, url: sourceUrl, asOf: sourceDate },
      requestUrl,
    },
  };
}

/**
 * Liest die Marktpreis-Datei. Gibt nur gültige Pakete zurück und sammelt alle Fehler als
 * verständliche Sätze („Paket 3 (EDP – …): „preis“ fehlt …“).
 */
export function parseMarketData(raw: unknown): MarketData {
  const errors: string[] = [];
  const result: MarketData = { asOf: '', packages: [], notes: {}, simulators: [], errors };
  if (!isObject(raw)) {
    errors.push('Die Datei ist kein gültiges JSON-Objekt.');
    return result;
  }

  if (typeof raw.stand === 'string' && DATE.test(raw.stand)) result.asOf = raw.stand;
  else errors.push('Feld „stand“ fehlt oder hat nicht das Format JJJJ-MM-TT (z. B. 2026-12-01).');

  const list: unknown[] = Array.isArray(raw.pakete) ? raw.pakete : [];
  if (!Array.isArray(raw.pakete)) errors.push('Feld „pakete“ fehlt oder ist keine Liste [ … ].');

  const seen = new Set<string>();
  list.forEach((entry, index) => {
    if (!isObject(entry)) {
      errors.push(`Paket ${index + 1}: ist kein Eintrag in geschweiften Klammern { … }.`);
      return;
    }
    const label = `Paket ${index + 1} (${String(entry.anbieter ?? '?')} – ${String(entry.paket ?? '?')})`;
    const { pkg, problems } = parseEntry(entry, result.asOf);
    if (!pkg) {
      errors.push(`${label}: ${problems.join('; ')}.`);
      return;
    }
    let id = slug(`${pkg.provider}-${pkg.name}`);
    while (seen.has(id)) id += '-2';
    seen.add(id);
    result.packages.push({ id, ...pkg });
  });

  if (isObject(raw.hinweise))
    for (const [provider, note] of Object.entries(raw.hinweise)) {
      if (isObject(note))
        result.notes[provider] = Object.fromEntries(
          Object.entries(note).filter(([, v]) => typeof v === 'string'),
        ) as ProviderNote;
      else errors.push(`Hinweis für „${provider}“ muss { "de": …, "en": …, "pt": … } sein.`);
    }

  if (Array.isArray(raw.onlineRechner))
    raw.onlineRechner.forEach((r: unknown, i) => {
      if (
        isObject(r) &&
        typeof r.name === 'string' &&
        typeof r.link === 'string' &&
        r.link.startsWith('https://')
      )
        result.simulators.push({ name: r.name, url: r.link });
      else errors.push(`Online-Rechner ${i + 1}: braucht „name“ und „link“ (mit https://).`);
    });

  return result;
}

export const MARKET_DATA: MarketData = parseMarketData(rawData);

/** Datum der letzten Prüfung aller Einträge. */
export const MARKET_DATA_AS_OF = MARKET_DATA.asOf;
export const MARKET_PACKAGES: readonly MarketPackage[] = MARKET_DATA.packages;

/** Hinweis zu einem Anbieter in der gewünschten Sprache (sonst Englisch, sonst Deutsch). */
export function providerNote(provider: string, language: Language): string {
  const note = MARKET_DATA.notes[provider];
  return note?.[language] ?? note?.en ?? note?.de ?? '';
}

/** Anbieter ohne veröffentlichte Preise: Installateure in der Algarve und Online-Rechner. */
export const REQUEST_ONLY_PROVIDERS: readonly RequestOnlyProvider[] = [
  ...ALGARVE_INSTALLERS.map((i) => ({
    id: i.id,
    name: i.name,
    area: i.area,
    url: `https://${i.web}`,
    kind: 'installer' as const,
  })),
  ...MARKET_DATA.simulators.map((s) => ({
    id: `sim-${slug(s.name)}`,
    name: s.name,
    area: 'Portugal',
    url: s.url,
    kind: 'simulator' as const,
  })),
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
    id: marketOfferId(p),
    installer: p.name.includes(p.provider) ? p.name : `${p.provider} ${p.name}`,
    offerDate: p.source.asOf,
    price: p.priceGrossEur,
    vatMode: p.vatIncluded === false ? 'excluded' : p.vatIncluded === null ? 'unknown' : 'included',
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

/** Feste Angebots-Id für ein übernommenes Firmenpaket – so weiß die App, ob es schon im Vergleich ist. */
export function marketOfferId(p: MarketPackage): string {
  return `market-${p.id}`;
}

/** Stammt das Angebot aus den veröffentlichten Firmenpreisen? */
export function isMarketOffer(offer: Pick<Offer, 'id'>): boolean {
  return offer.id.startsWith('market-');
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
