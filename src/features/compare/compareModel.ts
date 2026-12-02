import { offerSizeKwp } from '../../data/analysis';
import type { CalcSettings } from '../../data/evaluate';
import { DEFAULT_CALC_SETTINGS, evaluateOffer, todayIso } from '../../data/evaluate';
import type { HouseholdProfile, Offer } from '../../data/types';
import type { Better, OfferAnalysis, RedFlag, ScoreResult } from '../../engine';
import { bestIndices } from '../../engine';

/** Zeilen, die der Vergleich zuerst zeigt – der Rest unter „Alle Kennzahlen“. */
export const KEY_ROWS: readonly string[] = [
  'score',
  'flags',
  'gross',
  'kwp',
  'payback',
  'profit25',
];

export interface CompareColumn {
  offer: Offer;
  analysis: OfferAnalysis | null;
  flags: RedFlag[];
  score: ScoreResult | null;
}

export type ValueFormat =
  'eur' | 'kwh' | 'kwp' | 'percent' | 'years' | 'eurCents' | 'yearsInt' | 'score' | 'count';

export interface CompareRowDef {
  key: string;
  /** i18n-Schlüssel der Beschriftung. */
  labelKey: string;
  format: ValueFormat;
  better?: Better;
  value: (c: CompareColumn) => number | null;
  /** Zeile nur zeigen, wenn mindestens ein Angebot einen Wert hat. */
  optional?: boolean;
}

export interface CompareGroupDef {
  key: string;
  titleKey: string;
  rows: CompareRowDef[];
}

const a = (c: CompareColumn) => c.analysis;

/** Zeilen des Vergleichs, nach Themen gruppiert (CLAUDE.md 4.4). */
export const COMPARE_GROUPS: CompareGroupDef[] = [
  {
    key: 'rating',
    titleKey: 'compare.groupRating',
    rows: [
      {
        key: 'score',
        labelKey: 'score.title',
        format: 'score',
        better: 'higher',
        value: (c) => c.score?.total ?? null,
      },
      {
        key: 'flags',
        labelKey: 'flags.title',
        format: 'count',
        better: 'lower',
        value: (c) => c.flags.length,
      },
    ],
  },
  {
    key: 'price',
    titleKey: 'compare.groupPrice',
    rows: [
      {
        key: 'gross',
        labelKey: 'metrics.grossPrice',
        format: 'eur',
        better: 'lower',
        value: (c) => a(c)?.grossPriceEur ?? null,
      },
      {
        key: 'perKwp',
        labelKey: 'metrics.pricePerKwp',
        format: 'eur',
        better: 'lower',
        value: (c) => a(c)?.pricePerKwpEur ?? null,
      },
      {
        key: 'perKwpNoBattery',
        labelKey: 'metrics.pricePerKwpNoBattery',
        format: 'eur',
        better: 'lower',
        value: (c) => a(c)?.pricePerKwpExcludingBatteryEur?.value ?? null,
      },
      {
        key: 'perBatteryKwh',
        labelKey: 'metrics.pricePerBatteryKwh',
        format: 'eur',
        better: 'lower',
        optional: true,
        value: (c) => a(c)?.pricePerUsableBatteryKwhEur?.value ?? null,
      },
    ],
  },
  {
    key: 'system',
    titleKey: 'compare.groupSystem',
    rows: [
      {
        key: 'kwp',
        labelKey: 'offer.systemSize',
        format: 'kwp',
        value: (c) => offerSizeKwp(c.offer),
      },
      {
        key: 'battery',
        labelKey: 'offer.battery',
        format: 'kwh',
        value: (c) => (c.offer.battery.usableKwh > 0 ? c.offer.battery.usableKwh : null),
      },
      {
        key: 'production',
        labelKey: 'metrics.production',
        format: 'kwh',
        better: 'higher',
        value: (c) => a(c)?.expectedAnnualProductionKwh ?? null,
      },
      {
        key: 'autarky',
        labelKey: 'metrics.autarky',
        format: 'percent',
        better: 'higher',
        value: (c) => a(c)?.firstYearFlows.autarkyRate ?? null,
      },
    ],
  },
  {
    key: 'money',
    titleKey: 'compare.groupMoney',
    rows: [
      {
        key: 'savings',
        labelKey: 'metrics.savings',
        format: 'eur',
        better: 'higher',
        value: (c) => a(c)?.economics.firstYearSavingsEur ?? null,
      },
      {
        key: 'payback',
        labelKey: 'metrics.payback',
        format: 'years',
        better: 'lower',
        value: (c) => a(c)?.economics.paybackYears ?? null,
      },
      {
        key: 'profit20',
        labelKey: 'metrics.profit20',
        format: 'eur',
        better: 'higher',
        value: (c) => a(c)?.economics.profitAfter20YearsEur ?? null,
      },
      {
        key: 'profit25',
        labelKey: 'metrics.profit25',
        format: 'eur',
        better: 'higher',
        value: (c) => a(c)?.economics.profitAfter25YearsEur ?? null,
      },
      {
        key: 'lcoe',
        labelKey: 'metrics.lcoe',
        format: 'eurCents',
        better: 'lower',
        value: (c) => a(c)?.economics.lcoeEurPerKwh ?? null,
      },
    ],
  },
  {
    key: 'warranty',
    titleKey: 'compare.groupWarranty',
    rows: [
      {
        key: 'wInstaller',
        labelKey: 'offer.warrantyInstaller',
        format: 'yearsInt',
        better: 'higher',
        optional: true,
        value: (c) => c.offer.warranties.installerYears,
      },
      {
        key: 'wInverter',
        labelKey: 'offer.warrantyInverter',
        format: 'yearsInt',
        better: 'higher',
        optional: true,
        value: (c) => c.offer.warranties.inverterYears,
      },
      {
        key: 'wModule',
        labelKey: 'offer.warrantyModuleProduct',
        format: 'yearsInt',
        better: 'higher',
        optional: true,
        value: (c) => c.offer.warranties.moduleProductYears,
      },
    ],
  },
];

export interface CompareRow {
  def: CompareRowDef;
  values: (number | null)[];
  best: number[];
}

export interface CompareGroup {
  def: CompareGroupDef;
  rows: CompareRow[];
}

export function buildColumns(
  offers: Offer[],
  profile: HouseholdProfile,
  settings: CalcSettings = DEFAULT_CALC_SETTINGS,
  today: string = todayIso(),
): CompareColumn[] {
  return offers.map((offer) => ({ offer, ...evaluateOffer(offer, profile, settings, today) }));
}

export function buildGroups(columns: CompareColumn[]): CompareGroup[] {
  return COMPARE_GROUPS.map((def) => ({
    def,
    rows: def.rows
      .map((row) => {
        const values = columns.map(row.value);
        return { def: row, values, best: row.better ? bestIndices(values, row.better) : [] };
      })
      .filter((r) => !r.def.optional || r.values.some((v) => v !== null)),
  })).filter((g) => g.rows.length > 0);
}

export interface Winner {
  index: number;
  profit25: number;
  payback: number | null;
  /** Vorsprung vor dem Zweitbesten (nach 25 Jahren). */
  lead: number | null;
  runnerUpIndex: number | null;
}

/** Am wirtschaftlichsten = höchster Gewinn nach 25 Jahren (nur auswertbare Angebote). */
export function findWinner(columns: CompareColumn[]): Winner | null {
  const ranked = columns
    .map((c, index) => ({ index, profit: c.analysis?.economics.profitAfter25YearsEur ?? null }))
    .filter((r): r is { index: number; profit: number } => r.profit !== null)
    .sort((x, y) => y.profit - x.profit);
  const [first, second] = ranked;
  if (!first || ranked.length < 2) return null;
  return {
    index: first.index,
    profit25: first.profit,
    payback: columns[first.index]?.analysis?.economics.paybackYears ?? null,
    lead: second ? first.profit - second.profit : null,
    runnerUpIndex: second?.index ?? null,
  };
}

/** Zeilen, die als Stärke des Gewinners genannt werden können – wichtigste zuerst. */
const STRENGTH_ROWS = [
  'profit25',
  'payback',
  'perKwpNoBattery',
  'gross',
  'autarky',
  'lcoe',
  'wInstaller',
  'wInverter',
  'wModule',
] as const;
export type StrengthKey = (typeof STRENGTH_ROWS)[number];

export interface Verdict {
  /** Bestes Angebot nach Gesamtbewertung. */
  bestIndex: number;
  score: number;
  /** Abstand zum Zweitplatzierten in Punkten. */
  gap: number | null;
  /** Bis zu drei Zeilen, in denen das beste Angebot den Bestwert hat. */
  strengths: StrengthKey[];
  /** Am wirtschaftlichsten (Gewinn nach 25 Jahren), falls nicht das beste Angebot. */
  economicIndex: number | null;
  /** Wichtige Warnsignale des besten Angebots (vor der Unterschrift klären). */
  bestFlags: RedFlag[];
  /** Je anderes Angebot die wichtigsten Warnsignale (max. zwei). */
  others: { index: number; flags: RedFlag[] }[];
}

/**
 * Klartext-Fazit (CLAUDE.md 4.4) als Daten: wer vorne liegt, warum, und worauf man bei den
 * anderen achten muss. Die Sätze baut die Oberfläche aus den Übersetzungen.
 */
export function buildVerdict(columns: CompareColumn[], groups: CompareGroup[]): Verdict | null {
  const scored = columns
    .map((c, index) => ({
      index,
      score: c.score?.total ?? null,
      profit: c.analysis?.economics.profitAfter25YearsEur ?? -Infinity,
    }))
    .filter((r): r is { index: number; score: number; profit: number } => r.score !== null)
    .sort((a, b) => b.score - a.score || b.profit - a.profit);
  const [best, second] = scored;
  if (!best || scored.length < 2) return null;

  const rows = new Map(groups.flatMap((g) => g.rows).map((r) => [r.def.key, r]));
  const strengths = STRENGTH_ROWS.filter((key) => rows.get(key)?.best.includes(best.index)).slice(
    0,
    3,
  );

  const economic = findWinner(columns);
  const bestColumn = columns[best.index];
  return {
    bestIndex: best.index,
    score: best.score,
    gap: second ? best.score - second.score : null,
    strengths,
    economicIndex: economic && economic.index !== best.index ? economic.index : null,
    bestFlags: bestColumn?.flags.filter((f) => f.severity === 'high') ?? [],
    others: columns
      .map((c, index) => ({ index, flags: c.flags.slice(0, 2) }))
      .filter((o) => o.index !== best.index && o.flags.length > 0),
  };
}

/** Kumulierter Cashflow je Jahr (Jahr 0 = Kaufpreis) für das Liniendiagramm. */
export function cashflowSeries(columns: CompareColumn[]): Record<string, number>[] {
  const years = Math.max(0, ...columns.map((c) => c.analysis?.economics.years.length ?? 0));
  return Array.from({ length: years + 1 }, (_, year) => {
    const row: Record<string, number> = { year };
    columns.forEach((c, i) => {
      if (!c.analysis) return;
      row[`s${i}`] =
        year === 0
          ? -c.analysis.grossPriceEur
          : (c.analysis.economics.years[year - 1]?.cumulativeCashflowEur ?? Number.NaN);
    });
    return row;
  });
}
