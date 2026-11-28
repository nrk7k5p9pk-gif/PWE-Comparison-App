import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHART_THEME, seriesColor } from './chartColors';

const css = readFileSync(join(process.cwd(), 'src/index.css'), 'utf8');
const light = css.slice(css.indexOf(':root {'), css.indexOf('.dark {'));
const dark = css.slice(css.indexOf('.dark {'), css.indexOf('@layer base'));
const token = (block: string, name: string) =>
  new RegExp(`--sc-${name}:\\s*(#[0-9a-f]{6})`).exec(block)?.[1];

describe('Diagrammfarben = Marken-Tokens', () => {
  it('hell: Navy, Sea, Sonne, Koralle, Linien, Achsen', () => {
    const [navy, sea, sun, coral] = CHART_THEME.light.series;
    expect(navy).toBe(token(light, 'navy'));
    expect(sea).toBe(token(light, 'sea'));
    expect(sun).toBe(token(light, 'sun'));
    expect(coral).toBe(token(light, 'coral'));
    expect(CHART_THEME.light.grid).toBe(token(light, 'line'));
    expect(CHART_THEME.light.axis).toBe(token(light, 'ink-muted'));
  });

  it('dunkel: Sea als Hauptreihe', () => {
    const [main, , sun, coral] = CHART_THEME.dark.series;
    expect(main).toBe(token(dark, 'sea'));
    expect(sun).toBe(token(dark, 'sun'));
    expect(coral).toBe(token(dark, 'coral'));
    expect(CHART_THEME.dark.grid).toBe(token(dark, 'line'));
    expect(CHART_THEME.dark.axis).toBe(token(dark, 'ink-muted'));
  });

  it('feste Reihenfolge, fünf unterscheidbare Reihen', () => {
    expect(new Set(CHART_THEME.light.series).size).toBe(5);
    expect(new Set(CHART_THEME.dark.series).size).toBe(5);
    expect(seriesColor(CHART_THEME.light, 5)).toBe(CHART_THEME.light.series[0]);
  });
});
