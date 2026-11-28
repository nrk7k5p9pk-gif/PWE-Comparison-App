import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DURATION_MS } from '../lib/motion';
import { CELL_COLUMNS, CELL_ROWS, HORIZON_Y, SUN, cellSeams, rays, sunCells } from './geometry';
import { iconSvg } from './icon';
import {
  INTRO_REDUCED_TIMELINE,
  INTRO_TIMELINE,
  SPLASH_ID,
  SUN_START_OFFSET,
  introCss,
  introMarkup,
} from './intro';
import { STARTUP_DEVICES, startupImageLinks, startupImages } from './startupImages';

const end = (p: { start: number; duration: number }) => p.start + p.duration;

describe('App-Icon', () => {
  it('public/favicon.svg ist aktuell (sonst `npm run brand` ausführen)', () => {
    const file = readFileSync(join(process.cwd(), 'public/favicon.svg'), 'utf8').trim();
    expect(file).toBe(iconSvg());
  });

  it('Sonne über dem Horizont, Spiegelung als 3 × 4 Zellen', () => {
    expect(sunCells()).toHaveLength(CELL_ROWS * CELL_COLUMNS);
    expect(rays().length).toBeGreaterThan(0);
    // Kachel, Clip-Rechteck und 12 Zellen
    expect(iconSvg().match(/<rect /g)).toHaveLength(2 + CELL_ROWS * CELL_COLUMNS);
    expect(iconSvg()).toContain('<path d="M');
  });

  it('Zellen liegen unter dem Horizont und innerhalb der Sonnenscheibe (Begrenzungsrahmen)', () => {
    for (const c of sunCells()) {
      expect(c.y).toBeGreaterThan(HORIZON_Y);
      expect(c.x).toBeGreaterThanOrEqual(SUN.cx - SUN.r - 0.01);
      expect(c.x + c.width).toBeLessThanOrEqual(SUN.cx + SUN.r + 0.01);
      expect(c.y + c.height).toBeLessThanOrEqual(SUN.cy + SUN.r + 0.01);
    }
  });

  it('Fugen im Intro decken exakt die Lücken zwischen den Zellen', () => {
    const seams = cellSeams();
    for (const c of sunCells()) {
      for (const s of seams) {
        const overlapX = Math.min(c.x + c.width, s.x + s.width) - Math.max(c.x, s.x);
        const overlapY = Math.min(c.y + c.height, s.y + s.height) - Math.max(c.y, s.y);
        expect(overlapX <= 0.01 || overlapY <= 0.01).toBe(true);
      }
    }
  });
});

describe('Start-Animation', () => {
  it('dauert 1,2–1,8 s und passt zum Token', () => {
    const total = end(INTRO_TIMELINE.fadeOut);
    expect(total).toBe(DURATION_MS.intro);
    expect(total).toBeGreaterThanOrEqual(1200);
    expect(total).toBeLessThanOrEqual(1800);
    expect(end(INTRO_REDUCED_TIMELINE.fadeOut)).toBe(DURATION_MS.introReduced);
  });

  it('alle Zellen leuchten auf, bevor die Szene zum Logo wird', () => {
    const lastCell =
      INTRO_TIMELINE.cells.start +
      (sunCells().length - 1) * INTRO_TIMELINE.cells.step +
      INTRO_TIMELINE.cells.duration;
    expect(lastCell).toBeLessThanOrEqual(end(INTRO_TIMELINE.toLogo));
  });

  it('die Sonne steht in der ersten Szene knapp über dem Horizont', () => {
    const sunTopAtStart = SUN.cy + SUN_START_OFFSET - SUN.r;
    expect(sunTopAtStart).toBeLessThan(HORIZON_Y);
    expect(SUN.cy + SUN_START_OFFSET).toBeGreaterThan(HORIZON_Y);
  });

  it('ist klein (Vorgabe < 15 KB) und dekorativ', () => {
    const bytes = new TextEncoder().encode(introCss() + introMarkup()).length;
    expect(bytes).toBeLessThan(15 * 1024);
    expect(introMarkup()).toContain(`id="${SPLASH_ID}" aria-hidden="true"`);
  });

  it('animiert nur transform und opacity', () => {
    const keyframes = introCss().match(/@keyframes [^{]+\{(.*?\})\}/g) ?? [];
    expect(keyframes.length).toBeGreaterThan(0);
    for (const kf of keyframes) {
      const props = [...kf.matchAll(/([a-z-]+):/g)].map((m) => m[1]);
      for (const prop of props) expect(['transform', 'opacity']).toContain(prop);
    }
  });

  it('hat ein helles und ein dunkles Farbschema', () => {
    expect(introCss()).toContain(`.dark #${SPLASH_ID}{`);
  });
});

describe('Startbilder', () => {
  const images = startupImages();

  it('je Gerät hoch/quer und hell/dunkel', () => {
    expect(images).toHaveLength(STARTUP_DEVICES.length * 4);
    expect(new Set(images.map((i) => i.file)).size).toBe(images.length);
    expect(new Set(images.map((i) => i.media)).size).toBe(images.length);
  });

  it('Bildgröße entspricht den Geräte-Pixeln', () => {
    const ipad = images.find((i) => i.file === 'splash/ipad-10-9-landscape-dark.jpg');
    expect(ipad).toMatchObject({ pixelWidth: 2360, pixelHeight: 1640 });
    expect(ipad?.media).toContain('(orientation: landscape)');
    expect(ipad?.media).toContain('(prefers-color-scheme: dark)');
  });

  it('alle Bilder sind vorhanden (sonst `npm run brand` ausführen)', () => {
    for (const img of images) {
      expect(() => readFileSync(join(process.cwd(), 'public', img.file))).not.toThrow();
    }
  });

  it('Links tragen den Basis-Pfad', () => {
    expect(startupImageLinks('/PWE-Comparison-App/')).toContain(
      'href="/PWE-Comparison-App/splash/ipad-mini-portrait-light.jpg"',
    );
  });
});
