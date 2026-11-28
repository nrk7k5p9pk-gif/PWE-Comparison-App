import {
  DEFAULT_ANNUAL_CONSUMPTION_KWH,
  DEFAULT_DAYTIME_SHARE,
  DEFAULT_ELECTRICITY_PRICE_EUR_PER_KWH,
  DEFAULT_FEED_IN_TARIFF_EUR_PER_KWH,
  DEFAULT_VAT_RATE,
} from '../engine';
import type { HouseholdProfile, Offer, ScopeItem } from './types';
import { SCOPE_ITEMS } from './types';

/** Haushalt mit den Standardwerten aus dem Fachwissen (alle editierbar). */
export function defaultProfile(): HouseholdProfile {
  return {
    annualConsumptionKwh: DEFAULT_ANNUAL_CONSUMPTION_KWH,
    electricityPriceEurPerKwh: DEFAULT_ELECTRICITY_PRICE_EUR_PER_KWH,
    tariff: 'simple',
    daytimeShare: DEFAULT_DAYTIME_SHARE,
    roofOrientation: 'south',
    roofTiltDeg: null,
    shading: 'none',
    nearCoast: false,
    plans: { electricCar: false, heatPump: false, pool: false, airConditioning: false },
    feedInTariffEurPerKwh: DEFAULT_FEED_IN_TARIFF_EUR_PER_KWH,
    updatedAt: null,
  };
}

export function emptyScope(): Record<ScopeItem, boolean> {
  return Object.fromEntries(SCOPE_ITEMS.map((k) => [k, false])) as Record<ScopeItem, boolean>;
}

/** Eindeutige ID (crypto.randomUUID, wo verfügbar). */
export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Leeres Angebot – Startpunkt für Assistent und Formular. */
export function emptyOffer(now = new Date()): Offer {
  const iso = now.toISOString();
  return {
    id: newId(),
    isDemo: false,
    createdAt: iso,
    updatedAt: iso,
    installer: '',
    offerDate: iso.slice(0, 10),
    validUntil: null,
    price: null,
    vatMode: 'included',
    vatRate: DEFAULT_VAT_RATE,
    downPaymentPercent: null,
    paymentPlan: '',
    modules: {
      brand: '',
      model: '',
      powerW: null,
      count: null,
      type: null,
      saltMistCertified: false,
    },
    inverter: {
      brand: '',
      model: '',
      powerKw: null,
      hybrid: false,
      phases: null,
      topology: 'string',
    },
    battery: { brand: '', model: '', usableKwh: 0, backup: false, priceGrossEur: null },
    scope: emptyScope(),
    warranties: {
      moduleProductYears: null,
      modulePerformanceYears: null,
      modulePerformanceEndPercent: null,
      inverterYears: null,
      batteryYears: null,
      batteryCycles: null,
      installerYears: null,
    },
    claimedAnnualProductionKwh: null,
    installationPeriod: '',
    notes: '',
    attachments: [],
  };
}

/** Ergänzt fehlende Felder (z. B. aus einer älteren App-Version gespeicherte Angebote). */
export function normalizeOffer(stored: Partial<Offer> & { id: string }): Offer {
  const base = emptyOffer();
  return {
    ...base,
    ...stored,
    modules: { ...base.modules, ...stored.modules },
    inverter: { ...base.inverter, ...stored.inverter },
    battery: { ...base.battery, ...stored.battery },
    scope: { ...base.scope, ...stored.scope },
    warranties: { ...base.warranties, ...stored.warranties },
    attachments: stored.attachments ?? [],
  };
}
