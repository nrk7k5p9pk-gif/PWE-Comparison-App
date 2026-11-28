/** Ob bei einer Kennzahl ein kleinerer oder größerer Wert besser ist. */
export type Better = 'lower' | 'higher';

/**
 * Indizes der besten Werte einer Zeile (bei Gleichstand mehrere). Fehlende Werte (`null`)
 * zählen nicht. Gibt es weniger als zwei vergleichbare Werte, wird nichts hervorgehoben.
 */
export function bestIndices(values: readonly (number | null)[], better: Better): number[] {
  const present = values
    .map((value, index) => ({ value, index }))
    .filter(
      (v): v is { value: number; index: number } => v.value !== null && Number.isFinite(v.value),
    );
  if (present.length < 2) return [];
  const target =
    better === 'lower'
      ? Math.min(...present.map((v) => v.value))
      : Math.max(...present.map((v) => v.value));
  const best = present.filter((v) => Math.abs(v.value - target) < 1e-9).map((v) => v.index);
  // Sind alle gleich, ist keiner „besser“.
  return best.length === present.length ? [] : best;
}
