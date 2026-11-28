import { describe, expect, it } from 'vitest';
import {
  formatCurrency,
  formatDate,
  formatInputNumber,
  formatNumber,
  formatPercent,
  parseNumber,
} from './format';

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

describe('Zahleneingabe nach Sprache', () => {
  it('Deutsch und Portugiesisch: Komma als Dezimalzeichen', () => {
    expect(parseNumber('0,21', 'de')).toBe(0.21);
    expect(parseNumber('17.000', 'de')).toBe(17000);
    expect(parseNumber('17.000,50', 'de')).toBe(17000.5);
    expect(parseNumber('17 000', 'pt')).toBe(17000);
    expect(parseNumber('0,035', 'pt')).toBe(0.035);
  });

  it('Englisch: Punkt als Dezimalzeichen', () => {
    expect(parseNumber('0.21', 'en')).toBe(0.21);
    expect(parseNumber('17,000', 'en')).toBe(17000);
    expect(parseNumber('€17,000.5', 'en')).toBe(17000.5);
  });

  it('toleriert das andere Dezimalzeichen', () => {
    expect(parseNumber('0.21', 'de')).toBe(0.21);
    expect(parseNumber('0,21', 'en')).toBe(0.21);
  });

  it('leer oder ungültig ergibt null', () => {
    expect(parseNumber('', 'de')).toBeNull();
    expect(parseNumber('abc', 'de')).toBeNull();
    expect(parseNumber('1,2,3', 'de')).toBeNull();
  });

  it('formatiert für Eingabefelder', () => {
    expect(n(formatInputNumber(17000, 'de'))).toBe('17.000');
    expect(n(formatInputNumber(0.21, 'de'))).toBe('0,21');
    expect(n(formatInputNumber(17000, 'en'))).toBe('17,000');
  });
});
