import type { Assumptions, HouseholdInput, OfferAnalysis, OfferInput } from '../engine';
import { DEFAULT_ASSUMPTIONS, analyzeOffer, systemSizeKwp, toGrossPrice } from '../engine';
import type { HouseholdProfile, Offer } from './types';

/** Anlagengröße in kWp aus Modulleistung × Anzahl; `null`, wenn unvollständig. */
export function offerSizeKwp(offer: Offer): number | null {
  const { powerW, count } = offer.modules;
  if (powerW === null || count === null || powerW <= 0 || count <= 0) return null;
  return systemSizeKwp(powerW, count);
}

/** Bruttopreis; `null`, wenn kein Preis angegeben ist. */
export function offerGrossPrice(offer: Offer): number | null {
  if (offer.price === null) return null;
  return toGrossPrice(offer.price, offer.vatMode, offer.vatRate);
}

/** Bruttopreis pro kWp; `null`, wenn Preis oder Größe fehlen. */
export function offerPricePerKwp(offer: Offer): number | null {
  const gross = offerGrossPrice(offer);
  const kwp = offerSizeKwp(offer);
  return gross !== null && kwp ? gross / kwp : null;
}

/** Ist das Angebot vollständig genug für die Kennzahlen (Preis + Module)? */
export function isAnalyzable(offer: Offer): boolean {
  return offer.price !== null && offerSizeKwp(offer) !== null;
}

export function toOfferInput(offer: Offer): OfferInput | null {
  if (!isAnalyzable(offer) || offer.price === null) return null;
  const { powerW, count } = offer.modules;
  return {
    price: offer.price,
    vatMode: offer.vatMode,
    vatRate: offer.vatRate,
    modulePowerW: powerW ?? 0,
    moduleCount: count ?? 0,
    batteryUsableKwh: offer.battery.usableKwh,
    batteryPriceGrossEur: offer.battery.priceGrossEur ?? undefined,
    claimedAnnualProductionKwh: offer.claimedAnnualProductionKwh ?? undefined,
  };
}

export function toHouseholdInput(profile: HouseholdProfile): HouseholdInput {
  return {
    annualConsumptionKwh: profile.annualConsumptionKwh,
    electricityPriceEurPerKwh: profile.electricityPriceEurPerKwh,
    daytimeShare: profile.daytimeShare,
    roofOrientation: profile.roofOrientation,
    shading: profile.shading,
    feedInTariffEurPerKwh: profile.feedInTariffEurPerKwh,
  };
}

/** Alle Kennzahlen eines Angebots für den Haushalt; `null`, wenn Angaben fehlen. */
export function analyzeStoredOffer(
  offer: Offer,
  profile: HouseholdProfile,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
): OfferAnalysis | null {
  const input = toOfferInput(offer);
  return input ? analyzeOffer(input, toHouseholdInput(profile), assumptions) : null;
}
