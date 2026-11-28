/**
 * Start-Animation (CLAUDE.md 5.2): Eine Sonne geht hinter dem Solarmodul auf, die Strahlen drehen
 * sich sanft, die Zellen leuchten nacheinander warm auf, dann wird die Szene zum App-Icon und
 * blendet in die App über.
 *
 * Das Markup wird beim Build direkt in index.html eingesetzt (vite.config.ts). Ohne die Klassen
 * `is-playing` / `is-reduced` zeigt es reglos die erste Szene – genau das, was auch die
 * Startbilder (apple-touch-startup-image) zeigen. So gibt es beim Start kein Blitzen oder Springen.
 * Gestartet wird die Animation in src/features/intro/intro.ts, nur `transform` und `opacity`.
 */
import { DURATION_MS, EASE_IOS_CSS } from '../lib/motion.ts';
import { HORIZON_Y, SUN, VIEWBOX, panelCells } from './geometry.ts';
import { iconSvg, panelMarkup, sunMarkup } from './icon.ts';

export const SPLASH_ID = 'sc-splash';
/** Klasse am <html>, wenn das Intro in dieser Sitzung schon lief. */
export const SPLASH_SKIP_CLASS = 'sc-intro-skip';

/** Zeitleiste in ms (volle Animation). */
export const INTRO_TIMELINE = {
  sunRise: { start: 0, duration: 750 },
  rays: { start: 0, duration: 1100 },
  glow: { start: 0, duration: 900 },
  cells: { start: 450, step: 45, duration: 420 },
  toLogo: { start: 1050, duration: 300 },
  fadeOut: { start: 1350, duration: 300 },
} as const;

/** Zeitleiste bei reduzierter Bewegung: nur Überblenden zum Logo, dann aus. */
export const INTRO_REDUCED_TIMELINE = {
  toLogo: { start: 0, duration: 250 },
  fadeOut: { start: 450, duration: 250 },
} as const;

/** Ab diesem Zeitpunkt wird die App darunter „freigegeben“ (Karten blenden ein, während das Intro ausblendet). */
export const INTRO_REVEAL_AT_MS = {
  full: INTRO_TIMELINE.fadeOut.start,
  reduced: INTRO_REDUCED_TIMELINE.fadeOut.start,
} as const;

/** Sonnenstand in der ersten Szene: so weit unter der Endposition (Einheiten von 512). */
export const SUN_START_OFFSET = 128;
const RAYS_START_DEG = -50;

/** Größe der Szene auf dem Bildschirm und Lage des Horizonts. */
const SIZE = 'min(64vmin, 340px)';
const HORIZON = `calc(50% + ${SIZE} * ${(HORIZON_Y - VIEWBOX / 2) / VIEWBOX})`;

export const SPLASH_THEMES = {
  light: {
    canvas: '#f5f5f7',
    ink: '#1d1d1f',
    skyTop: '#fff7ec',
    skyMid: '#ffe8c7',
    skyHorizon: '#ffcf8f',
    groundTop: '#efdcc2',
    groundBottom: '#e4c8a3',
    sun: '#fba91e',
    glow: '#ffd98f',
  },
  dark: {
    canvas: '#000000',
    ink: '#f5f5f7',
    skyTop: '#060b1f',
    skyMid: '#1b2552',
    skyHorizon: '#e7824a',
    groundTop: '#0d1328',
    groundBottom: '#05080f',
    sun: '#ffc247',
    glow: '#ff9a4d',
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
    `--sc-ground-top:${t.groundTop}`,
    `--sc-ground-bottom:${t.groundBottom}`,
    `--sc-sun:${t.sun}`,
    `--sc-glow:${t.glow}`,
  ].join(';');
}

const ms = (n: number) => `${n}ms`;

/** CSS für das Intro (wird inline in den <head> gesetzt, < 4 KB). */
export function introCss(): string {
  const T = INTRO_TIMELINE;
  const R = INTRO_REDUCED_TIMELINE;
  const ease = EASE_IOS_CSS;
  const cellDelays = panelCells()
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
    `${id} .sc-sky{position:absolute;inset:0;background:linear-gradient(to bottom,var(--sc-sky-top) 0,var(--sc-sky-mid) calc(${HORIZON} * 0.55),var(--sc-sky-horizon) ${HORIZON},var(--sc-ground-top) ${HORIZON},var(--sc-ground-bottom) 100%)}`,
    `${id} .sc-scene,${id} .sc-logo{position:absolute;left:calc(50% - ${SIZE} / 2);top:calc(50% - ${SIZE} / 2);width:${SIZE};height:${SIZE}}`,
    `${id} svg{display:block;width:100%;height:100%;overflow:visible}`,
    `${id} .sc-rise{transform:translateY(${SUN_START_OFFSET}px)}`,
    `${id} .sc-rays{opacity:0;transform:rotate(${RAYS_START_DEG}deg);transform-box:view-box;transform-origin:${SUN.cx}px ${SUN.cy}px}`,
    `${id} .sc-glow{opacity:.35}`,
    `${id} .sc-cell{opacity:0}`,
    `${id} .sc-logo{opacity:0}`,
    `${id} .sc-wordmark{position:absolute;left:-50%;right:-50%;top:calc(100% + ${SIZE} * 0.1);text-align:center;font:600 calc(${SIZE} * 0.1)/1.2 -apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',Roboto,sans-serif;letter-spacing:-0.01em;color:var(--sc-ink)}`,
    `@keyframes sc-rise{to{transform:none}}`,
    `@keyframes sc-rays{to{opacity:1;transform:none}}`,
    `@keyframes sc-glow{to{opacity:1}}`,
    `@keyframes sc-cell{40%{opacity:.9}to{opacity:0}}`,
    `@keyframes sc-out{to{opacity:0}}`,
    `@keyframes sc-in{from{opacity:0}to{opacity:1}}`,
    `@keyframes sc-logo{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:none}}`,
    `@keyframes sc-lift{from{opacity:1}to{opacity:1;transform:scale(1.04)}}`,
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
  const clipHeight = HORIZON_Y + 2000;
  return (
    `<div id="${SPLASH_ID}" aria-hidden="true">` +
    `<div class="sc-sky"></div>` +
    `<svg class="sc-scene" viewBox="0 0 ${VIEWBOX} ${VIEWBOX}" focusable="false">` +
    `<defs>` +
    `<clipPath id="sc-clip"><rect x="-2000" y="-2000" width="${VIEWBOX + 4000}" height="${clipHeight}"/></clipPath>` +
    `<radialGradient id="sc-glow-grad"><stop offset="0" style="stop-color:var(--sc-glow);stop-opacity:.95"/><stop offset="1" style="stop-color:var(--sc-glow);stop-opacity:0"/></radialGradient>` +
    `</defs>` +
    `<g clip-path="url(#sc-clip)">` +
    `<circle class="sc-glow" cx="${SUN.cx}" cy="${SUN.cy}" r="240" fill="url(#sc-glow-grad)"/>` +
    `<g class="sc-rise">${sunMarkup('var(--sc-sun)', 'sc-rays')}</g>` +
    `</g>` +
    panelMarkup(true) +
    `</svg>` +
    `<div class="sc-logo">${iconSvg()}<div class="sc-wordmark">SolarCheck</div></div>` +
    `</div>`
  );
}
