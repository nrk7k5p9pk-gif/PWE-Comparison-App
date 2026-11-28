/** Rundet einen Geldbetrag auf ganze Cent (vermeidet Gleitkomma-Reste wie 18204.000000000004). */
export function roundToCents(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Stellt sicher, dass eine Zahl endlich und nicht negativ ist; sonst Fehler. */
export function assertNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite number >= 0 (got ${value})`);
  }
}

/** Stellt sicher, dass ein Anteil zwischen 0 und 1 liegt. */
export function assertShare(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0 || value > 1) {
    throw new RangeError(`${name} must be between 0 and 1 (got ${value})`);
  }
}
