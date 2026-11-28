import { DEFAULT_VAT_RATE } from './assumptions';
import { assertNonNegative, assertShare, roundToCents } from './math';

/**
 * Wie der Preis im Angebot angegeben ist:
 * - `included`: inkl. IVA (brutto)
 * - `excluded`: zzgl. IVA (netto)
 * - `unknown`: Angebot sagt nichts dazu (→ Red Flag; gerechnet wird wie angegeben)
 */
export type VatMode = 'included' | 'excluded' | 'unknown';

/**
 * Rechnet einen Angebotspreis in den Bruttopreis um. Die App rechnet intern immer brutto.
 * Bei `unknown` wird der Betrag unverändert übernommen – der echte Preis kann also höher sein.
 *
 * @example toGrossPrice(14800, 'excluded') // 18204
 */
export function toGrossPrice(
  price: number,
  vatMode: VatMode,
  vatRate: number = DEFAULT_VAT_RATE,
): number {
  assertNonNegative(price, 'price');
  assertShare(vatRate, 'vatRate');
  if (vatMode === 'excluded') return roundToCents(price * (1 + vatRate));
  return roundToCents(price);
}

/** Rechnet einen Bruttopreis in den Nettopreis um. */
export function toNetPrice(grossPrice: number, vatRate: number = DEFAULT_VAT_RATE): number {
  assertNonNegative(grossPrice, 'grossPrice');
  assertShare(vatRate, 'vatRate');
  return roundToCents(grossPrice / (1 + vatRate));
}

/** IVA-Betrag, der in einem Bruttopreis enthalten ist. */
export function vatAmountFromGross(grossPrice: number, vatRate: number = DEFAULT_VAT_RATE): number {
  return roundToCents(grossPrice - toNetPrice(grossPrice, vatRate));
}
