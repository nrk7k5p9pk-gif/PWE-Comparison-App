/**
 * Erzeugt App-Icons und Startbilder aus src/brand/ (eine gemeinsame Quelle für Icon und Intro).
 *
 *   npm run brand
 *
 * Benötigt Node ≥ 22.18 (liest TypeScript direkt) und Playwright mit Chromium.
 * Die Ergebnisse werden eingecheckt; der normale Build braucht dieses Skript nicht.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { iconSvg } from '../src/brand/icon.ts';
import { introCss, introMarkup } from '../src/brand/intro.ts';
import { startupImages } from '../src/brand/startupImages.ts';

interface Page {
  setViewportSize(size: { width: number; height: number }): Promise<void>;
  setContent(html: string): Promise<void>;
  screenshot(options: {
    path: string;
    omitBackground?: boolean;
    type?: 'png' | 'jpeg';
    quality?: number;
  }): Promise<Buffer>;
  close(): Promise<void>;
}
interface Browser {
  newPage(options: { deviceScaleFactor: number }): Promise<Page>;
  close(): Promise<void>;
}

const require = createRequire(import.meta.url);
const { chromium } = require('playwright') as { chromium: { launch(): Promise<Browser> } };

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');

const page = (body: string, htmlClass = '') =>
  `<!doctype html><html class="${htmlClass}"><head><meta name="viewport" content="width=device-width, initial-scale=1">` +
  `<style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${body}</body></html>`;

async function main() {
  writeFileSync(join(pub, 'favicon.svg'), `${iconSvg()}\n`);

  const browser = await chromium.launch();

  const icons = [
    { file: 'pwa-192x192.png', size: 192, svg: iconSvg(), transparent: true },
    { file: 'pwa-512x512.png', size: 512, svg: iconSvg(), transparent: true },
    { file: 'apple-touch-icon.png', size: 180, svg: iconSvg({ square: true }), transparent: false },
    {
      file: 'pwa-maskable-512x512.png',
      size: 512,
      svg: iconSvg({ square: true, inset: 0.8 }),
      transparent: false,
    },
  ];
  const iconPage = await browser.newPage({ deviceScaleFactor: 1 });
  for (const icon of icons) {
    await iconPage.setViewportSize({ width: icon.size, height: icon.size });
    await iconPage.setContent(
      page(icon.svg.replace('<svg ', `<svg width="${icon.size}" height="${icon.size}" `)),
    );
    await iconPage.screenshot({ path: join(pub, icon.file), omitBackground: icon.transparent });
    console.log('icon', icon.file);
  }
  await iconPage.close();

  const splashDir = join(pub, 'splash');
  rmSync(splashDir, { recursive: true, force: true });
  mkdirSync(splashDir, { recursive: true });
  const css = introCss();
  const markup = introMarkup();
  for (const img of startupImages()) {
    const p = await browser.newPage({ deviceScaleFactor: img.device.dpr });
    await p.setViewportSize({ width: img.viewportWidth, height: img.viewportHeight });
    await p.setContent(page(`<style>${css}</style>${markup}`, img.scheme === 'dark' ? 'dark' : ''));
    // JPEG: Verläufe werden ~10× kleiner als PNG; iOS akzeptiert JPEG-Startbilder.
    await p.screenshot({ path: join(pub, img.file), type: 'jpeg', quality: 88 });
    await p.close();
  }
  console.log('startup images', startupImages().length);
  await browser.close();
}

void main();
