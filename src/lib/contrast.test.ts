import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** WCAG-Kontrast zweier Hex-Farben. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(r ?? 0) + 0.7152 * lin(g ?? 0) + 0.0722 * lin(bl ?? 0);
  };
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return ((l1 ?? 0) + 0.05) / ((l2 ?? 0) + 0.05);
}

const css = readFileSync(join(process.cwd(), 'src/index.css'), 'utf8');
const block = (start: string, end: string) => css.slice(css.indexOf(start), css.indexOf(end));
const light = block(':root {', '.dark {');
const dark = block('.dark {', '@layer base');
const token = (b: string, name: string) => {
  const v = new RegExp(`--sc-${name}:\\s*(#[0-9a-f]{6})`).exec(b)?.[1];
  if (!v) throw new Error(`Token --sc-${name} fehlt`);
  return v;
};

describe('Ampel-Tokens: Kontrast WCAG AA (≥ 4,5:1)', () => {
  for (const [scheme, b] of [
    ['hell', light],
    ['dunkel', dark],
  ] as const) {
    for (const name of ['good', 'warn', 'bad']) {
      for (const bg of ['surface', 'canvas']) {
        it(`${scheme}: ${name} auf ${bg}`, () => {
          expect(contrast(token(b, name), token(b, bg))).toBeGreaterThanOrEqual(4.5);
        });
      }
    }
  }

  it('Koralle für Warnhinweise ist auf hellen Flächen als Text lesbar (≥ 3:1, große Schrift/Icon)', () => {
    expect(contrast(token(light, 'coral'), token(light, 'surface'))).toBeGreaterThanOrEqual(3);
  });
});

describe('Koralle als Text (coral-ink)', () => {
  for (const [scheme, b] of [
    ['hell', light],
    ['dunkel', dark],
  ] as const) {
    for (const bg of ['surface', 'canvas']) {
      it(`${scheme}: coral-ink auf ${bg} ≥ 4,5:1`, () => {
        expect(contrast(token(b, 'coral-ink'), token(b, bg))).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});

describe('Druckfassung', () => {
  it('nutzt für jeden Farbwert exakt die helle Fassung', () => {
    const print = css.slice(css.indexOf('@media print'));
    const names = [...light.matchAll(/--sc-([a-z-]+):\s*#/g)].map((m) => m[1] ?? '');
    for (const name of names) expect(token(print, name)).toBe(token(light, name));
  });
});
