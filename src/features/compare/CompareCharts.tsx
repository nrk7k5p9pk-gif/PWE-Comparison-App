import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useIsDark, useReducedMotion } from '../../app/usePreferences';
import { LOCALES } from '../../i18n/languages';
import type { ChartTheme } from '../../lib/chartColors';
import { CHART_THEME, seriesColor } from '../../lib/chartColors';
import { DURATION_MS } from '../../lib/motion';
import { useFormatters } from '../../lib/useFormatters';
import type { CompareColumn } from './compareModel';
import { cashflowSeries } from './compareModel';

/** Diagramme im Vergleich (Recharts, Farben aus den Marken-Tokens). Wird bei Bedarf geladen. */
export default function CompareCharts({ columns }: { columns: CompareColumn[] }) {
  const { t } = useTranslation();
  const theme = useIsDark() ? CHART_THEME.dark : CHART_THEME.light;
  const animate = !useReducedMotion();
  const analyzable = columns
    .map((c, i) => ({ c, i }))
    .filter(
      (
        x,
      ): x is {
        c: CompareColumn & { analysis: NonNullable<CompareColumn['analysis']> };
        i: number;
      } => x.c.analysis !== null,
    );
  if (analyzable.length === 0) return null;

  return (
    <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <ChartCard title={t('compare.cashflowTitle')} text={t('compare.cashflowText')}>
        <CashflowChart columns={columns} theme={theme} animate={animate} />
        <Legend columns={columns} theme={theme} />
      </ChartCard>
      <ChartCard title={t('compare.perKwpTitle')} text={t('compare.perKwpText')}>
        <PerKwpChart items={analyzable} theme={theme} animate={animate} />
      </ChartCard>
    </div>
  );
}

function ChartCard({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <section className="bg-surface min-w-0 rounded-[22px] p-5 shadow-[var(--shadow-card)] tablet:p-6 dark:ring-1 dark:ring-white/[0.06]">
      <h2 className="headline text-[22px] font-[650]">{title}</h2>
      <p className="text-ink-muted mt-1 mb-5 text-[14.5px] leading-relaxed">{text}</p>
      {children}
    </section>
  );
}

/** Tooltip im Card-Stil. */
function TooltipCard({
  title,
  rows,
}: {
  title: string;
  rows: { color: string; label: string; value: string }[];
}) {
  return (
    <div className="bg-surface ring-line min-w-[180px] rounded-[16px] px-4 py-3 text-[13.5px] shadow-[var(--shadow-lift)] ring-1">
      <p className="mb-1.5 font-semibold">{title}</p>
      {rows.map((r) => (
        <p key={r.label} className="flex items-center gap-2 py-0.5">
          <span className="size-2.5 shrink-0 rounded-full" style={{ background: r.color }} />
          <span className="text-ink-muted min-w-0 flex-1 truncate">{r.label}</span>
          <span className="font-semibold tabular-nums">{r.value}</span>
        </p>
      ))}
    </div>
  );
}

function Legend({ columns, theme }: { columns: CompareColumn[]; theme: ChartTheme }) {
  const { t } = useTranslation();
  return (
    <ul className="text-ink-muted mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px]">
      {columns.map((c, i) =>
        c.analysis ? (
          <li key={c.offer.id} className="inline-flex items-center gap-2">
            <span
              className="h-[3px] w-5 rounded-full"
              style={{ background: seriesColor(theme, i) }}
            />
            {c.offer.installer || t('offer.unnamed')}
          </li>
        ) : null,
      )}
    </ul>
  );
}

function CashflowChart({
  columns,
  theme,
  animate,
}: {
  columns: CompareColumn[];
  theme: ChartTheme;
  animate: boolean;
}) {
  const { t } = useTranslation();
  const f = useFormatters();
  const data = cashflowSeries(columns);
  const compact = (n: number) =>
    new Intl.NumberFormat(LOCALES[f.language], {
      notation: 'compact',
      maximumFractionDigits: 0,
      style: 'currency',
      currency: 'EUR',
    }).format(n);

  return (
    <div className="h-[280px] tablet:h-[320px]" role="img" aria-label={t('compare.cashflowTitle')}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={theme.grid} strokeDasharray="0" vertical={false} />
          <XAxis
            dataKey="year"
            tick={{ fill: theme.axis, fontSize: 12.5 }}
            tickLine={false}
            axisLine={{ stroke: theme.grid }}
            ticks={[0, 5, 10, 15, 20, 25]}
            tickFormatter={(y: number) =>
              y === 0 ? t('compare.today') : t('compare.yearShort', { year: y })
            }
          />
          <YAxis
            tick={{ fill: theme.axis, fontSize: 12.5 }}
            tickLine={false}
            axisLine={false}
            width={84}
            tickFormatter={compact}
          />
          <ReferenceLine y={0} stroke={theme.zero} strokeWidth={1.5} />
          <Tooltip
            cursor={{ stroke: theme.grid, strokeWidth: 1.5 }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <TooltipCard
                  title={
                    label === 0 ? t('compare.today') : t('compare.afterYears', { year: label })
                  }
                  rows={payload.map((p) => {
                    const i = Number(String(p.dataKey).slice(1));
                    return {
                      color: seriesColor(theme, i),
                      label: columns[i]?.offer.installer ?? '',
                      value: f.eur(Number(p.value)),
                    };
                  })}
                />
              ) : null
            }
          />
          {columns.map((c, i) =>
            c.analysis ? (
              <Line
                key={c.offer.id}
                type="monotone"
                dataKey={`s${i}`}
                name={c.offer.installer}
                stroke={seriesColor(theme, i)}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, strokeWidth: 0 }}
                isAnimationActive={animate}
                animationDuration={DURATION_MS.slow * 3}
                animationBegin={i * 120}
                animationEasing="ease-out"
              />
            ) : null,
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function PerKwpChart({
  items,
  theme,
  animate,
}: {
  items: { c: CompareColumn & { analysis: NonNullable<CompareColumn['analysis']> }; i: number }[];
  theme: ChartTheme;
  animate: boolean;
}) {
  const { t } = useTranslation();
  const f = useFormatters();
  const data = items.map(({ c, i }) => ({
    name: c.offer.installer || t('offer.unnamed'),
    value: Math.round(c.analysis.pricePerKwpEur ?? 0),
    color: seriesColor(theme, i),
  }));

  return (
    <div className="h-[280px] tablet:h-[320px]" role="img" aria-label={t('compare.perKwpTitle')}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 28, right: 4, bottom: 0, left: 4 }}>
          <CartesianGrid stroke={theme.grid} vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: theme.axis, fontSize: 12.5 }}
            tickLine={false}
            axisLine={{ stroke: theme.grid }}
            interval={0}
            tickFormatter={(name: string) => (name.length > 20 ? `${name.slice(0, 19)}…` : name)}
          />
          <YAxis hide domain={[0, 'dataMax']} />
          <Tooltip
            cursor={{ fill: theme.grid, opacity: 0.4 }}
            content={({ active, payload }) => {
              const p = payload?.[0]?.payload as (typeof data)[number] | undefined;
              return active && p ? (
                <TooltipCard
                  title={t('metrics.pricePerKwp')}
                  rows={[{ color: p.color, label: p.name, value: f.eur(p.value) }]}
                />
              ) : null;
            }}
          />
          <Bar
            dataKey="value"
            radius={[10, 10, 10, 10]}
            maxBarSize={64}
            isAnimationActive={animate}
            animationDuration={DURATION_MS.slow * 2}
            animationEasing="ease-out"
          >
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
            <LabelList
              dataKey="value"
              position="top"
              formatter={(v: unknown) => f.eur(Number(v))}
              style={{ fill: theme.axis, fontSize: 12.5, fontWeight: 600 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
