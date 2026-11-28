import type { Assumptions, RoofOrientation, Shading } from './assumptions';
import { DEFAULT_ASSUMPTIONS } from './assumptions';
import { assertNonNegative } from './math';

/**
 * Erwartete Jahresproduktion im ersten Jahr (kWh):
 * kWp × spezifischer Ertrag × Ausrichtungsfaktor × Verschattungsfaktor.
 */
export function expectedAnnualProductionKwh(
  sizeKwp: number,
  orientation: RoofOrientation,
  shading: Shading,
  assumptions: Pick<
    Assumptions,
    'specificYieldKwhPerKwp' | 'orientationFactors' | 'shadingFactors'
  > = DEFAULT_ASSUMPTIONS,
): number {
  assertNonNegative(sizeKwp, 'sizeKwp');
  return (
    sizeKwp *
    assumptions.specificYieldKwhPerKwp *
    assumptions.orientationFactors[orientation] *
    assumptions.shadingFactors[shading]
  );
}

/** Produktion im Jahr `year` (1 = erstes Jahr) unter Berücksichtigung der Moduldegradation. */
export function productionInYearKwh(
  firstYearKwh: number,
  year: number,
  degradationPerYear: number,
): number {
  return firstYearKwh * Math.pow(1 - degradationPerYear, year - 1);
}

/**
 * Spezifischer Ertrag in kWh/kWp (z. B. um die Angabe eines Anbieters zu prüfen).
 * `null`, wenn die Anlagenleistung 0 ist.
 */
export function specificYield(annualProductionKwh: number, sizeKwp: number): number | null {
  return sizeKwp > 0 ? annualProductionKwh / sizeKwp : null;
}
