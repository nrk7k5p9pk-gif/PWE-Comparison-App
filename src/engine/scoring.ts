import type { RedFlagThresholds, ScoreCategory, ScoreWeights } from './assumptions';
import {
  DEFAULT_RED_FLAG_THRESHOLDS,
  DEFAULT_SCORE_WEIGHTS,
  SCORE_BANDS,
  SCORE_CATEGORIES,
  SCORE_SCALES,
  WARRANTY_GUIDE,
} from './assumptions';

/** Marke einer Komponente: bekannt (Fachwissen Abschnitt 9), andere Marke oder nicht angegeben. */
export type BrandStatus = 'known' | 'other' | 'missing';

export interface ScoreInput {
  pricePerKwpExcludingBatteryEur: number | null;
  paybackYears: number | null;
  moduleBrand: BrandStatus;
  inverterBrand: BrandStatus;
  /** `null` = kein Speicher. */
  batteryBrand: BrandStatus | null;
  warranties: {
    moduleProductYears: number | null;
    modulePerformanceYears: number | null;
    inverterYears: number | null;
    batteryYears: number | null;
    installerYears: number | null;
  };
  /** Anteil der Leistungen, die enthalten sind (0–1). */
  scopeShare: number;
  autarkyRate: number;
  selfConsumptionRate: number;
  batteryOversized: boolean;
  /** Anzahl der Warnsignale – jedes kostet Punkte (wichtig / weiteres). */
  redFlags: { high: number; medium: number };
}

export type ScoreBand = 'good' | 'warn' | 'bad';

export interface ScoreResult {
  /** 0–100, gerundet. */
  total: number;
  band: ScoreBand;
  /** Punkte je Kategorie (0–100). */
  categories: Record<ScoreCategory, number>;
  /** Gewichteter Durchschnitt der Kategorien vor dem Abzug für Warnsignale. */
  weighted: number;
  /** Abzug für Warnsignale in Punkten. */
  penalty: number;
}

const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, n));

/**
 * Punkte für eine Garantie: ab `ideal` 100, ab `min` 70–100, darunter anteilig bis 0.
 * Ohne Angabe 0 Punkte.
 */
export function warrantyPoints(value: number | null, min: number, ideal = min): number {
  if (value === null) return 0;
  if (value >= ideal) return 100;
  if (value >= min) return 70 + (30 * (value - min)) / (ideal - min);
  return clamp((70 * value) / min);
}

/** Preis/Leistung: bis Korridor-Untergrenze 100, an der Obergrenze 50, eine Korridorbreite darüber 0. */
export function pricePoints(
  perKwp: number | null,
  thresholds: Pick<RedFlagThresholds, 'marketPriceMinEurPerKwp' | 'marketPriceMaxEurPerKwp'>,
): number {
  if (perKwp === null) return 0;
  const { marketPriceMinEurPerKwp: min, marketPriceMaxEurPerKwp: max } = thresholds;
  return clamp(100 - ((perKwp - min) / (max - min)) * 50);
}

/** Wirtschaftlichkeit: Amortisation bis 6 Jahre 100, ab 20 Jahren 0 (linear dazwischen). */
export function economicsPoints(paybackYears: number | null): number {
  if (paybackYears === null) return 0;
  const { paybackBestYears: best, paybackWorstYears: worst } = SCORE_SCALES;
  return clamp(((worst - paybackYears) / (worst - best)) * 100);
}

const brandPoints = (s: BrandStatus) =>
  s === 'known'
    ? SCORE_SCALES.componentKnown
    : s === 'other'
      ? SCORE_SCALES.componentOther
      : SCORE_SCALES.componentMissing;

const average = (values: number[]) =>
  values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;

export function categoryPoints(
  input: ScoreInput,
  thresholds: RedFlagThresholds = DEFAULT_RED_FLAG_THRESHOLDS,
): Record<ScoreCategory, number> {
  const w = input.warranties;
  const warranty = [
    warrantyPoints(
      w.moduleProductYears,
      WARRANTY_GUIDE.moduleProductYears.min,
      WARRANTY_GUIDE.moduleProductYears.max,
    ),
    warrantyPoints(
      w.modulePerformanceYears,
      WARRANTY_GUIDE.modulePerformanceYears.min,
      WARRANTY_GUIDE.modulePerformanceYears.max,
    ),
    warrantyPoints(w.inverterYears, thresholds.inverterWarrantyMinYears),
    warrantyPoints(w.installerYears, thresholds.installerWarrantyMinYears),
  ];
  if (input.batteryBrand !== null) {
    warranty.push(warrantyPoints(w.batteryYears, WARRANTY_GUIDE.batteryYearsMin));
  }

  const components = [brandPoints(input.moduleBrand), brandPoints(input.inverterBrand)];
  if (input.batteryBrand !== null) components.push(brandPoints(input.batteryBrand));

  const fit =
    100 *
    (0.5 * input.autarkyRate + 0.5 * input.selfConsumptionRate) *
    (input.batteryOversized ? SCORE_SCALES.oversizedBatteryFactor : 1);

  return {
    price: pricePoints(input.pricePerKwpExcludingBatteryEur, thresholds),
    economics: economicsPoints(input.paybackYears),
    components: average(components),
    warranties: average(warranty),
    scope: clamp(input.scopeShare * 100),
    fit: clamp(fit),
  };
}

export function scoreBand(total: number): ScoreBand {
  return total >= SCORE_BANDS.good ? 'good' : total >= SCORE_BANDS.warn ? 'warn' : 'bad';
}

/**
 * Gesamtbewertung 0–100 (CLAUDE.md 4.4): gewichteter Durchschnitt der Kategorien, minus ein
 * Abzug je Warnsignal. Gewichte werden normiert; Kategorien mit Gewicht 0 zählen nicht.
 */
export function scoreOffer(
  input: ScoreInput,
  weights: ScoreWeights = DEFAULT_SCORE_WEIGHTS,
  thresholds: RedFlagThresholds = DEFAULT_RED_FLAG_THRESHOLDS,
): ScoreResult {
  const categories = categoryPoints(input, thresholds);
  const weightSum = SCORE_CATEGORIES.reduce((s, c) => s + Math.max(0, weights[c]), 0);
  const total =
    weightSum > 0
      ? SCORE_CATEGORIES.reduce((s, c) => s + categories[c] * Math.max(0, weights[c]), 0) /
        weightSum
      : 0;
  const penalty =
    input.redFlags.high * SCORE_SCALES.redFlagPenaltyHigh +
    input.redFlags.medium * SCORE_SCALES.redFlagPenaltyMedium;
  const rounded = Math.round(clamp(total - penalty));
  return {
    total: rounded,
    band: scoreBand(rounded),
    categories,
    weighted: Math.round(total),
    penalty,
  };
}
