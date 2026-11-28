import { BATTERY_LIST_PRICES } from './assumptions';
import { assertNonNegative } from './math';

/** Anlagenleistung in kWp aus Modulleistung (W) und Modulanzahl. */
export function systemSizeKwp(modulePowerW: number, moduleCount: number): number {
  assertNonNegative(modulePowerW, 'modulePowerW');
  assertNonNegative(moduleCount, 'moduleCount');
  return (modulePowerW * moduleCount) / 1000;
}

/**
 * Schätzt den Bruttopreis eines Speichers aus den Listenpreisen (SotySolar, Fachwissen Abschnitt 8).
 * Zwischen den Stützpunkten linear interpoliert. Unter 5 kWh mit dem €/kWh-Satz des kleinsten
 * Speichers, über 15 kWh mit der Steigung des letzten Abschnitts fortgeschrieben.
 * Nur eine Produktreihe → grobe Schätzung.
 */
export function estimateBatteryPriceEur(usableKwh: number): number {
  // TODO: Quelle prüfen – Stützpunkte stammen aus einer einzigen Produktreihe.
  assertNonNegative(usableKwh, 'usableKwh');
  if (usableKwh === 0) return 0;
  const points = BATTERY_LIST_PRICES;
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) return 0;

  if (usableKwh <= first.kwh) return (first.priceEur / first.kwh) * usableKwh;

  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (a && b && usableKwh <= b.kwh) {
      const t = (usableKwh - a.kwh) / (b.kwh - a.kwh);
      return a.priceEur + t * (b.priceEur - a.priceEur);
    }
  }

  const prev = points[points.length - 2] ?? first;
  const slope = (last.priceEur - prev.priceEur) / (last.kwh - prev.kwh);
  return last.priceEur + (usableKwh - last.kwh) * slope;
}

/** Ein Wert, der entweder aus dem Angebot stammt oder von der App geschätzt wurde. */
export interface MaybeEstimated {
  value: number;
  estimated: boolean;
}

/**
 * Preis des Speichers (brutto): aus dem Angebot, wenn angegeben, sonst geschätzt.
 * Ohne Speicher 0.
 */
export function batteryPriceEur(
  usableKwh: number,
  knownBatteryPriceGrossEur?: number,
): MaybeEstimated {
  if (usableKwh <= 0) return { value: 0, estimated: false };
  if (knownBatteryPriceGrossEur !== undefined) {
    assertNonNegative(knownBatteryPriceGrossEur, 'knownBatteryPriceGrossEur');
    return { value: knownBatteryPriceGrossEur, estimated: false };
  }
  return { value: estimateBatteryPriceEur(usableKwh), estimated: true };
}

/** Bruttopreis pro kWp (gesamt). `null`, wenn die Anlagenleistung 0 ist. */
export function pricePerKwp(grossPriceEur: number, sizeKwp: number): number | null {
  assertNonNegative(grossPriceEur, 'grossPriceEur');
  assertNonNegative(sizeKwp, 'sizeKwp');
  return sizeKwp > 0 ? grossPriceEur / sizeKwp : null;
}

/**
 * Bruttopreis pro kWp ohne Speicheranteil – vergleichbar mit dem Marktkorridor für reine PV-Anlagen.
 * Der Speicherpreis kommt aus dem Angebot oder wird geschätzt (`estimated`).
 */
export function pricePerKwpExcludingBattery(
  grossPriceEur: number,
  sizeKwp: number,
  batteryUsableKwh: number,
  knownBatteryPriceGrossEur?: number,
): MaybeEstimated | null {
  if (sizeKwp <= 0) return null;
  const battery = batteryPriceEur(batteryUsableKwh, knownBatteryPriceGrossEur);
  const pvOnly = Math.max(0, grossPriceEur - battery.value);
  return { value: pvOnly / sizeKwp, estimated: battery.estimated };
}

/**
 * Bruttopreis pro kWh nutzbarer Speicherkapazität. Sinnvoll nur, wenn das Angebot den Speicherpreis
 * ausweist; sonst wird die Schätzung verwendet und als `estimated` markiert. `null` ohne Speicher.
 */
export function pricePerUsableBatteryKwh(
  batteryUsableKwh: number,
  knownBatteryPriceGrossEur?: number,
): MaybeEstimated | null {
  if (batteryUsableKwh <= 0) return null;
  const battery = batteryPriceEur(batteryUsableKwh, knownBatteryPriceGrossEur);
  return { value: battery.value / batteryUsableKwh, estimated: battery.estimated };
}
