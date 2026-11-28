/**
 * Diagrammfarben aus den Marken-Tokens (CLAUDE.md 5.4). Recharts braucht echte Farbwerte,
 * deshalb stehen sie hier noch einmal; ein Test prüft, dass sie zu src/index.css passen.
 * Reihen im Vergleich (bis 5 Angebote): Navy, Sea, Sonne, Koralle, Grau – Reihenfolge fest.
 * Im Dark Mode übernimmt Sea die Hauptreihe, ein helleres Sea die zweite.
 */
export const CHART_THEME = {
  light: {
    series: ['#0a1f38', '#1f5f9a', '#ffb347', '#e8455a', '#8a97a8'],
    grid: '#dce3ec',
    axis: '#526178',
    zero: '#526178',
  },
  dark: {
    series: ['#5b9bd5', '#a9cbec', '#ffb347', '#ff6b7a', '#7d8ea3'],
    grid: '#1d3450',
    axis: '#95a7bd',
    zero: '#95a7bd',
  },
} as const;

export type ChartTheme = (typeof CHART_THEME)[keyof typeof CHART_THEME];

export function seriesColor(theme: ChartTheme, index: number): string {
  return theme.series[index % theme.series.length] ?? theme.series[0];
}
