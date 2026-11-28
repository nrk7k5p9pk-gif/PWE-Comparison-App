import { describe, expect, it } from 'vitest';
import { defaultProfile, emptyOffer } from '../../data/defaults';
import { demoOffers } from '../../data/demoOffers';
import {
  buildColumns,
  buildGroups,
  buildVerdict,
  cashflowSeries,
  findWinner,
} from './compareModel';

const profile = defaultProfile();
const columns = buildColumns(demoOffers(), profile);
const groups = buildGroups(columns);
const row = (key: string) => groups.flatMap((g) => g.rows).find((r) => r.def.key === key);

describe('Vergleichsmodell', () => {
  it('rechnet alle Beispiele', () => {
    expect(columns.every((c) => c.analysis !== null)).toBe(true);
  });

  it('niedrigster Endpreis ist Bestwert (C mit 9.900 €)', () => {
    expect(row('gross')?.values).toEqual([17000, 18204, 9900]);
    expect(row('gross')?.best).toEqual([2]);
  });

  it('Größe und Speicher werden nicht bewertet', () => {
    expect(row('kwp')?.best).toEqual([]);
    expect(row('battery')?.values).toEqual([10, 15, null]);
  });

  it('höchste Eigenversorgung hat der größte Speicher (B)', () => {
    expect(row('autarky')?.best).toEqual([1]);
  });

  it('Gewinner ist das Angebot mit dem höchsten Gewinn nach 25 Jahren', () => {
    const winner = findWinner(columns);
    const profits = columns.map((c) => c.analysis?.economics.profitAfter25YearsEur ?? 0);
    expect(winner?.index).toBe(profits.indexOf(Math.max(...profits)));
    expect(winner?.lead).toBeGreaterThan(0);
  });

  it('kein Gewinner mit weniger als zwei auswertbaren Angeboten', () => {
    const [first] = demoOffers();
    expect(findWinner(buildColumns(first ? [first, emptyOffer()] : [], profile))).toBeNull();
  });

  it('Cashflow beginnt beim negativen Kaufpreis und hat 26 Punkte', () => {
    const series = cashflowSeries(columns);
    expect(series).toHaveLength(26);
    expect(series[0]).toMatchObject({ year: 0, s0: -17000, s1: -18204, s2: -9900 });
    expect(series[25]?.s0).toBeCloseTo(
      columns[0]?.analysis?.economics.profitAfter25YearsEur ?? 0,
      6,
    );
  });

  it('unvollständige Angebote erscheinen mit leeren Werten', () => {
    const cols = buildColumns([emptyOffer(), ...demoOffers()], profile);
    expect(cols[0]?.analysis).toBeNull();
    expect(buildGroups(cols)[0]?.rows[0]?.values[0]).toBeNull();
  });
});

describe('Bewertung und Fazit im Vergleich', () => {
  const today = '2026-11-28';
  const cols = buildColumns(demoOffers(new Date(`${today}T10:00:00Z`)), profile, undefined, today);
  const grps = buildGroups(cols);

  it('erste Gruppe: Gesamtbewertung und Zahl der Warnsignale', () => {
    expect(grps[0]?.rows.map((r) => r.def.key)).toEqual(['score', 'flags']);
    expect(grps[0]?.rows[1]?.values).toEqual([0, 8, 0]);
  });

  it('A liegt vorne, mit konkreten Stärken', () => {
    const v = buildVerdict(cols, grps);
    expect(v?.bestIndex).toBe(0);
    expect(v?.score).toBe(cols[0]?.score?.total);
    expect(v?.gap).toBeGreaterThan(0);
    expect(v?.strengths.length).toBeGreaterThan(0);
    expect(v?.bestFlags).toEqual([]);
  });

  it('rein finanziell vorne ist B – das Fazit nennt es getrennt', () => {
    const v = buildVerdict(cols, grps);
    expect(v?.economicIndex).toBe(1);
  });

  it('bei B werden die zwei wichtigsten Warnsignale genannt', () => {
    const v = buildVerdict(cols, grps);
    expect(v?.others).toHaveLength(1);
    expect(v?.others[0]?.index).toBe(1);
    expect(v?.others[0]?.flags.every((f) => f.severity === 'high')).toBe(true);
  });

  it('kein Fazit mit weniger als zwei bewerteten Angeboten', () => {
    const [first] = cols;
    expect(first ? buildVerdict([first], buildGroups([first])) : null).toBeNull();
  });
});
