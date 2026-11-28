/**
 * Start-Animation (CLAUDE.md 5.2): Die Sonne geht über dem Atlantik auf. Ihre Spiegelung im
 * Wasser ist in Solarzellen geteilt; während sie steigt, drehen sich zarte Strahlen ein, dann
 * leuchten die Zellen Reihe für Reihe auf („die Sonne lädt“). Zum Schluss erscheint um das Zeichen
 * herum die App-Kachel – die Szene ist zum App-Icon geworden – und blendet in die App über.
 *
 * Das Markup wird beim Build direkt in index.html eingesetzt (vite.config.ts). Ohne die Klassen
 * `is-playing` / `is-reduced` zeigt es reglos die erste Szene – genau das, was auch die
 * Startbilder (apple-touch-startup-image) zeigen. So gibt es beim Start kein Blitzen oder Springen.
 * Gestartet wird die Animation in src/features/intro/intro.ts, nur `transform` und `opacity`.
 */
import { DURATION_MS, EASE_IOS_CSS } from '../lib/motion.ts';
import { COLORS, HORIZON_Y, SUN, VIEWBOX, cellSeams, sunCells } from './geometry.ts';
import { iconSvg, raysMarkup } from './icon.ts';

export const SPLASH_ID = 'sc-splash';
/** Klasse am <html>, wenn das Intro in dieser Sitzung schon lief. */
export const SPLASH_SKIP_CLASS = 'sc-intro-skip';

/** Zeitleiste in ms (volle Animation). */
export const INTRO_TIMELINE = {
  sunRise: { start: 0, duration: 800 },
  rays: { start: 80, duration: 1000 },
  glow: { start: 0, duration: 900 },
  cells: { start: 640, step: 36, duration: 380 },
  toLogo: { start: 1150, duration: 300 },
  fadeOut: { start: 1450, duration: 200 },
} as const;

/** Zeitleiste bei reduzierter Bewegung: nur Überblenden zum Logo, dann aus. */
export const INTRO_REDUCED_TIMELINE = {
  toLogo: { start: 0, duration: 250 },
  fadeOut: { start: 450, duration: 250 },
} as const;

/** Ab diesem Zeitpunkt wird die App darunter „freigegeben“ (Inhalte blenden ein, während das Intro ausblendet). */
export const INTRO_REVEAL_AT_MS = {
  full: INTRO_TIMELINE.fadeOut.start,
  reduced: INTRO_REDUCED_TIMELINE.fadeOut.start,
} as const;

/** Sonnenstand in der ersten Szene: so weit unter der Endposition (Einheiten von 512). */
export const SUN_START_OFFSET = 120;
const RAYS_START_DEG = -24;

/** Größe der Szene auf dem Bildschirm und Lage des Horizonts. */
const SIZE = 'min(62vmin, 330px)';
const HORIZON = `calc(50% + ${SIZE} * ${(HORIZON_Y - VIEWBOX / 2) / VIEWBOX})`;

export const SPLASH_THEMES = {
  light: {
    canvas: '#f1f4f8',
    ink: '#0b1b2f',
    skyTop: '#c9def3',
    skyMid: '#eadfe0',
    skyHorizon: '#ffd2a6',
    sea: '#dfe8f2',
    ray: '#ff9f43',
  },
  dark: {
    canvas: '#06111d',
    ink: '#edf2f8',
    skyTop: '#040b16',
    skyMid: '#132a4e',
    skyHorizon: '#b65a48',
    sea: '#081a30',
    ray: '#ffb347',
  },
} as const;

type SplashTheme = (typeof SPLASH_THEMES)[keyof typeof SPLASH_THEMES];

function themeVars(t: SplashTheme): string {
  return [
    `--sc-canvas:${t.canvas}`,
    `--sc-ink:${t.ink}`,
    `--sc-sky-top:${t.skyTop}`,
    `--sc-sky-mid:${t.skyMid}`,
    `--sc-sky-horizon:${t.skyHorizon}`,
    `--sc-sea:${t.sea}`,
    `--sc-ray:${t.ray}`,
  ].join(';');
}

const ms = (n: number) => `${n}ms`;

/** CSS für das Intro (wird inline in den <head> gesetzt). */
export function introCss(): string {
  const T = INTRO_TIMELINE;
  const R = INTRO_REDUCED_TIMELINE;
  const ease = EASE_IOS_CSS;
  const cellDelays = sunCells()
    .map(
      (c) =>
        `#${SPLASH_ID}.is-playing .sc-cell-${c.order}{animation-delay:${ms(T.cells.start + c.order * T.cells.step)}}`,
    )
    .join('');
  const id = `#${SPLASH_ID}`;
  return [
    `${id}{position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:var(--sc-canvas);cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none;${themeVars(SPLASH_THEMES.light)}}`,
    `.dark ${id}{${themeVars(SPLASH_THEMES.dark)}}`,
    `.${SPLASH_SKIP_CLASS} ${id}{display:none}`,
    `${id} .sc-sky{position:absolute;inset:0;background:linear-gradient(to bottom,var(--sc-sky-top) 0,var(--sc-sky-mid) calc(${HORIZON} * 0.62),var(--sc-sky-horizon) ${HORIZON},var(--sc-sea) ${HORIZON},var(--sc-sea) 100%)}`,
    `${id} .sc-scene,${id} .sc-logo{position:absolute;left:calc(50% - ${SIZE} / 2);top:calc(50% - ${SIZE} / 2);width:${SIZE};height:${SIZE}}`,
    `${id} svg{display:block;width:100%;height:100%;overflow:visible}`,
    `${id} .sc-rise{transform:translateY(${SUN_START_OFFSET}px)}`,
    `${id} .sc-rays{opacity:0;transform:rotate(${RAYS_START_DEG}deg);transform-box:view-box;transform-origin:${SUN.cx}px ${SUN.cy}px}`,
    `${id} .sc-glow{opacity:.3}`,
    `${id} .sc-cell{opacity:0}`,
    `${id} .sc-logo{opacity:0}`,
    `${id} .sc-wordmark{position:absolute;left:-50%;right:-50%;top:calc(100% + ${SIZE} * 0.1);text-align:center;font:650 calc(${SIZE} * 0.1)/1.2 -apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',Roboto,sans-serif;letter-spacing:-0.02em;color:var(--sc-ink)}`,
    `@keyframes sc-rise{to{transform:none}}`,
    `@keyframes sc-rays{to{opacity:.55;transform:none}}`,
    `@keyframes sc-glow{to{opacity:1}}`,
    `@keyframes sc-cell{35%{opacity:.85}to{opacity:0}}`,
    `@keyframes sc-out{to{opacity:0}}`,
    `@keyframes sc-in{from{opacity:0}to{opacity:1}}`,
    `@keyframes sc-logo{from{opacity:0;transform:scale(1.06)}to{opacity:1;transform:none}}`,
    `@keyframes sc-lift{from{opacity:1}to{opacity:1;transform:scale(1.03)}}`,
    `${id}.is-playing .sc-rise{animation:sc-rise ${ms(T.sunRise.duration)} ${ease} ${ms(T.sunRise.start)} both}`,
    `${id}.is-playing .sc-rays{animation:sc-rays ${ms(T.rays.duration)} ${ease} ${ms(T.rays.start)} both}`,
    `${id}.is-playing .sc-glow{animation:sc-glow ${ms(T.glow.duration)} ${ease} ${ms(T.glow.start)} both}`,
    `${id}.is-playing .sc-cell{animation:sc-cell ${ms(T.cells.duration)} ease-in-out both}`,
    cellDelays,
    `${id}.is-playing .sc-sky,${id}.is-playing .sc-scene{animation:sc-out ${ms(T.toLogo.duration)} ${ease} ${ms(T.toLogo.start)} both}`,
    `${id}.is-playing .sc-logo{animation:sc-logo ${ms(T.toLogo.duration)} ${ease} ${ms(T.toLogo.start)} both,sc-lift ${ms(T.fadeOut.duration)} ${ease} ${ms(T.fadeOut.start)} forwards}`,
    `${id}.is-playing{animation:sc-out ${ms(T.fadeOut.duration)} ${ease} ${ms(T.fadeOut.start)} both}`,
    `${id}.is-reduced .sc-logo{animation:sc-in ${ms(R.toLogo.duration)} linear ${ms(R.toLogo.start)} both}`,
    `${id}.is-reduced .sc-sky,${id}.is-reduced .sc-scene{animation:sc-out ${ms(R.toLogo.duration)} linear ${ms(R.toLogo.start)} both}`,
    `${id}.is-reduced{animation:sc-out ${ms(R.fadeOut.duration)} linear ${ms(R.fadeOut.start)} both}`,
    `${id}.is-skipping{animation:sc-out ${ms(DURATION_MS.fast)} ${ease} both}`,
  ].join('\n');
}

/** Markup des Intros (erste Szene + verstecktes Logo). Dekorativ, für Screenreader unsichtbar. */
export function introMarkup(): string {
  const { cx, cy, r } = SUN;
  const seams = cellSeams(SUN_START_OFFSET)
    .map(
      (s) =>
        `<rect x="${s.x}" y="${s.y}" width="${s.width}" height="${s.height}" style="fill:var(--sc-sea)"/>`,
    )
    .join('');
  const glowCells = sunCells()
    .map(
      (c) =>
        `<rect class="sc-cell sc-cell-${c.order}" x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}" rx="5" fill="${COLORS.cellGlow}"/>`,
    )
    .join('');
  return (
    `<div id="${SPLASH_ID}" aria-hidden="true">` +
    `<div class="sc-sky"></div>` +
    `<svg class="sc-scene" viewBox="0 0 ${VIEWBOX} ${VIEWBOX}" focusable="false">` +
    `<defs>` +
    `<clipPath id="sc-i-above"><rect x="-3000" y="-3000" width="${VIEWBOX + 6000}" height="${HORIZON_Y + 3000}"/></clipPath>` +
    `<clipPath id="sc-i-disc"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>` +
    `<radialGradient id="sc-i-halo"><stop offset="0" stop-color="${COLORS.halo}" stop-opacity=".7"/><stop offset=".5" stop-color="${COLORS.halo}" stop-opacity=".18"/><stop offset="1" stop-color="${COLORS.halo}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="sc-i-disc-grad" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${COLORS.sunTop}"/><stop offset=".5" stop-color="${COLORS.sunHorizon}"/>` +
    `<stop offset=".5" stop-color="${COLORS.cellTop}"/><stop offset="1" stop-color="${COLORS.cellBottom}"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<g clip-path="url(#sc-i-above)">` +
    `<circle class="sc-glow" cx="${cx}" cy="${cy}" r="${r * 2.1}" fill="url(#sc-i-halo)"/>` +
    raysMarkup('var(--sc-ray)', 'sc-rays') +
    `</g>` +
    `<g class="sc-rise"><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#sc-i-disc-grad)"/></g>` +
    seams +
    `<g clip-path="url(#sc-i-disc)">${glowCells}</g>` +
    `</svg>` +
    `<div class="sc-logo">${iconSvg()}<div class="sc-wordmark">SolarCheck</div></div>` +
    `</div>`
  );
}
