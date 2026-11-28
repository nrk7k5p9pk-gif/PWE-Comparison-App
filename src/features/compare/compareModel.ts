import { analyzeStoredOffer, offerSizeKwp } from '../../data/analysis';
import type { HouseholdProfile, Offer } from '../../data/types';
import type { Better, OfferAnalysis } from '../../engine';
import { bestIndices } from '../../engine';

export interface CompareColumn {
  offer: Offer;
  analysis: OfferAnalysis | null;
}

export type ValueFormat = 'eur' | 'kwh' | 'kwp' | 'percent' | 'years' | 'eurCents' | 'yearsInt';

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

export function buildColumns(offers: Offer[], profile: HouseholdProfile): CompareColumn[] {
  return offers.map((offer) => ({ offer, analysis: analyzeStoredOffer(offer, profile) }));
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
