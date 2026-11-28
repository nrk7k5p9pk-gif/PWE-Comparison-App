import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DURATION,
  DURATION_MS,
  EASE_IOS,
  EASE_IOS_CSS,
  EASE_SPRING_CSS,
  PAGE_SHIFT_PX,
  PRESS_SCALE,
  SPRING_UI,
  STAGGER_S,
} from './motion';

describe('Animations-Tokens (CLAUDE.md 5.2)', () => {
  it('Dauern', () => {
    expect(DURATION_MS.fast).toBe(150);
    expect(DURATION_MS.base).toBe(250);
    expect(DURATION_MS.slow).toBe(400);
    expect(DURATION_MS.intro).toBeGreaterThanOrEqual(1200);
    expect(DURATION_MS.intro).toBeLessThanOrEqual(1800);
    expect(DURATION.base).toBe(0.25);
  });

  it('Easing und Feder', () => {
    expect(EASE_IOS).toEqual([0.32, 0.72, 0, 1]);
    expect(EASE_IOS_CSS).toBe(`cubic-bezier(${EASE_IOS.join(', ')})`);
    expect(SPRING_UI).toMatchObject({ type: 'spring', stiffness: 400, damping: 32 });
  });

  it('Stagger, Press und Seitenwechsel liegen in den Vorgaben', () => {
    expect(STAGGER_S).toBeGreaterThanOrEqual(0.03);
    expect(STAGGER_S).toBeLessThanOrEqual(0.05);
    expect(PRESS_SCALE).toBe(0.97);
    for (const px of Object.values(PAGE_SHIFT_PX)) {
      expect(px).toBeGreaterThanOrEqual(8);
      expect(px).toBeLessThanOrEqual(16);
    }
  });

  it('CSS-Variablen in index.css stimmen mit den Tokens überein', () => {
    const css = readFileSync(join(process.cwd(), 'src/index.css'), 'utf8');
    expect(css).toContain(`--ease-ios: ${EASE_IOS_CSS};`);
    expect(css).toContain(`--ease-spring: ${EASE_SPRING_CSS};`);
    expect(css).toContain(`--duration-fast: ${DURATION_MS.fast}ms;`);
    expect(css).toContain(`--duration-base: ${DURATION_MS.base}ms;`);
    expect(css).toContain(`--duration-slow: ${DURATION_MS.slow}ms;`);
    expect(css).toContain(`scale(${PRESS_SCALE})`);
  });
});
