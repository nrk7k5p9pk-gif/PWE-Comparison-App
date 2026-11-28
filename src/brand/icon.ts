import {
  COLORS,
  PANEL,
  RAY_WIDTH,
  SUN,
  TILE_RADIUS,
  VIEWBOX,
  panelCells,
  rays,
} from './geometry.ts';

/** Sonne + Strahlen als SVG-Fragment in einer Farbe. Strahlen in einer eigenen Gruppe (drehbar). */
export function sunMarkup(color: string, raysClass = ''): string {
  const lines = rays()
    .map((r) => `<line x1="${r.x1}" y1="${r.y1}" x2="${r.x2}" y2="${r.y2}"/>`)
    .join('');
  const cls = raysClass ? ` class="${raysClass}"` : '';
  return (
    `<circle cx="${SUN.cx}" cy="${SUN.cy}" r="${SUN.r}" style="fill:${color}"/>` +
    `<g${cls} style="stroke:${color}" stroke-width="${RAY_WIDTH}" stroke-linecap="round">${lines}</g>`
  );
}

/** Solarmodul (Rahmen + Zellen) als SVG-Fragment; optional mit Leuchtflächen pro Zelle. */
export function panelMarkup(withGlow = false): string {
  const { x, y, width, height, radius } = PANEL;
  const cells = panelCells();
  const cellRects = cells
    .map(
      (c) =>
        `<rect x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}" rx="6" fill="${COLORS.panelCell}"/>`,
    )
    .join('');
  const glows = withGlow
    ? cells
        .map(
          (c) =>
            `<rect class="sc-cell sc-cell-${c.order}" x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}" rx="6" fill="${COLORS.cellGlow}"/>`,
        )
        .join('')
    : '';
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${COLORS.panelFrame}"/>${cellRects}${glows}`;
}

/**
 * App-Icon als vollständiges SVG.
 * @param square true = ohne eigene Rundung (iOS/maskable runden selbst ab)
 * @param inset Verkleinerung des Motivs (0–1) für maskierbare Icons (Safe Zone)
 */
export function iconSvg({ square = false, inset = 1 } = {}): string {
  const rx = square ? 0 : TILE_RADIUS;
  const c = VIEWBOX / 2;
  const motif = `${sunMarkup(COLORS.sunOnTile)}${panelMarkup()}`;
  const content =
    inset === 1
      ? motif
      : `<g transform="translate(${c} ${c}) scale(${inset}) translate(${-c} ${-c})">${motif}</g>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEWBOX} ${VIEWBOX}">` +
    `<defs><linearGradient id="sc-tile" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${COLORS.tileTop}"/><stop offset="1" stop-color="${COLORS.tileBottom}"/>` +
    `</linearGradient></defs>` +
    `<rect width="${VIEWBOX}" height="${VIEWBOX}" rx="${rx}" fill="url(#sc-tile)"/>` +
    content +
    `</svg>`
  );
}
