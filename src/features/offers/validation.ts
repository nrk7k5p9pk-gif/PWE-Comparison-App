import type { Offer } from '../../data/types';

/** Pflichtfelder der Schnell-Erfassung (reicht für alle Kennzahlen). */
export type QuickField = 'installer' | 'price' | 'modulePower' | 'moduleCount' | 'battery';
export type QuickErrors = Partial<Record<QuickField, true>>;

export function validateQuick(offer: Offer): QuickErrors {
  const errors: QuickErrors = {};
  if (offer.installer.trim() === '') errors.installer = true;
  if (offer.price === null || offer.price <= 0) errors.price = true;
  if (offer.modules.powerW === null || offer.modules.powerW <= 0) errors.modulePower = true;
  if (offer.modules.count === null || offer.modules.count <= 0) errors.moduleCount = true;
  if (offer.battery.usableKwh < 0) errors.battery = true;
  return errors;
}

export function isValid(errors: QuickErrors): boolean {
  return Object.keys(errors).length === 0;
}
