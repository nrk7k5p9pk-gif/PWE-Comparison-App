import type { RedFlagThresholds } from './assumptions';
import { DEFAULT_RED_FLAG_THRESHOLDS } from './assumptions';
import type { VatMode } from './vat';

/** Alle Warnsignale (CLAUDE.md 4.5). Texte stehen in den Übersetzungen unter `flags.<id>`. */
export const RED_FLAG_IDS = [
  'vatUnknown',
  'expired',
  'claimedYieldTooHigh',
  'priceAboveMarket',
  'priceBelowMarket',
  'downPaymentHigh',
  'dgegMissing',
  'telecontagemMissing',
  'installerWarrantyMissing',
  'installerWarrantyShort',
  'inverterWarrantyShort',
  'saltMistMissing',
  'batteryOversized',
] as const;
export type RedFlagId = (typeof RED_FLAG_IDS)[number];

/** Gewicht eines Warnsignals: „high“ = vor Vertragsabschluss unbedingt klären. */
export type RedFlagSeverity = 'high' | 'medium';

export interface RedFlag {
  id: RedFlagId;
  severity: RedFlagSeverity;
  /** Werte für den Hinweistext (Zahlen werden in der Oberfläche formatiert). */
  values: Record<string, number>;
}

export interface RedFlagInput {
  vatMode: VatMode;
  /** €/kWp ohne Speicheranteil (Speicherpreis ggf. geschätzt). */
  pricePerKwpExcludingBatteryEur: number | null;
  sizeKwp: number | null;
  claimedSpecificYieldKwhPerKwp: number | null;
  /** Anzahlung als Anteil (0–1). */
  downPaymentShare: number | null;
  scope: { dgegRegistration: boolean; telecontagem: boolean };
  installerWarrantyYears: number | null;
  inverterWarrantyYears: number | null;
  nearCoast: boolean;
  saltMistCertified: boolean;
  /** ISO-Datum „JJJJ-MM-TT“ oder null. */
  validUntil: string | null;
  today: string;
  batteryUsableKwh: number;
  /** Jahresüberschuss nach Direktverbrauch und Nachtverbrauch (für die sinnvolle Speichergröße). */
  annualSurplusKwh: number | null;
  annualNightConsumptionKwh: number | null;
}

const SEVERITY: Record<RedFlagId, RedFlagSeverity> = {
  vatUnknown: 'high',
  expired: 'high',
  claimedYieldTooHigh: 'high',
  priceAboveMarket: 'medium',
  priceBelowMarket: 'medium',
  downPaymentHigh: 'high',
  dgegMissing: 'high',
  telecontagemMissing: 'medium',
  installerWarrantyMissing: 'medium',
  installerWarrantyShort: 'high',
  inverterWarrantyShort: 'medium',
  saltMistMissing: 'medium',
  batteryOversized: 'medium',
};

/**
 * Sinnvolle Speichergröße in kWh: typischer täglicher Überschuss bzw. Nachtverbrauch –
 * der kleinere Wert (Fachwissen Abschnitt 8). `null`, wenn Angaben fehlen.
 */
export function usefulBatteryKwh(
  annualSurplusKwh: number | null,
  annualNightConsumptionKwh: number | null,
): number | null {
  if (annualSurplusKwh === null || annualNightConsumptionKwh === null) return null;
  return Math.min(annualSurplusKwh, annualNightConsumptionKwh) / 365;
}

/** Prüft ein Angebot gegen alle Regeln; Reihenfolge: wichtigste zuerst. */
export function findRedFlags(
  input: RedFlagInput,
  thresholds: RedFlagThresholds = DEFAULT_RED_FLAG_THRESHOLDS,
): RedFlag[] {
  const flags: RedFlag[] = [];
  const add = (id: RedFlagId, values: Record<string, number> = {}) =>
    flags.push({ id, severity: SEVERITY[id], values });

  if (input.vatMode === 'unknown') add('vatUnknown');

  if (input.validUntil !== null && input.validUntil < input.today) add('expired');

  if (
    input.claimedSpecificYieldKwhPerKwp !== null &&
    input.claimedSpecificYieldKwhPerKwp > thresholds.claimedYieldMaxKwhPerKwp
  ) {
    add('claimedYieldTooHigh', {
      value: input.claimedSpecificYieldKwhPerKwp,
      max: thresholds.claimedYieldMaxKwhPerKwp,
    });
  }

  const perKwp = input.pricePerKwpExcludingBatteryEur;
  if (perKwp !== null && perKwp > thresholds.marketPriceMaxEurPerKwp) {
    add('priceAboveMarket', { value: perKwp, max: thresholds.marketPriceMaxEurPerKwp });
  } else if (perKwp !== null && perKwp < thresholds.marketPriceMinEurPerKwp) {
    add('priceBelowMarket', { value: perKwp, min: thresholds.marketPriceMinEurPerKwp });
  }

  if (input.downPaymentShare !== null && input.downPaymentShare > thresholds.downPaymentMaxShare) {
    add('downPaymentHigh', { value: input.downPaymentShare, max: thresholds.downPaymentMaxShare });
  }

  if (!input.scope.dgegRegistration) add('dgegMissing');

  if (
    input.sizeKwp !== null &&
    input.sizeKwp >= thresholds.telecontagemFromKw &&
    !input.scope.telecontagem
  ) {
    add('telecontagemMissing', { kw: thresholds.telecontagemFromKw });
  }

  if (input.installerWarrantyYears === null) {
    add('installerWarrantyMissing', { min: thresholds.installerWarrantyMinYears });
  } else if (input.installerWarrantyYears < thresholds.installerWarrantyMinYears) {
    add('installerWarrantyShort', {
      value: input.installerWarrantyYears,
      min: thresholds.installerWarrantyMinYears,
    });
  }

  if (
    input.inverterWarrantyYears !== null &&
    input.inverterWarrantyYears < thresholds.inverterWarrantyMinYears
  ) {
    add('inverterWarrantyShort', {
      value: input.inverterWarrantyYears,
      min: thresholds.inverterWarrantyMinYears,
    });
  }

  if (input.nearCoast && !input.saltMistCertified) add('saltMistMissing');

  const useful = usefulBatteryKwh(input.annualSurplusKwh, input.annualNightConsumptionKwh);
  if (
    input.batteryUsableKwh > 0 &&
    useful !== null &&
    input.batteryUsableKwh > useful * (1 + thresholds.batteryOversizeTolerance)
  ) {
    add('batteryOversized', { value: input.batteryUsableKwh, useful });
  }

  const rank = (f: RedFlag) => (f.severity === 'high' ? 0 : 1);
  return flags.sort((a, b) => rank(a) - rank(b));
}
