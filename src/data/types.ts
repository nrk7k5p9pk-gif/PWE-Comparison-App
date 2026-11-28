import type { RoofOrientation, Shading, VatMode } from '../engine';

/** Tarif laut Stromrechnung (CLAUDE.md 4.1). */
export type Tariff = 'simple' | 'biHourly' | 'triHourly';

export interface HouseholdPlans {
  electricCar: boolean;
  heatPump: boolean;
  pool: boolean;
  airConditioning: boolean;
}

/** Haushaltsprofil – einmal ausfüllen, gilt für alle Angebote (CLAUDE.md 4.1). */
export interface HouseholdProfile {
  annualConsumptionKwh: number;
  electricityPriceEurPerKwh: number;
  tariff: Tariff;
  /** Anteil des Verbrauchs tagsüber (0–1). */
  daytimeShare: number;
  roofOrientation: RoofOrientation;
  /** Dachneigung in Grad (nur Information, fließt noch nicht in die Rechnung ein). */
  roofTiltDeg: number | null;
  shading: Shading;
  /** Weniger als 1 km zum Meer. */
  nearCoast: boolean;
  plans: HouseholdPlans;
  feedInTariffEurPerKwh: number;
  /** Zeitpunkt der letzten Änderung durch den Nutzer; `null` = noch Standardwerte. */
  updatedAt: string | null;
}

export type ModuleType = 'mono' | 'bifacial' | 'glassGlass';
export type InverterPhases = 'single' | 'three';
export type InverterTopology = 'string' | 'optimizers' | 'micro';

/** Leistungsumfang als Checkliste (CLAUDE.md 4.2). */
export const SCOPE_ITEMS = [
  'mounting',
  'scaffolding',
  'cabling',
  'meterCabinet',
  'dgegRegistration',
  'telecontagem',
  'monitoringApp',
  'disposal',
  'cleaning',
  'wallbox',
] as const;
export type ScopeItem = (typeof SCOPE_ITEMS)[number];

export interface OfferModules {
  brand: string;
  model: string;
  powerW: number | null;
  count: number | null;
  type: ModuleType | null;
  /** Salznebel-Zertifizierung IEC 61701 angegeben. */
  saltMistCertified: boolean;
}

export interface OfferInverter {
  brand: string;
  model: string;
  powerKw: number | null;
  hybrid: boolean;
  phases: InverterPhases | null;
  topology: InverterTopology;
}

export interface OfferBattery {
  brand: string;
  model: string;
  /** Nutzbare Kapazität in kWh; 0 = kein Speicher. */
  usableKwh: number;
  backup: boolean;
  /** Speicherpreis brutto, falls im Angebot einzeln ausgewiesen. */
  priceGrossEur: number | null;
}

export interface OfferWarranties {
  moduleProductYears: number | null;
  modulePerformanceYears: number | null;
  modulePerformanceEndPercent: number | null;
  inverterYears: number | null;
  batteryYears: number | null;
  batteryCycles: number | null;
  installerYears: number | null;
}

/** Angehängtes Foto/PDF des Angebots; die Datei selbst liegt in IndexedDB (siehe attachments.ts). */
export interface AttachmentMeta {
  id: string;
  name: string;
  type: string;
  size: number;
}

/** Ein Angebot (CLAUDE.md 4.2). */
export interface Offer {
  id: string;
  /** Beispiel-Angebot (Demo) – in der App deutlich markiert. */
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;

  installer: string;
  offerDate: string | null;
  validUntil: string | null;

  /** Preis wie im Angebot angegeben. */
  price: number | null;
  vatMode: VatMode;
  vatRate: number;
  downPaymentPercent: number | null;
  paymentPlan: string;

  modules: OfferModules;
  inverter: OfferInverter;
  battery: OfferBattery;
  scope: Record<ScopeItem, boolean>;
  warranties: OfferWarranties;

  /** Vom Anbieter angegebene Jahresproduktion in kWh. */
  claimedAnnualProductionKwh: number | null;
  /** Installationszeitraum in Wochen (frei, z. B. „4–6“). */
  installationPeriod: string;
  notes: string;
  attachments: AttachmentMeta[];
}
