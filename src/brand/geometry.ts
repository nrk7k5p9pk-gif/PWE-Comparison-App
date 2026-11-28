/**
 * Gemeinsame Geometrie für App-Icon und Start-Animation (Koordinatensystem 512 × 512).
 * Das Intro endet exakt im App-Icon, weil beide diese Werte verwenden.
 *
 * Diese Datei (und alles in src/brand/) darf nur reines TypeScript ohne DOM nutzen:
 * Sie wird auch von vite.config.ts und von scripts/generate-brand-assets.ts gelesen.
 */

export const VIEWBOX = 512;
export const TILE_RADIUS = 112;

export const SUN = { cx: 256, cy: 232, r: 76 } as const;

/** Strahlen nur in der oberen Hälfte (Sonnenaufgang). Winkel in Grad, 0° = rechts. */
export const RAY_ANGLES = [180, 225, 270, 315, 360] as const;
export const RAY_INNER = 106;
export const RAY_OUTER = 138;
export const RAY_WIDTH = 22;

/** Solarmodul: Rahmen mit 4 × 2 Zellen. Oberkante = Horizont der Intro-Szene. */
export const PANEL = { x: 104, y: 300, width: 304, height: 124, radius: 18, gap: 8 } as const;
export const PANEL_COLUMNS = 4;
export const PANEL_ROWS = 2;

export const HORIZON_Y = PANEL.y;

export const COLORS = {
  tileTop: '#ffb648',
  tileBottom: '#f97316',
  sunOnTile: '#ffffff',
  panelFrame: '#152c52',
  panelCell: '#27508a',
  cellGlow: '#ffc861',
} as const;

export interface Cell {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Reihenfolge beim „Aufladen“ (spaltenweise von links nach rechts). */
  order: number;
}

export function panelCells(): Cell[] {
  const { x, y, width, height, gap } = PANEL;
  const w = (width - gap * (PANEL_COLUMNS + 1)) / PANEL_COLUMNS;
  const h = (height - gap * (PANEL_ROWS + 1)) / PANEL_ROWS;
  const cells: Cell[] = [];
  for (let col = 0; col < PANEL_COLUMNS; col++) {
    for (let row = 0; row < PANEL_ROWS; row++) {
      cells.push({
        x: x + gap + col * (w + gap),
        y: y + gap + row * (h + gap),
        width: w,
        height: h,
        order: col * PANEL_ROWS + row,
      });
    }
  }
  return cells;
}

export interface Ray {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export function rays(): Ray[] {
  const round = (n: number) => Math.round(n * 100) / 100;
  return RAY_ANGLES.map((deg) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x1: round(SUN.cx + Math.cos(rad) * RAY_INNER),
      y1: round(SUN.cy + Math.sin(rad) * RAY_INNER),
      x2: round(SUN.cx + Math.cos(rad) * RAY_OUTER),
      y2: round(SUN.cy + Math.sin(rad) * RAY_OUTER),
    };
  });
}
