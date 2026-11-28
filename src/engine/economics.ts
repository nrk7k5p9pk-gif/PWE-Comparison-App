import type { Assumptions } from './assumptions';
import { DEFAULT_ASSUMPTIONS } from './assumptions';
import { assertNonNegative } from './math';
import { productionInYearKwh } from './production';
import type { EnergyFlows } from './selfConsumption';
import { calculateEnergyFlows } from './selfConsumption';

export interface EconomicsInput {
  /** Investition brutto in € (Jahr 0). */
  investmentGrossEur: number;
  /** Produktion im ersten Jahr in kWh. */
  firstYearProductionKwh: number;
  consumptionKwh: number;
  daytimeShare: number;
  batteryUsableKwh: number;
  /** Strompreis im ersten Jahr (€/kWh inkl. Steuern). */
  electricityPriceEurPerKwh: number;
  /** Einspeisevergütung (€/kWh), über die Laufzeit konstant angenommen. */
  feedInTariffEurPerKwh: number;
}

export interface YearResult {
  /** Jahr ab Inbetriebnahme (1 = erstes Jahr). */
  year: number;
  productionKwh: number;
  flows: EnergyFlows;
  electricityPriceEurPerKwh: number;
  /** Ersparnis durch nicht gekauften Netzstrom. */
  savingsEur: number;
  /** Erlös aus Einspeisung. */
  feedInRevenueEur: number;
  /** Laufende Kosten (Wartung, Wechselrichter-Tausch). */
  costsEur: number;
  /** Netto-Cashflow des Jahres. */
  netCashflowEur: number;
  /** Kumulierter Cashflow inkl. Investition (startet negativ). */
  cumulativeCashflowEur: number;
}

export interface EconomicsResult {
  years: YearResult[];
  /** Ersparnis im ersten Jahr (ohne Einspeisung). */
  firstYearSavingsEur: number;
  /** Einspeiseerlös im ersten Jahr. */
  firstYearFeedInRevenueEur: number;
  /** Amortisationszeit in Jahren (mit Nachkommastellen); `null`, wenn nicht im Betrachtungszeitraum. */
  paybackYears: number | null;
  /** Gewinn/Verlust nach 20 Jahren (kumulierter Cashflow); `null`, wenn der Zeitraum kürzer ist. */
  profitAfter20YearsEur: number | null;
  /** Gewinn/Verlust nach 25 Jahren; `null`, wenn der Zeitraum kürzer ist. */
  profitAfter25YearsEur: number | null;
  /** Barwert aller Cashflows inkl. Investition (Kapitalwert). */
  netPresentValueEur: number;
  /** Stromgestehungskosten in €/kWh (abgezinste Kosten / abgezinste Produktion). `null` ohne Produktion. */
  lcoeEurPerKwh: number | null;
}

/** Kumulierter Cashflow am Ende des Jahres `year`, falls vorhanden. */
function cumulativeAt(years: YearResult[], year: number): number | null {
  return years.find((y) => y.year === year)?.cumulativeCashflowEur ?? null;
}

/**
 * Jahr-für-Jahr-Rechnung über den Betrachtungszeitraum:
 * - Produktion sinkt jährlich um die Moduldegradation.
 * - Strompreis steigt jährlich um die angenommene Steigerung.
 * - Einspeisevergütung bleibt konstant.
 * - Kosten: Wartung jedes Jahr, Wechselrichter-Tausch einmal im angegebenen Jahr.
 */
export function calculateEconomics(
  input: EconomicsInput,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
): EconomicsResult {
  assertNonNegative(input.investmentGrossEur, 'investmentGrossEur');
  assertNonNegative(input.electricityPriceEurPerKwh, 'electricityPriceEurPerKwh');
  assertNonNegative(input.feedInTariffEurPerKwh, 'feedInTariffEurPerKwh');

  const years: YearResult[] = [];
  let cumulative = -input.investmentGrossEur;
  let paybackYears: number | null = input.investmentGrossEur === 0 ? 0 : null;
  let npv = -input.investmentGrossEur;
  let discountedCosts = input.investmentGrossEur;
  let discountedProduction = 0;

  for (let year = 1; year <= assumptions.analysisYears; year++) {
    const productionKwh = productionInYearKwh(
      input.firstYearProductionKwh,
      year,
      assumptions.moduleDegradationPerYear,
    );
    const flows = calculateEnergyFlows(
      {
        productionKwh,
        consumptionKwh: input.consumptionKwh,
        daytimeShare: input.daytimeShare,
        batteryUsableKwh: input.batteryUsableKwh,
      },
      assumptions,
    );
    const price =
      input.electricityPriceEurPerKwh *
      Math.pow(1 + assumptions.electricityPriceIncreasePerYear, year - 1);
    const savingsEur = flows.selfConsumptionKwh * price;
    const feedInRevenueEur = flows.feedInKwh * input.feedInTariffEurPerKwh;
    const replacement =
      year === assumptions.inverterReplacementYear ? assumptions.inverterReplacementCostEur : 0;
    const costsEur = assumptions.maintenanceCostEurPerYear + replacement;
    const netCashflowEur = savingsEur + feedInRevenueEur - costsEur;

    const previous = cumulative;
    cumulative += netCashflowEur;
    if (paybackYears === null && previous < 0 && cumulative >= 0 && netCashflowEur > 0) {
      paybackYears = year - 1 + -previous / netCashflowEur;
    }

    const discount = Math.pow(1 + assumptions.discountRate, year);
    npv += netCashflowEur / discount;
    discountedCosts += costsEur / discount;
    discountedProduction += productionKwh / discount;

    years.push({
      year,
      productionKwh,
      flows,
      electricityPriceEurPerKwh: price,
      savingsEur,
      feedInRevenueEur,
      costsEur,
      netCashflowEur,
      cumulativeCashflowEur: cumulative,
    });
  }

  const first = years[0];
  return {
    years,
    firstYearSavingsEur: first?.savingsEur ?? 0,
    firstYearFeedInRevenueEur: first?.feedInRevenueEur ?? 0,
    paybackYears,
    profitAfter20YearsEur: cumulativeAt(years, 20),
    profitAfter25YearsEur: cumulativeAt(years, 25),
    netPresentValueEur: npv,
    lcoeEurPerKwh: discountedProduction > 0 ? discountedCosts / discountedProduction : null,
  };
}
