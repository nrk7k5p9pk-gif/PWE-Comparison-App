import type {
  Assumptions,
  OfferAnalysis,
  RedFlag,
  RedFlagThresholds,
  ScoreResult,
  ScoreWeights,
} from '../engine';
import {
  DEFAULT_ASSUMPTIONS,
  DEFAULT_RED_FLAG_THRESHOLDS,
  DEFAULT_SCORE_WEIGHTS,
  findRedFlags,
  scoreOffer,
} from '../engine';
import { analyzeStoredOffer, offerSizeKwp } from './analysis';
import { KNOWN_BRANDS, brandStatus } from './components';
import type { HouseholdProfile, Offer } from './types';
import { SCOPE_ITEMS } from './types';

/** Alle Rechengrundlagen – Standard aus dem Fachwissen, im Experten-Modus änderbar. */
export interface CalcSettings {
  assumptions: Assumptions;
  thresholds: RedFlagThresholds;
  weights: ScoreWeights;
}

export const DEFAULT_CALC_SETTINGS: CalcSettings = {
  assumptions: DEFAULT_ASSUMPTIONS,
  thresholds: DEFAULT_RED_FLAG_THRESHOLDS,
  weights: DEFAULT_SCORE_WEIGHTS,
};

/**
 * Eigene Werte aus dem Experten-Modus – gespeichert als Abweichung vom Standard. So folgen alle
 * nicht geänderten Werte automatisch neuen Standardwerten (z. B. nach einem Fachwissen-Update).
 */
export interface CalcOverrides {
  assumptions: Partial<Omit<Assumptions, 'orientationFactors' | 'shadingFactors'>>;
  orientationFactors: Partial<Assumptions['orientationFactors']>;
  shadingFactors: Partial<Assumptions['shadingFactors']>;
  thresholds: Partial<RedFlagThresholds>;
  weights: Partial<ScoreWeights>;
}

export const EMPTY_OVERRIDES: CalcOverrides = {
  assumptions: {},
  orientationFactors: {},
  shadingFactors: {},
  thresholds: {},
  weights: {},
};

/** Entfernt `undefined`-Einträge (zurückgesetzte Werte). */
function defined<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
}

/** Standardwerte + eigene Werte = Rechengrundlagen. */
export function mergeCalc(overrides: CalcOverrides = EMPTY_OVERRIDES): CalcSettings {
  const d = DEFAULT_CALC_SETTINGS;
  return {
    assumptions: {
      ...d.assumptions,
      ...defined(overrides.assumptions),
      orientationFactors: {
        ...d.assumptions.orientationFactors,
        ...defined(overrides.orientationFactors),
      },
      shadingFactors: { ...d.assumptions.shadingFactors, ...defined(overrides.shadingFactors) },
    },
    thresholds: { ...d.thresholds, ...defined(overrides.thresholds) },
    weights: { ...d.weights, ...defined(overrides.weights) },
  };
}

/** Anzahl geänderter Werte (für „X eigene Werte“). */
export function countOverrides(overrides: CalcOverrides): number {
  return Object.values(overrides).reduce(
    (n, group: object) => n + Object.values(group).filter((v) => v !== undefined).length,
    0,
  );
}

export interface OfferEvaluation {
  analysis: OfferAnalysis | null;
  flags: RedFlag[];
  /** `null`, wenn für Kennzahlen Angaben fehlen. */
  score: ScoreResult | null;
}

/** Leistungen, die für die Bewertung zählen (Wallbox ist ein Extra). */
const SCORED_SCOPE = SCOPE_ITEMS.filter((k) => k !== 'wallbox');

export function scopeShare(offer: Offer): number {
  return SCORED_SCOPE.filter((k) => offer.scope[k]).length / SCORED_SCOPE.length;
}

export function todayIso(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Kennzahlen, Warnsignale und Gesamtbewertung eines Angebots für den Haushalt. */
export function evaluateOffer(
  offer: Offer,
  profile: HouseholdProfile,
  settings: CalcSettings = DEFAULT_CALC_SETTINGS,
  today: string = todayIso(),
): OfferEvaluation {
  const analysis = analyzeStoredOffer(offer, profile, settings.assumptions);
  const flows = analysis?.firstYearFlows;
  const night = profile.annualConsumptionKwh * (1 - profile.daytimeShare);
  const surplus = flows ? flows.productionKwh - flows.directSelfConsumptionKwh : null;

  const flags = findRedFlags(
    {
      vatMode: offer.vatMode,
      pricePerKwpExcludingBatteryEur: analysis?.pricePerKwpExcludingBatteryEur?.value ?? null,
      sizeKwp: offerSizeKwp(offer),
      claimedSpecificYieldKwhPerKwp: analysis?.claimedSpecificYieldKwhPerKwp ?? null,
      downPaymentShare: offer.downPaymentPercent !== null ? offer.downPaymentPercent / 100 : null,
      scope: {
        dgegRegistration: offer.scope.dgegRegistration,
        telecontagem: offer.scope.telecontagem,
      },
      installerWarrantyYears: offer.warranties.installerYears,
      inverterWarrantyYears: offer.warranties.inverterYears,
      nearCoast: profile.nearCoast,
      saltMistCertified: offer.modules.saltMistCertified,
      validUntil: offer.validUntil,
      today,
      batteryUsableKwh: offer.battery.usableKwh,
      annualSurplusKwh: surplus,
      annualNightConsumptionKwh: night,
    },
    settings.thresholds,
  );

  if (!analysis || !flows) return { analysis, flags, score: null };

  const hasBattery = offer.battery.usableKwh > 0;
  const score = scoreOffer(
    {
      pricePerKwpExcludingBatteryEur: analysis.pricePerKwpExcludingBatteryEur?.value ?? null,
      paybackYears: analysis.economics.paybackYears,
      moduleBrand: brandStatus(offer.modules.brand, KNOWN_BRANDS.modules),
      inverterBrand: brandStatus(offer.inverter.brand, KNOWN_BRANDS.inverters),
      batteryBrand: hasBattery ? brandStatus(offer.battery.brand, KNOWN_BRANDS.batteries) : null,
      warranties: {
        moduleProductYears: offer.warranties.moduleProductYears,
        modulePerformanceYears: offer.warranties.modulePerformanceYears,
        inverterYears: offer.warranties.inverterYears,
        batteryYears: offer.warranties.batteryYears,
        installerYears: offer.warranties.installerYears,
      },
      scopeShare: scopeShare(offer),
      autarkyRate: flows.autarkyRate,
      selfConsumptionRate: flows.selfConsumptionRate,
      batteryOversized: flags.some((f) => f.id === 'batteryOversized'),
      redFlags: {
        high: flags.filter((f) => f.severity === 'high').length,
        medium: flags.filter((f) => f.severity === 'medium').length,
      },
    },
    settings.weights,
    settings.thresholds,
  );

  return { analysis, flags, score };
}
