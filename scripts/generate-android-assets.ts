/**
 * Erzeugt App-Icons und Startbild für Android sowie die Bilder für den Play-Store-Eintrag –
 * alles aus derselben Quelle wie das Web-Icon (src/brand/).
 *
 *   npm run android:assets
 *
 * Benötigt Node ≥ 22.18 und Playwright (`npm i --no-save playwright`); einen vorhandenen Chrome
 * nutzt das Skript über CHROME_PATH. Die Ergebnisse werden eingecheckt; der normale Build und
 * GitHub Actions brauchen dieses Skript nicht.
 */
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLORS, SUN, VIEWBOX } from '../src/brand/geometry.ts';
import { iconSvg, markBody, markDefs } from '../src/brand/icon.ts';

interface Page {
  setViewportSize(size: { width: number; height: number }): Promise<void>;
  setContent(html: string): Promise<void>;
  screenshot(options: { path: string; omitBackground?: boolean }): Promise<Buffer>;
  close(): Promise<void>;
}
interface Browser {
  newPage(options: { deviceScaleFactor: number }): Promise<Page>;
  close(): Promise<void>;
}

const require = createRequire(import.meta.url);
const { chromium } = require('playwright') as {
  chromium: { launch(options?: { executablePath?: string }): Promise<Browser> };
};

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const res = join(root, 'android/app/src/main/res');
const store = join(root, 'store');

/** Android-Dichten: Faktor gegenüber mdpi. */
const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 } as const;

const page = (body: string) =>
  `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">` +
  `<style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${body}</body></html>`;

const sized = (svg: string, w: number, h = w) =>
  svg.replace('<svg ', `<svg width="${w}" height="${h}" `);

/** Nur das Zeichen (Sonne + Zellen + Schein), ohne Kachel – für Vordergrund und Startbild. */
function motifSvg(scale: number): string {
  const c = VIEWBOX / 2;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEWBOX} ${VIEWBOX}"><defs>` +
    `<radialGradient id="sc-halo"><stop offset="0" stop-color="${COLORS.halo}" stop-opacity=".3"/>` +
    `<stop offset=".55" stop-color="${COLORS.halo}" stop-opacity=".1"/><stop offset="1" stop-color="${COLORS.halo}" stop-opacity="0"/></radialGradient>` +
    `${markDefs('sc')}</defs>` +
    `<g transform="translate(${c} ${c}) scale(${scale}) translate(${-c} ${-c})">` +
    `<circle cx="${SUN.cx}" cy="${SUN.cy}" r="${SUN.r * 1.45}" fill="url(#sc-halo)"/>${markBody('sc')}</g></svg>`
  );
}

/** Kachel als Kreis (für ältere Android-Versionen mit runden Icons). */
function roundIconSvg(): string {
  return iconSvg({ square: true }).replace(
    /<clipPath id="sc-tile-clip">.*?<\/clipPath>/,
    `<clipPath id="sc-tile-clip"><circle cx="${VIEWBOX / 2}" cy="${VIEWBOX / 2}" r="${VIEWBOX / 2}"/></clipPath>`,
  );
}

/** Titelbild für Google Play (1024 × 500): Atlantik bei Nacht, Zeichen und Name. */
function featureGraphicHtml(): string {
  const font = readFileSync(
    join(
      root,
      'node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2',
    ),
  ).toString('base64');
  return (
    `<!doctype html><html><head><style>` +
    `@font-face{font-family:Bricolage;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 800}` +
    `html,body{margin:0}` +
    `.stage{width:1024px;height:500px;display:flex;align-items:center;gap:56px;padding:0 88px;box-sizing:border-box;` +
    `background:radial-gradient(120% 140% at 22% 50%, #1b4a7d 0%, ${COLORS.tileTop} 35%, ${COLORS.tileBottom} 100%);color:#fff;font-family:Bricolage,sans-serif}` +
    `.mark{width:300px;height:300px;flex:none}` +
    `h1{margin:0;font-size:84px;font-weight:700;letter-spacing:-1.5px;line-height:1}` +
    `p{margin:18px 0 0;font-size:34px;font-weight:450;color:#ffd9a8;line-height:1.2}` +
    `</style></head><body><div class="stage"><div class="mark">${sized(motifSvg(1.25), 300)}</div>` +
    `<div><h1>SolarCheck</h1><p>Compare solar offers<br>in the Algarve</p></div></div></body></html>`
  );
}

async function shot(
  browser: Browser,
  html: string,
  w: number,
  h: number,
  path: string,
  transparent: boolean,
) {
  const p = await browser.newPage({ deviceScaleFactor: 1 });
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(html);
  await p.screenshot({ path, omitBackground: transparent });
  await p.close();
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });

  // Vordergrund des adaptiven Icons: 108 dp, sichtbar ist nur der innere Kreis (66 dp).
  const foreground = motifSvg(0.82);
  // Startbild (Android 12+): 288 dp, das Zeichen muss in den inneren Kreis (192 dp) passen.
  const splashIcon = motifSvg(0.8);

  for (const [density, f] of Object.entries(DENSITIES)) {
    const dir = join(res, `mipmap-${density}`);
    mkdirSync(dir, { recursive: true });
    const legacy = Math.round(48 * f);
    const fg = Math.round(108 * f);
    await shot(
      browser,
      page(sized(iconSvg(), legacy)),
      legacy,
      legacy,
      join(dir, 'ic_launcher.png'),
      true,
    );
    await shot(
      browser,
      page(sized(roundIconSvg(), legacy)),
      legacy,
      legacy,
      join(dir, 'ic_launcher_round.png'),
      true,
    );
    await shot(
      browser,
      page(sized(foreground, fg)),
      fg,
      fg,
      join(dir, 'ic_launcher_foreground.png'),
      true,
    );
  }
  mkdirSync(join(res, 'drawable-nodpi'), { recursive: true });
  await shot(
    browser,
    page(sized(splashIcon, 1152)),
    1152,
    1152,
    join(res, 'drawable-nodpi/splash_icon.png'),
    true,
  );
  console.log('android icons + splash');

  rmSync(store, { recursive: true, force: true });
  mkdirSync(store, { recursive: true });
  await shot(
    browser,
    page(sized(iconSvg({ square: true }), 512)),
    512,
    512,
    join(store, 'play-icon-512.png'),
    false,
  );
  await shot(
    browser,
    featureGraphicHtml(),
    1024,
    500,
    join(store, 'play-feature-graphic-1024x500.png'),
    false,
  );
  console.log('play store images');

  await browser.close();
}

void main();
