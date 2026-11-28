import { describe, expect, it } from 'vitest';
import { bestIndices } from './compare';

describe('Bestwert je Zeile', () => {
  it('kleiner ist besser (z. B. Preis)', () => {
    expect(bestIndices([18204, 17000, 9900], 'lower')).toEqual([2]);
  });

  it('größer ist besser (z. B. Gewinn)', () => {
    expect(bestIndices([5000, 12000, 8000], 'higher')).toEqual([1]);
  });

  it('Gleichstand hebt mehrere hervor', () => {
    expect(bestIndices([10, 10, 12], 'lower')).toEqual([0, 1]);
  });

  it('fehlende Werte zählen nicht', () => {
    expect(bestIndices([null, 7, 9], 'higher')).toEqual([2]);
  });

  it('nichts hervorheben, wenn alle gleich sind oder nur ein Wert da ist', () => {
    expect(bestIndices([5, 5], 'lower')).toEqual([]);
    expect(bestIndices([5, null], 'lower')).toEqual([]);
  });
});
