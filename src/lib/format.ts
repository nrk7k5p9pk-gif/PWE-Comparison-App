import type { Language } from '../i18n/languages';
import { LOCALES } from '../i18n/languages';

/** Geldbetrag in Euro im Format der Sprache, z. B. „18.204 €“ (de) oder „€18,204“ (en). */
export function formatCurrency(value: number, language: Language, fractionDigits = 0): string {
  return new Intl.NumberFormat(LOCALES[language], {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

/** Zahl im Format der Sprache. */
export function formatNumber(value: number, language: Language, fractionDigits = 0): string {
  return new Intl.NumberFormat(LOCALES[language], {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

/** Anteil (0–1) als Prozent, z. B. 0.23 → „23 %“ (de) oder „23%“ (en). */
export function formatPercent(share: number, language: Language, fractionDigits = 0): string {
  return new Intl.NumberFormat(LOCALES[language], {
    style: 'percent',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(share);
}

/** Datum (ISO „JJJJ-MM-TT“) im langen Format der Sprache, z. B. „28. November 2026“. */
export function formatDate(isoDate: string, language: Language): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
  return new Intl.DateTimeFormat(LOCALES[language], { dateStyle: 'long', timeZone: 'UTC' }).format(
    date,
  );
}

/** Dezimaltrennzeichen der Sprache („,“ für de/pt, „.“ für en). */
export function decimalSeparator(language: Language): string {
  return (
    new Intl.NumberFormat(LOCALES[language]).formatToParts(1.5).find((p) => p.type === 'decimal')
      ?.value ?? '.'
  );
}

/**
 * Liest eine Zahl, wie Menschen sie eintippen: „17.000“ oder „17 000“ (de/pt), „17,000“ (en),
 * „0,21“ (de/pt) oder „0.21“ (en). Toleriert auch den jeweils anderen Dezimalpunkt, solange er
 * nicht wie eine Tausendergruppe aussieht. Leer oder ungültig → `null`.
 */
export function parseNumber(text: string, language: Language): number | null {
  let s = text.replace(/[\s€%]/g, '');
  if (s === '' || s === '-') return null;
  const dec = decimalSeparator(language);
  const group = dec === ',' ? '.' : ',';
  if (s.includes(dec)) {
    s = s.split(group).join('').replace(dec, '.');
  } else if (s.includes(group)) {
    // Nur das „andere“ Zeichen: Tausendergruppe, wenn genau 3 Ziffern folgen – sonst Dezimalzeichen.
    const groupsOk = s
      .split(group)
      .slice(1)
      .every((part) => part.length === 3);
    s = groupsOk ? s.split(group).join('') : s.replace(group, '.');
  }
  if (!/^-?\d*\.?\d+$|^-?\d+\.?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Zahl für ein Eingabefeld (mit Tausendertrennung, ohne Einheit). */
export function formatInputNumber(
  value: number,
  language: Language,
  maxFractionDigits = 2,
): string {
  return new Intl.NumberFormat(LOCALES[language], {
    maximumFractionDigits: maxFractionDigits,
  }).format(value);
}
