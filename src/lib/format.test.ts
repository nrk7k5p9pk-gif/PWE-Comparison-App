import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDate, formatNumber, formatPercent } from './format';

// Intl verwendet teils geschützte Leerzeichen – für den Vergleich normalisieren.
const n = (s: string) => s.replace(/\s/g, ' ');

describe('Zahlenformat nach Sprache', () => {
  it('Euro-Beträge', () => {
    expect(n(formatCurrency(17000, 'de'))).toBe('17.000 €');
    expect(n(formatCurrency(17000, 'en'))).toBe('€17,000');
    expect(n(formatCurrency(17000, 'pt'))).toBe('17 000 €');
    expect(n(formatCurrency(0.21, 'de', 2))).toBe('0,21 €');
  });

  it('Zahlen und Prozent', () => {
    expect(n(formatNumber(1600, 'de'))).toBe('1.600');
    expect(n(formatNumber(1600, 'en'))).toBe('1,600');
    expect(n(formatPercent(0.23, 'de'))).toBe('23 %');
    expect(n(formatPercent(0.23, 'en'))).toBe('23%');
  });

  it('Datum', () => {
    expect(formatDate('2026-11-28', 'de')).toBe('28. November 2026');
    expect(formatDate('2026-11-28', 'en')).toBe('28 November 2026');
  });
});
