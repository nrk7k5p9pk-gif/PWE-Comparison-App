import type { Assumptions } from './assumptions';
import { DEFAULT_ASSUMPTIONS } from './assumptions';
import { assertNonNegative, assertShare } from './math';

export interface EnergyFlowInput {
  /** Jahresproduktion der Anlage in kWh. */
  productionKwh: number;
  /** Jahresverbrauch des Haushalts in kWh. */
  consumptionKwh: number;
  /** Anteil des Verbrauchs, der tagsüber anfällt (0–1). */
  daytimeShare: number;
  /** Nutzbare Speicherkapazität in kWh (0 = kein Speicher). */
  batteryUsableKwh: number;
}

export interface EnergyFlows {
  productionKwh: number;
  consumptionKwh: number;
  /** Direkt verbrauchter Solarstrom. */
  directSelfConsumptionKwh: number;
  /** Aus dem Speicher verbrauchter Solarstrom (nach Verlusten). */
  batterySelfConsumptionKwh: number;
  /** Eigenverbrauch gesamt (direkt + Speicher). */
  selfConsumptionKwh: number;
  /** Ins Netz eingespeister Überschuss. */
  feedInKwh: number;
  /** Speicherverluste (Lade-/Entladeverluste). */
  batteryLossesKwh: number;
  /** Weiterhin aus dem Netz bezogener Strom. */
  gridImportKwh: number;
  /** Anteil des Verbrauchs, der durch Solarstrom gedeckt wird (0–1). */
  autarkyRate: number;
  /** Anteil der Produktion, der selbst verbraucht wird (0–1). */
  selfConsumptionRate: number;
}

/**
 * Bewusst einfaches, transparentes Eigenverbrauchsmodell (CLAUDE.md 4.3):
 *
 * - Direkt:   min(Produktion × Gleichzeitigkeitsfaktor, Verbrauch × Tagesanteil)
 * - Speicher: min(nutzbare_kWh × Wirkungsgrad × Vollzyklen, Überschuss × Wirkungsgrad, Nachtverbrauch)
 * - Rest = Einspeisung
 *
 * Abweichung vom Brief: Beim Überschuss wird ebenfalls der Wirkungsgrad angesetzt. Damit bleibt die
 * Energiebilanz geschlossen (aus X kWh Überschuss kommen höchstens X × Wirkungsgrad aus dem Speicher
 * zurück). Eingespeist wird, was nach dem Laden des Speichers übrig bleibt.
 */
export function calculateEnergyFlows(
  input: EnergyFlowInput,
  assumptions: Pick<
    Assumptions,
    'simultaneityFactor' | 'batteryEfficiency' | 'batteryFullCyclesPerYear'
  > = DEFAULT_ASSUMPTIONS,
): EnergyFlows {
  const { productionKwh, consumptionKwh, daytimeShare, batteryUsableKwh } = input;
  assertNonNegative(productionKwh, 'productionKwh');
  assertNonNegative(consumptionKwh, 'consumptionKwh');
  assertNonNegative(batteryUsableKwh, 'batteryUsableKwh');
  assertShare(daytimeShare, 'daytimeShare');
  assertShare(assumptions.simultaneityFactor, 'simultaneityFactor');
  assertShare(assumptions.batteryEfficiency, 'batteryEfficiency');

  const daytimeConsumption = consumptionKwh * daytimeShare;
  const nightConsumption = consumptionKwh - daytimeConsumption;

  const direct = Math.min(productionKwh * assumptions.simultaneityFactor, daytimeConsumption);
  const surplus = productionKwh - direct;

  const eff = assumptions.batteryEfficiency;
  const batteryDelivered =
    batteryUsableKwh > 0 && eff > 0
      ? Math.min(
          batteryUsableKwh * eff * assumptions.batteryFullCyclesPerYear,
          surplus * eff,
          nightConsumption,
        )
      : 0;
  const batteryCharged = eff > 0 ? batteryDelivered / eff : 0;
  const feedIn = Math.max(0, surplus - batteryCharged);

  const selfConsumption = direct + batteryDelivered;
  return {
    productionKwh,
    consumptionKwh,
    directSelfConsumptionKwh: direct,
    batterySelfConsumptionKwh: batteryDelivered,
    selfConsumptionKwh: selfConsumption,
    feedInKwh: feedIn,
    batteryLossesKwh: batteryCharged - batteryDelivered,
    gridImportKwh: consumptionKwh - selfConsumption,
    autarkyRate: consumptionKwh > 0 ? selfConsumption / consumptionKwh : 0,
    selfConsumptionRate: productionKwh > 0 ? selfConsumption / productionKwh : 0,
  };
}
