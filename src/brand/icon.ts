import { COLORS, SUN, TILE_RADIUS, VIEWBOX, rays, sunCells, upperHalfPath } from './geometry.ts';

/**
 * Verläufe für das Zeichen. `prefix` macht die IDs eindeutig, wenn mehrere SVGs auf einer Seite stehen.
 */
export function markDefs(prefix = 'sc'): string {
  const { cx, cy, r } = SUN;
  return (
    `<linearGradient id="${prefix}-sun" gradientUnits="userSpaceOnUse" x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy}">` +
    `<stop offset="0" stop-color="${COLORS.sunTop}"/><stop offset="1" stop-color="${COLORS.sunHorizon}"/>` +
    `</linearGradient>` +
    `<linearGradient id="${prefix}-cells" gradientUnits="userSpaceOnUse" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy + r}">` +
    `<stop offset="0" stop-color="${COLORS.cellTop}"/><stop offset="1" stop-color="${COLORS.cellBottom}"/>` +
    `</linearGradient>` +
    `<clipPath id="${prefix}-disc"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`
  );
}

/** Das Zeichen selbst: obere Sonnenhälfte + Zellen der Spiegelung. */
export function markBody(prefix = 'sc'): string {
  const cells = sunCells()
    .map(
      (c) =>
        `<rect x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}" rx="5" fill="url(#${prefix}-cells)"/>`,
    )
    .join('');
  return (
    `<path d="${upperHalfPath()}" fill="url(#${prefix}-sun)"/>` +
    `<g clip-path="url(#${prefix}-disc)">${cells}</g>`
  );
}

/** Zeichen ohne Hintergrund (z. B. für helle Flächen). */
export function markSvg(prefix = 'sc-mark'): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEWBOX} ${VIEWBOX}">` +
    `<defs>${markDefs(prefix)}</defs>${markBody(prefix)}</svg>`
  );
}

/** Dezenter Strahlenkranz (Intro). */
export function raysMarkup(color: string, cls = ''): string {
  const lines = rays()
    .map((r) => `<line x1="${r.x1}" y1="${r.y1}" x2="${r.x2}" y2="${r.y2}"/>`)
    .join('');
  const c = cls ? ` class="${cls}"` : '';
  return `<g${c} style="stroke:${color}" stroke-width="4" stroke-linecap="round">${lines}</g>`;
}

/**
 * App-Icon als vollständiges SVG.
 * @param square true = ohne eigene Rundung (iOS/maskable runden selbst ab)
 * @param inset Verkleinerung des Motivs (0–1) für maskierbare Icons (Safe Zone)
 */
export function iconSvg({ square = false, inset = 1 } = {}): string {
  const rx = square ? 0 : TILE_RADIUS;
  const c = VIEWBOX / 2;
  const motif =
    `<circle cx="${SUN.cx}" cy="${SUN.cy}" r="${SUN.r * 1.45}" fill="url(#sc-halo)"/>` +
    markBody('sc');
  const content =
    inset === 1
      ? motif
      : `<g transform="translate(${c} ${c}) scale(${inset}) translate(${-c} ${-c})">${motif}</g>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEWBOX} ${VIEWBOX}">` +
    `<defs>` +
    `<linearGradient id="sc-tile" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${COLORS.tileTop}"/><stop offset="1" stop-color="${COLORS.tileBottom}"/>` +
    `</linearGradient>` +
    `<radialGradient id="sc-halo"><stop offset="0" stop-color="${COLORS.halo}" stop-opacity=".3"/>` +
    `<stop offset=".55" stop-color="${COLORS.halo}" stop-opacity=".1"/><stop offset="1" stop-color="${COLORS.halo}" stop-opacity="0"/></radialGradient>` +
    markDefs('sc') +
    `<clipPath id="sc-tile-clip"><rect width="${VIEWBOX}" height="${VIEWBOX}" rx="${rx}"/></clipPath>` +
    `</defs>` +
    `<g clip-path="url(#sc-tile-clip)">` +
    `<rect width="${VIEWBOX}" height="${VIEWBOX}" fill="url(#sc-tile)"/>` +
    content +
    `</g>` +
    `</svg>`
  );
}
