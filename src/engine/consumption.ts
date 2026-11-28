import { assertNonNegative } from './math';

/**
 * Schätzt den Jahresverbrauch aus dem monatlichen Rechnungsbetrag (CLAUDE.md 4.1):
 * Monatsbetrag × 12 ÷ Strompreis. Grobe Schätzung – Grundgebühren werden nicht abgezogen,
 * der Verbrauch wird daher eher etwas überschätzt. Ergebnis auf 10 kWh gerundet.
 * `null`, wenn kein Strompreis bekannt ist.
 */
export function estimateAnnualConsumptionFromMonthlyBill(
  monthlyBillEur: number,
  electricityPriceEurPerKwh: number,
): number | null {
  assertNonNegative(monthlyBillEur, 'monthlyBillEur');
  assertNonNegative(electricityPriceEurPerKwh, 'electricityPriceEurPerKwh');
  if (electricityPriceEurPerKwh === 0) return null;
  return Math.round((monthlyBillEur * 12) / electricityPriceEurPerKwh / 10) * 10;
}
