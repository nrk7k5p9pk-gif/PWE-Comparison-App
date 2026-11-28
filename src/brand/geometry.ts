/**
 * Gemeinsame Geometrie für App-Icon, Logo und Start-Animation (Koordinatensystem 512 × 512).
 *
 * Das Zeichen: Die Sonne geht über dem Atlantik auf. Die obere Hälfte ist die volle Sonnenscheibe,
 * die untere Hälfte – ihre Spiegelung im Wasser – ist in Solarzellen geteilt (3 Reihen × 4 Spalten).
 * Das Intro endet exakt im App-Icon, weil beide diese Werte verwenden.
 *
 * Diese Datei (und alles in src/brand/) darf nur reines TypeScript ohne DOM nutzen:
 * Sie wird auch von vite.config.ts und von scripts/generate-brand-assets.ts gelesen.
 */

export const VIEWBOX = 512;
export const TILE_RADIUS = 112;

/** Sonnenscheibe; ihr Mittelpunkt liegt auf dem Horizont. */
export const SUN = { cx: 256, cy: 264, r: 156 } as const;
export const HORIZON_Y = SUN.cy;

/** Zellen der Spiegelung. */
export const CELL_ROWS = 3;
export const CELL_COLUMNS = 4;
/** Fuge zwischen den Zellen und zwischen Horizont und erster Reihe. */
export const CELL_GAP = 11;

/** Strahlenkranz (nur im Intro, sehr dezent). */
export const RAY_COUNT = 16;
export const RAY_INNER = 196;
export const RAY_OUTER = 300;

export const COLORS = {
  /** Kachel: Atlantik bei Nacht → tiefes Blau. */
  tileTop: '#143a66',
  tileBottom: '#081a30',
  /** Sonne: warmes Gold → Orange am Horizont. */
  sunTop: '#ffd166',
  sunHorizon: '#ff8a3d',
  /** Spiegelung: Orange → Koralle. */
  cellTop: '#ff7a3d',
  cellBottom: '#e8455a',
  /** Leuchten der Zellen im Intro. */
  cellGlow: '#fff1c9',
  halo: '#ffb347',
} as const;

export interface Cell {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Reihenfolge beim „Aufladen“ (Reihe für Reihe von oben, je Reihe von links). */
  order: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

/** Zellraster unter dem Horizont (relativ zur Sonne in Endposition). */
export function sunCells(): Cell[] {
  const { cx, cy, r } = SUN;
  const top = cy + CELL_GAP;
  const height = (r - CELL_GAP - CELL_GAP * (CELL_ROWS - 1)) / CELL_ROWS;
  const width = (2 * r - CELL_GAP * (CELL_COLUMNS - 1)) / CELL_COLUMNS;
  const cells: Cell[] = [];
  for (let row = 0; row < CELL_ROWS; row++) {
    for (let col = 0; col < CELL_COLUMNS; col++) {
      cells.push({
        x: round(cx - r + col * (width + CELL_GAP)),
        y: round(top + row * (height + CELL_GAP)),
        width: round(width),
        height: round(height),
        order: row * CELL_COLUMNS + col,
      });
    }
  }
  return cells;
}

/**
 * Fugen als Rechtecke: eine waagerechte Fuge am Horizont, eine zwischen den Reihen und
 * senkrechte Fugen zwischen den Spalten. Sie werden in der Hintergrundfarbe über die
 * Sonnenscheibe gelegt – so „schneiden“ sie die Spiegelung in Zellen, auch während die Sonne steigt.
 */
export function cellSeams(
  extendBelow = 0,
): { x: number; y: number; width: number; height: number }[] {
  const { cx, r } = SUN;
  const cells = sunCells();
  const left = cx - r - 4;
  const fullWidth = 2 * r + 8;
  const bottom = SUN.cy + r + 4 + extendBelow;
  const firstY = cells[0]?.y ?? HORIZON_Y + CELL_GAP;
  const pitch = (cells[CELL_COLUMNS]?.y ?? firstY) - firstY;
  const seams: { x: number; y: number; width: number; height: number }[] = [
    { x: left, y: HORIZON_Y, width: fullWidth, height: CELL_GAP },
  ];
  // Reihenfugen im gleichen Takt – bei `extendBelow` auch unterhalb der Endposition.
  for (let y = firstY + pitch - CELL_GAP; pitch > 0 && y < bottom; y += pitch) {
    seams.push({ x: left, y: round(y), width: fullWidth, height: CELL_GAP });
  }
  for (const c of cells.slice(1, CELL_COLUMNS)) {
    seams.push({
      x: round(c.x - CELL_GAP),
      y: HORIZON_Y,
      width: CELL_GAP,
      height: round(bottom - HORIZON_Y),
    });
  }
  return seams;
}

/** Endpunkte der Strahlen (nur obere Hälfte, Sonnenaufgang). */
export function rays(): { x1: number; y1: number; x2: number; y2: number }[] {
  const out = [];
  for (let i = 0; i < RAY_COUNT; i++) {
    const deg = 180 + (180 / RAY_COUNT) * (i + 0.5);
    const rad = (deg * Math.PI) / 180;
    out.push({
      x1: round(SUN.cx + Math.cos(rad) * RAY_INNER),
      y1: round(SUN.cy + Math.sin(rad) * RAY_INNER),
      x2: round(SUN.cx + Math.cos(rad) * RAY_OUTER),
      y2: round(SUN.cy + Math.sin(rad) * RAY_OUTER),
    });
  }
  return out;
}

/** Halbkreis-Pfad der oberen Sonnenhälfte. */
export function upperHalfPath(): string {
  const { cx, cy, r } = SUN;
  return `M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z`;
}
