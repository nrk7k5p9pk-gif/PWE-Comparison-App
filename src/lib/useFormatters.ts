import { useMemo } from 'react';
import { useLanguage } from '../app/usePreferences';
import { formatCurrency, formatNumber, formatPercent } from './format';

/** Stabile Formatierfunktionen für die aktuelle Sprache (z. B. für CountUp). */
export function useFormatters() {
  const language = useLanguage();
  return useMemo(
    () => ({
      language,
      eur: (n: number) => formatCurrency(Math.round(n), language),
      eurCents: (n: number) => formatCurrency(n, language, 2),
      kwh: (n: number) => formatNumber(Math.round(n / 10) * 10, language),
      int: (n: number) => formatNumber(Math.round(n), language),
      one: (n: number) => formatNumber(n, language, 1),
      two: (n: number) => formatNumber(n, language, 2),
      percent: (n: number) => formatPercent(n, language),
    }),
    [language],
  );
}
