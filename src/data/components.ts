import type { BrandStatus } from '../engine';

/**
 * Bekannte Marken – Orientierung aus Marktkenntnis, keine offizielle Einstufung
 * (docs/fachwissen-algarve.md, Abschnitt 9, [Annahme]). In der App als „bekannte Marke“
 * bezeichnet, nicht als „gut“. Unbekannte Marken sind nicht automatisch schlecht.
 */
export const KNOWN_BRANDS = {
  modules: ['Jinko', 'LONGi', 'Trina', 'JA Solar', 'Aiko', 'Canadian Solar'],
  inverters: [
    'Huawei',
    'SMA',
    'Fronius',
    'SolarEdge',
    'Sungrow',
    'GoodWe',
    'Growatt',
    'Deye',
    'Enphase',
  ],
  batteries: ['Huawei', 'BYD', 'Pylontech', 'Fronius', 'Tesla'],
} as const;

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Ordnet eine eingetragene Marke ein (Groß-/Kleinschreibung und Leerzeichen egal). */
export function brandStatus(brand: string, known: readonly string[]): BrandStatus {
  const b = normalize(brand);
  if (b === '') return 'missing';
  return known.some((k) => b.includes(normalize(k))) ? 'known' : 'other';
}
