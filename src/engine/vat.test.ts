import { describe, expect, it } from 'vitest';
import { toGrossPrice, toNetPrice, vatAmountFromGross } from './vat';

describe('IVA (Mehrwertsteuer)', () => {
  // Beispielrechnung aus docs/fachwissen-algarve.md, Abschnitt 1
  it('14.800 € zzgl. 23 % IVA ergeben 18.204 € brutto', () => {
    expect(toGrossPrice(14800, 'excluded', 0.23)).toBe(18204);
  });

  it('nutzt 23 % als Standardsatz', () => {
    expect(toGrossPrice(14800, 'excluded')).toBe(18204);
  });

  it('14.800 € netto sind teurer als 17.000 € inkl. IVA', () => {
    expect(toGrossPrice(14800, 'excluded')).toBeGreaterThan(toGrossPrice(17000, 'included'));
  });

  it('lässt Bruttopreise unverändert', () => {
    expect(toGrossPrice(17000, 'included')).toBe(17000);
  });

  it('übernimmt Preise mit unbekannter IVA-Angabe unverändert', () => {
    expect(toGrossPrice(14800, 'unknown')).toBe(14800);
  });

  it('rechnet mit einem abweichenden Satz (z. B. alter Satz 6 %)', () => {
    expect(toGrossPrice(10000, 'excluded', 0.06)).toBe(10600);
  });

  it('rechnet brutto zurück in netto und ermittelt den IVA-Betrag', () => {
    expect(toNetPrice(18204)).toBe(14800);
    expect(vatAmountFromGross(18204)).toBe(3404);
  });

  it('lehnt ungültige Eingaben ab', () => {
    expect(() => toGrossPrice(-1, 'included')).toThrow(RangeError);
    expect(() => toGrossPrice(100, 'excluded', 23)).toThrow(RangeError);
    expect(() => toGrossPrice(Number.NaN, 'excluded')).toThrow(RangeError);
  });
});
