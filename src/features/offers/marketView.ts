import type { ProviderTone } from '../../components/ProviderMark';
import type { MarketPackage } from '../../data/marketOffers';
import { MARKET_PACKAGES, isExactPackage, packageSizeKwp } from '../../data/marketOffers';

/** Ein Paket mit den Werten, die für den eigenen Haushalt gerechnet wurden. */
export interface Evaluated {
  pkg: MarketPackage;
  kwp: number | null;
  perKwp: number | null;
  paybackYears: number | null;
  profit25: number | null;
}

export type MarketSort = 'profit' | 'price' | 'payback';

export interface MarketFilter {
  /** `null` = alle Firmen. */
  provider: string | null;
  fitsHome: boolean;
  withBattery: boolean;
}

export const NO_FILTER: MarketFilter = { provider: null, fitsHome: false, withBattery: false };

/**
 * „Passt zu meinem Haus“: Anlagengröße zwischen 75 % und 130 % des rechnerischen Bedarfs.
 * Bedienhilfe für die Liste, keine Fachzahl – die Wirtschaftlichkeit rechnet die Engine.
 */
export const FIT_RANGE = { min: 0.75, max: 1.3 } as const;

export function fitsHome(e: Evaluated, needKwp: number, annualConsumptionKwh: number): boolean {
  if (e.kwp !== null) return e.kwp >= needKwp * FIT_RANGE.min && e.kwp <= needKwp * FIT_RANGE.max;
  const range = e.pkg.forConsumptionKwh;
  return range ? annualConsumptionKwh >= range.min && annualConsumptionKwh <= range.max : false;
}

/** Firmen in der Reihenfolge, in der sie in der Preisdatei zuerst vorkommen. */
export function providersOf(items: readonly Evaluated[]): string[] {
  return [...new Set(items.map((e) => e.pkg.provider))];
}

const byNumber = (get: (e: Evaluated) => number | null, descending: boolean) => {
  return (a: Evaluated, b: Evaluated) => {
    const x = get(a);
    const y = get(b);
    if (x === null && y === null) return 0;
    if (x === null) return 1; // ohne Wert immer ans Ende
    if (y === null) return -1;
    return descending ? y - x : x - y;
  };
};

/**
 * Filtern und sortieren. Pakete mit genauer Größe stehen immer vor „ab“-Preisen,
 * weil nur sie sich vollständig durchrechnen lassen.
 */
export function viewPackages(
  items: readonly Evaluated[],
  filter: MarketFilter,
  sort: MarketSort,
  home: { needKwp: number; annualConsumptionKwh: number },
): Evaluated[] {
  const matches = items.filter(
    (e) =>
      (filter.provider === null || e.pkg.provider === filter.provider) &&
      (!filter.withBattery || e.pkg.batteryKwh > 0) &&
      (!filter.fitsHome || fitsHome(e, home.needKwp, home.annualConsumptionKwh)),
  );
  const compare =
    sort === 'price'
      ? byNumber((e) => e.pkg.priceGrossEur, false)
      : sort === 'payback'
        ? byNumber((e) => e.paybackYears, false)
        : byNumber((e) => e.profit25, true);
  const exact = matches.filter((e) => isExactPackage(e.pkg)).sort(compare);
  const from = matches.filter((e) => !isExactPackage(e.pkg)).sort(compare);
  return [...exact, ...from];
}

export function isFiltered(filter: MarketFilter): boolean {
  return filter.provider !== null || filter.fitsHome || filter.withBattery;
}

/** Kürzel für das Firmenzeichen: kurze Abkürzungen ganz, sonst der erste Buchstabe. */
export function providerInitials(name: string): string {
  const trimmed = name.trim();
  if (/^[A-Z0-9]{2,3}$/.test(trimmed)) return trimmed;
  return trimmed.charAt(0).toUpperCase();
}

/** Firmen mit veröffentlichten Preisen in fester Reihenfolge – bestimmt Farbe und Filter. */
export const MARKET_PROVIDERS: readonly string[] = [
  ...new Set(MARKET_PACKAGES.map((p) => p.provider)),
];

/** Farbton je Firma (Zeichen in der Liste und Punkt auf der Preisskala). */
export function providerTone(name: string): ProviderTone {
  const index = MARKET_PROVIDERS.indexOf(name);
  return (index >= 0 && index < 3 ? index : 3) as ProviderTone;
}

/** Punktfarbe auf der dunklen Preisskala, passend zum Firmenzeichen. */
export const SCALE_DOT: Record<ProviderTone, string> = {
  0: 'bg-sun',
  1: 'bg-[#7fb3e6]',
  2: 'bg-white',
  3: 'bg-white/50',
};

/** Firma eines Angebots für Kürzel und Farbe – Firmenpakete über ihre feste Id, sonst der Name. */
export function offerProvider(offer: { id: string; installer: string }): {
  name: string;
  /** Firmenpaket: Größe in kWp (für kurze, eindeutige Reiter). */
  kwp: number | null;
  initials: string;
  tone: ProviderTone;
} {
  const pkg = MARKET_PACKAGES.find((p) => `market-${p.id}` === offer.id);
  const known = MARKET_PROVIDERS.find((name) =>
    offer.installer.toLowerCase().startsWith(name.toLowerCase()),
  );
  const name = pkg?.provider ?? known ?? (offer.installer.trim() || '?');
  return {
    name,
    kwp: pkg ? packageSizeKwp(pkg) : null,
    initials: providerInitials(name),
    tone: providerTone(name),
  };
}
