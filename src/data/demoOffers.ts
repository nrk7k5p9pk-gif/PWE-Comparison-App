import { DEFAULT_VAT_RATE } from '../engine';
import { emptyOffer, emptyScope } from './defaults';
import type { Offer } from './types';

/**
 * Drei erfundene Test-Angebote – nur für automatische Tests, die App zeigt sie nicht mehr an
 * (seit v0.7.0 zählen nur echte Firmenpreise und eigene Angebote). Größen und Preise liegen in den Korridoren aus docs/fachwissen-algarve.md:
 * - A: 17.000 € inkl. IVA, mit Speicher (Beispielpreis aus dem Fachwissen)
 * - B: 14.800 € zzgl. IVA = 18.204 € brutto (IVA-Beispiel aus dem Fachwissen), großer Speicher,
 *      optimistische Ertragsangabe und hohe Anzahlung
 * - C: kleine Anlage ohne Speicher, 1.833 €/kWp (im Marktkorridor 1.300–2.000 €/kWp)
 */
export const DEMO_IDS = ['demo-a', 'demo-b', 'demo-c'] as const;

export function demoOffers(now = new Date()): Offer[] {
  const iso = now.toISOString();
  const today = iso.slice(0, 10);
  const inDays = (days: number) =>
    new Date(now.getTime() + days * 86_400_000).toISOString().slice(0, 10);
  const base = () => ({ ...emptyOffer(now), isDemo: true, createdAt: iso, updatedAt: iso });
  const fullScope = { ...emptyScope() };
  for (const key of Object.keys(fullScope) as (keyof typeof fullScope)[]) fullScope[key] = true;

  return [
    {
      ...base(),
      id: DEMO_IDS[0],
      installer: 'Exemplo Solar A',
      offerDate: today,
      validUntil: inDays(30),
      price: 17000,
      vatMode: 'included',
      vatRate: DEFAULT_VAT_RATE,
      downPaymentPercent: 30,
      paymentPlan: '30 % / 70 %',
      modules: {
        brand: 'LONGi',
        model: 'Hi-MO',
        powerW: 450,
        count: 16,
        type: 'mono',
        saltMistCertified: true,
      },
      inverter: {
        brand: 'Huawei',
        model: 'SUN2000',
        powerKw: 6,
        hybrid: true,
        phases: 'single',
        topology: 'string',
      },
      battery: {
        brand: 'Huawei',
        model: 'LUNA2000',
        usableKwh: 10,
        backup: true,
        priceGrossEur: null,
      },
      scope: { ...fullScope, wallbox: false },
      warranties: {
        moduleProductYears: 15,
        modulePerformanceYears: 30,
        modulePerformanceEndPercent: 87,
        inverterYears: 10,
        batteryYears: 10,
        batteryCycles: null,
        installerYears: 5,
      },
      claimedAnnualProductionKwh: 11500,
      installationPeriod: '4–6',
    },
    {
      ...base(),
      id: DEMO_IDS[1],
      installer: 'Exemplo Solar B',
      offerDate: today,
      validUntil: inDays(14),
      price: 14800,
      vatMode: 'excluded',
      vatRate: DEFAULT_VAT_RATE,
      downPaymentPercent: 50,
      paymentPlan: '50 % / 50 %',
      modules: {
        brand: 'Jinko',
        model: 'Tiger Neo',
        powerW: 440,
        count: 20,
        type: 'bifacial',
        saltMistCertified: false,
      },
      inverter: {
        brand: 'Deye',
        model: 'SUN-8K',
        powerKw: 8,
        hybrid: true,
        phases: 'single',
        topology: 'string',
      },
      battery: {
        brand: 'Pylontech',
        model: 'Force H2',
        usableKwh: 15,
        backup: false,
        priceGrossEur: null,
      },
      scope: {
        ...emptyScope(),
        mounting: true,
        cabling: true,
        monitoringApp: true,
      },
      warranties: {
        moduleProductYears: 12,
        modulePerformanceYears: 25,
        modulePerformanceEndPercent: 80,
        inverterYears: 5,
        batteryYears: 10,
        batteryCycles: null,
        installerYears: 1,
      },
      claimedAnnualProductionKwh: 16500,
      installationPeriod: '2',
    },
    {
      ...base(),
      id: DEMO_IDS[2],
      installer: 'Exemplo Solar C',
      offerDate: today,
      validUntil: inDays(45),
      price: 9900,
      vatMode: 'included',
      vatRate: DEFAULT_VAT_RATE,
      downPaymentPercent: 20,
      paymentPlan: '20 % / 80 %',
      modules: {
        brand: 'Trina',
        model: 'Vertex S+',
        powerW: 450,
        count: 12,
        type: 'glassGlass',
        saltMistCertified: true,
      },
      inverter: {
        brand: 'Fronius',
        model: 'Primo',
        powerKw: 5,
        hybrid: false,
        phases: 'single',
        topology: 'string',
      },
      battery: { brand: '', model: '', usableKwh: 0, backup: false, priceGrossEur: null },
      scope: { ...fullScope, wallbox: false, cleaning: false },
      warranties: {
        moduleProductYears: 25,
        modulePerformanceYears: 30,
        modulePerformanceEndPercent: 87,
        inverterYears: 10,
        batteryYears: null,
        batteryCycles: null,
        installerYears: 3,
      },
      claimedAnnualProductionKwh: 8600,
      installationPeriod: '3–4',
    },
  ];
}
