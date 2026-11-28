import type { TFunction } from 'i18next';
import type { useFormatters } from '../../lib/useFormatters';
import type { ValueFormat } from './compareModel';

type Formatters = ReturnType<typeof useFormatters>;

/** Wert einer Vergleichszeile mit Einheit, z. B. „7,2 kWp“ oder „11,1 Jahre“. */
export function formatValue(
  format: ValueFormat,
  value: number | null,
  f: Formatters,
  t: TFunction,
): string {
  if (value === null) return '–';
  switch (format) {
    case 'eur':
      return f.eur(value);
    case 'eurCents':
      return f.eurCents(value);
    case 'kwh':
      return `${f.int(value)} kWh`;
    case 'kwp':
      return `${f.one(value)} kWp`;
    case 'percent':
      return f.percent(value);
    case 'years':
      return `${f.one(value)} ${t('units.years')}`;
    case 'score':
      return `${f.int(value)} / 100`;
    case 'count':
      return f.int(value);
    case 'yearsInt':
      return t('units.yearCount', { count: Math.round(value), value: f.int(value) });
  }
}
