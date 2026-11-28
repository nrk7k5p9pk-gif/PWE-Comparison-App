import type { Assumptions, RoofOrientation, Shading } from './assumptions';
import { DEFAULT_ASSUMPTIONS, DEFAULT_VAT_RATE } from './assumptions';
import type { EconomicsResult } from './economics';
import { calculateEconomics } from './economics';
import { expectedAnnualProductionKwh, specificYield } from './production';
import type { EnergyFlows } from './selfConsumption';
import { calculateEnergyFlows } from './selfConsumption';
import type { MaybeEstimated } from './system';
import {
  pricePerKwp,
  pricePerKwpExcludingBattery,
  pricePerUsableBatteryKwh,
  systemSizeKwp,
} from './system';
import type { VatMode } from './vat';
import { toGrossPrice } from './vat';

/** Haushaltsdaten, die für die Rechnung nötig sind (Auszug aus dem Haushaltsprofil). */
export interface HouseholdInput {
  annualConsumptionKwh: number;
  electricityPriceEurPerKwh: number;
  daytimeShare: number;
  roofOrientation: RoofOrientation;
  shading: Shading;
  feedInTariffEurPerKwh: number;
}

/** Angebotsdaten, die für die Rechnung nötig sind (Auszug aus dem Angebot). */
export interface OfferInput {
  /** Preis wie im Angebot angegeben. */
  price: number;
  vatMode: VatMode;
  /** IVA-Satz (Standard 23 %). */
  vatRate?: number;
  modulePowerW: number;
  moduleCount: number;
  /** Nutzbare Speicherkapazität in kWh (0 = kein Speicher). */
  batteryUsableKwh: number;
  /** Speicherpreis brutto, falls im Angebot ausgewiesen. */
  batteryPriceGrossEur?: number;
  /** Vom Anbieter angegebene Jahresproduktion in kWh. */
  claimedAnnualProductionKwh?: number;
}

export interface OfferAnalysis {
  grossPriceEur: number;
  sizeKwp: number;
  pricePerKwpEur: number | null;
  pricePerKwpExcludingBatteryEur: MaybeEstimated | null;
  pricePerUsableBatteryKwhEur: MaybeEstimated | null;
  expectedAnnualProductionKwh: number;
  claimedSpecificYieldKwhPerKwp: number | null;
  firstYearFlows: EnergyFlows;
  economics: EconomicsResult;
}

/** Berechnet alle Kennzahlen eines Angebots für einen Haushalt (CLAUDE.md 4.3). */
export function analyzeOffer(
  offer: OfferInput,
  household: HouseholdInput,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
): OfferAnalysis {
  const grossPriceEur = toGrossPrice(offer.price, offer.vatMode, offer.vatRate ?? DEFAULT_VAT_RATE);
  const sizeKwp = systemSizeKwp(offer.modulePowerW, offer.moduleCount);
  const production = expectedAnnualProductionKwh(
    sizeKwp,
    household.roofOrientation,
    household.shading,
    assumptions,
  );

  return {
    grossPriceEur,
    sizeKwp,
    pricePerKwpEur: pricePerKwp(grossPriceEur, sizeKwp),
    pricePerKwpExcludingBatteryEur: pricePerKwpExcludingBattery(
      grossPriceEur,
      sizeKwp,
      offer.batteryUsableKwh,
      offer.batteryPriceGrossEur,
    ),
    pricePerUsableBatteryKwhEur: pricePerUsableBatteryKwh(
      offer.batteryUsableKwh,
      offer.batteryPriceGrossEur,
    ),
    expectedAnnualProductionKwh: production,
    claimedSpecificYieldKwhPerKwp:
      offer.claimedAnnualProductionKwh !== undefined
        ? specificYield(offer.claimedAnnualProductionKwh, sizeKwp)
        : null,
    firstYearFlows: calculateEnergyFlows(
      {
        productionKwh: production,
        consumptionKwh: household.annualConsumptionKwh,
        daytimeShare: household.daytimeShare,
        batteryUsableKwh: offer.batteryUsableKwh,
      },
      assumptions,
    ),
    economics: calculateEconomics(
      {
        investmentGrossEur: grossPriceEur,
        firstYearProductionKwh: production,
        consumptionKwh: household.annualConsumptionKwh,
        daytimeShare: household.daytimeShare,
        batteryUsableKwh: offer.batteryUsableKwh,
        electricityPriceEurPerKwh: household.electricityPriceEurPerKwh,
        feedInTariffEurPerKwh: household.feedInTariffEurPerKwh,
      },
      assumptions,
    ),
  };
}
