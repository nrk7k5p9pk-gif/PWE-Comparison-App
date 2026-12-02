import { AnimatePresence, motion } from 'motion/react';
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { hrefFor } from '../../app/routes';
import { Button } from '../../components/Button';
import { BrandMark } from '../../components/Logo';
import { FlagDot } from '../../components/RedFlagList';
import { ScoreRing } from '../../components/ScoreRing';
import { PageHeader } from '../../components/Page';
import { SkeletonRows } from '../../components/Skeleton';
import { CheckIcon, ChevronRightIcon, PlusIcon } from '../../components/icons';
import { ProviderMark } from '../../components/ProviderMark';
import { offerProvider } from '../offers/marketView';
import { BREAKPOINTS, useMediaQuery } from '../../lib/useMediaQuery';
import { DURATION, EASE_IOS, staggerContainer, staggerItem } from '../../lib/motion';
import { formatInputNumber } from '../../lib/format';
import { useFormatters } from '../../lib/useFormatters';
import { MAX_COMPARE, selectCompareOffers, useCalcSettings, useData } from '../../store/data';
import { SourceBadge } from '../offers/OfferList';
import type { CompareColumn, CompareGroup, Verdict } from './compareModel';
import { KEY_ROWS } from './compareModel';
import { formatValue } from './formatValue';
import { useVerdictText } from './useVerdictText';
import { ReportPage } from './ReportPage';
import type { PageProps } from '../../App';
import { buildColumns, buildGroups, buildVerdict } from './compareModel';

// Diagramme (Recharts) erst laden, wenn der Vergleich geöffnet wird – hält den App-Start schlank.
const CompareCharts = lazy(() => import('./CompareCharts'));

/** Vergleich (CLAUDE.md 4.4) bzw. Bericht (#/compare/report). */
export function ComparePage({ params }: PageProps) {
  return params[0] === 'report' ? <ReportPage /> : <CompareOverview />;
}

/** Tabelle auf dem iPad, wischbare Karten auf dem Handy. */
function CompareOverview() {
  const { t } = useTranslation();
  const hydrated = useData((s) => s.hydrated);
  const offers = useData((s) => s.offers);
  const profile = useData((s) => s.profile);
  const compareIds = useData((s) => s.compareIds);
  const isTablet = useMediaQuery(`(min-width: ${BREAKPOINTS.tablet}px)`);

  const selected = useMemo(() => selectCompareOffers(offers, compareIds), [offers, compareIds]);
  const settings = useCalcSettings();
  const columns = useMemo(
    () => buildColumns(selected, profile, settings),
    [selected, profile, settings],
  );
  const groups = useMemo(() => buildGroups(columns), [columns]);
  const verdict = useMemo(() => buildVerdict(columns, groups), [columns, groups]);
  // Erst nur die wichtigsten Zeilen; alles andere und die Diagramme auf Wunsch
  const [allRows, setAllRows] = useState(false);
  const [chartsOpen, setChartsOpen] = useState(false);
  const shownGroups = useMemo(
    () =>
      allRows
        ? groups
        : groups
            .map((g) => ({ ...g, rows: g.rows.filter((r) => KEY_ROWS.includes(r.def.key)) }))
            .filter((g) => g.rows.length > 0),
    [groups, allRows],
  );
  const hiddenRows =
    groups.reduce((n, g) => n + g.rows.length, 0) -
    shownGroups.reduce((n, g) => n + g.rows.length, 0);

  return (
    <div>
      <PageHeader title={t('compare.title')} description={t('compare.description')} />
      {!hydrated ? (
        <SkeletonRows label={t('common.loading')} rows={4} />
      ) : offers.length < 2 ? (
        <Empty count={offers.length} />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-9"
        >
          {offers.length > 2 && (
            <motion.div variants={staggerItem}>
              <Selection />
            </motion.div>
          )}
          {verdict && (
            <motion.div variants={staggerItem} className="@container">
              <WinnerStage columns={columns} verdict={verdict} />
            </motion.div>
          )}
          <motion.section variants={staggerItem} aria-labelledby="compare-table-title">
            <h2 id="compare-table-title" className="headline mb-4 px-1 text-[24px] font-[650]">
              {t('compare.tableTitle')}
            </h2>
            {isTablet ? (
              <CompareTable columns={columns} groups={shownGroups} />
            ) : (
              <CompareCards columns={columns} groups={shownGroups} />
            )}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1">
              <p className="text-ink-muted text-[13.5px]">{t('compare.bestHint')}</p>
              <ToggleLink
                open={allRows}
                onToggle={() => setAllRows((v) => !v)}
                more={t('compare.allRows', { count: hiddenRows })}
                less={t('compare.fewerRows')}
              />
            </div>
          </motion.section>
          <motion.section variants={staggerItem} aria-labelledby="charts-title">
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <h2 id="charts-title" className="headline text-[24px] font-[650]">
                {t('compare.chartsTitle')}
              </h2>
              <ToggleLink
                open={chartsOpen}
                onToggle={() => setChartsOpen((v) => !v)}
                more={t('compare.showCharts')}
                less={t('compare.hideCharts')}
                controls="compare-charts"
              />
            </div>
            {chartsOpen && (
              <div id="compare-charts" className="mt-4">
                <Suspense fallback={<SkeletonRows label={t('common.loading')} rows={3} />}>
                  <CompareCharts columns={columns} />
                </Suspense>
              </div>
            )}
          </motion.section>
        </motion.div>
      )}
    </div>
  );
}

function Empty({ count }: { count: number }) {
  const { t } = useTranslation();
  return (
    <div className="bg-surface relative mx-auto flex max-w-[760px] flex-col items-center overflow-hidden rounded-[22px] px-6 pt-14 pb-12 text-center shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]">
      <div
        aria-hidden="true"
        className="absolute -top-28 left-1/2 size-80 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_179_71/0.22),transparent)]"
      />
      <BrandMark className="relative mb-6 size-24" />
      <h2 className="headline relative text-[26px] font-[650]">{t('compare.emptyTitle')}</h2>
      <p className="text-ink-muted relative mt-2 max-w-[44ch] leading-relaxed">
        {count === 1 ? t('compare.emptyOne') : t('compare.emptyText')}
      </p>
      <div className="relative mt-7 flex flex-wrap justify-center gap-3">
        <Button href={hrefFor('offers')}>{t('offers.toMarket')}</Button>
        <Button variant="secondary" href={hrefFor('offers', 'new')}>
          <PlusIcon className="size-[18px]" strokeWidth={2.2} />
          {t('offers.add')}
        </Button>
      </div>
    </div>
  );
}

/** Welche Angebote nebeneinander stehen (2–5). */
function Selection() {
  const { t } = useTranslation();
  const offers = useData((s) => s.offers);
  const compareIds = useData((s) => s.compareIds);
  const setCompareIds = useData((s) => s.setCompareIds);
  const current = selectCompareOffers(offers, compareIds).map((o) => o.id);

  const toggle = (id: string) => {
    const next = current.includes(id) ? current.filter((c) => c !== id) : [...current, id];
    setCompareIds(next);
  };

  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 px-1 text-[15px] font-semibold">
        {t('compare.selection', { max: MAX_COMPARE })}
      </legend>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [mask-image:linear-gradient(to_right,#000_calc(100%-28px),transparent)] [scrollbar-width:none] tablet:mx-0 tablet:flex-wrap tablet:px-0 tablet:[mask-image:none]">
        {offers.map((o) => {
          const on = current.includes(o.id);
          const disabled = on ? current.length <= 2 : current.length >= MAX_COMPARE;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              disabled={disabled}
              onClick={() => toggle(o.id)}
              className={`press inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-medium whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-55 ${
                on
                  ? 'bg-navy text-white dark:bg-white/12'
                  : 'bg-surface text-ink-muted ring-line hover:text-ink ring-1'
              }`}
            >
              {on && <CheckIcon className="text-sun size-4" strokeWidth={2.6} />}
              {o.installer || t('offer.unnamed')}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Auf-/Zuklappen als Textknopf (tertiär). */
function ToggleLink({
  open,
  onToggle,
  more,
  less,
  controls,
}: {
  open: boolean;
  onToggle: () => void;
  more: string;
  less: string;
  controls?: string;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
      className="text-accent-strong hover:bg-surface-muted/60 -mx-3 inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-[15px] font-semibold"
    >
      {open ? less : more}
      <ChevronRightIcon
        className={`ease-ios size-4 transition-transform duration-(--duration-base) ${open ? '-rotate-90' : 'rotate-90'}`}
      />
    </button>
  );
}

/** Signatur-Element: das beste Angebot mit einmaligem warmem Sonnenschein – kurz, Begründung auf Wunsch. */
function WinnerStage({ columns, verdict }: { columns: CompareColumn[]; verdict: Verdict }) {
  const { t } = useTranslation();
  const f = useFormatters();
  const text = useVerdictText()(columns, verdict);
  const [why, setWhy] = useState(false);
  const best = columns[verdict.bestIndex];
  if (!best?.score) return null;
  const a = best.analysis;
  const figures: [string, string][] = a
    ? [
        [t('compare.figurePrice'), f.eur(a.grossPriceEur)],
        [
          t('compare.figurePayback'),
          a.economics.paybackYears !== null
            ? `${f.one(a.economics.paybackYears)} ${t('units.years')}`
            : t('compare.figureNever'),
        ],
        [
          t('compare.figureProfit'),
          a.economics.profitAfter25YearsEur !== null
            ? f.eur(a.economics.profitAfter25YearsEur)
            : '–',
        ],
      ]
    : [];
  const hasWhy = Boolean(text.strengths || text.economic || text.bestFlags || text.others.length);

  return (
    <section
      aria-labelledby="winner-title"
      className="grain tablet:px-10 tablet:py-9 relative overflow-hidden rounded-[30px] bg-[linear-gradient(160deg,var(--sc-navy)_0%,var(--sc-navy-deep)_100%)] px-5 py-6 text-white shadow-[var(--shadow-lift)]"
    >
      {/* Sun-Burst: leuchtet einmal warm auf und bleibt danach als sanfter Schein */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.55 }}
        animate={{ opacity: [0, 1, 0.5], scale: [0.55, 1.12, 1] }}
        transition={{ duration: DURATION.slow * 4, ease: EASE_IOS, times: [0, 0.4, 1] }}
        className="pointer-events-none absolute -top-44 -right-28 size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_179_71/0.6),rgb(255_179_71/0.14)_55%,transparent)]"
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[14px] font-medium text-[#ffd9a0]">{t('verdict.label')}</p>
          <h2
            id="winner-title"
            className="headline tablet:text-[40px] mt-1.5 text-[28px] leading-[1.08] font-[680] [hyphens:auto]"
          >
            {text.name}
          </h2>
        </div>
        <ScoreRing score={best.score.total} band={best.score.band} onDark size="sm" />
      </div>

      {figures.length > 0 && (
        <dl className="relative mt-5 grid grid-cols-3 gap-3 border-t border-white/12 pt-4">
          {figures.map(([label, value]) => (
            <div key={label} className="flex min-w-0 flex-col justify-between">
              <dt className="text-[12.5px] leading-snug text-white/70">{label}</dt>
              <dd className="headline tablet:text-[24px] mt-0.5 text-[18px] leading-tight font-[650] tabular-nums">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <p className="relative mt-4 max-w-[60ch] text-[15.5px] leading-relaxed text-white/90">
        {text.lead}
      </p>

      <AnimatePresence initial={false}>
        {why && (
          <motion.div
            id="winner-why"
            key="why"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.base, ease: EASE_IOS }}
            className="relative max-w-[60ch]"
          >
            {text.strengths && (
              <p className="mt-3 text-[15.5px] leading-relaxed text-white/85">{text.strengths}</p>
            )}
            {text.economic && (
              <p className="mt-3 text-[15px] leading-relaxed text-white/80">{text.economic}</p>
            )}
            {text.bestFlags && (
              <p className="mt-3 text-[15px] leading-relaxed text-white/80">{text.bestFlags}</p>
            )}
            {text.others.length > 0 && (
              <ul className="mt-4 flex flex-col gap-2.5 border-t border-white/12 pt-4">
                {text.others.map((o, i) => (
                  <li
                    key={o.index}
                    className="flex gap-3 text-[15px] leading-relaxed text-white/85"
                  >
                    <FlagDot delay={0.2 + i * 0.15} />
                    <span>{o.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative mt-5 flex flex-wrap gap-2.5">
        {hasWhy && (
          <button
            type="button"
            aria-expanded={why}
            aria-controls="winner-why"
            onClick={() => setWhy((v) => !v)}
            className="press inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/12 px-4 text-[15px] font-semibold ring-1 ring-white/30 backdrop-blur-md hover:bg-white/18"
          >
            {why
              ? t('compare.whyLess')
              : text.others.length > 0
                ? t('compare.whyWithHints', { count: text.others.length })
                : t('compare.why')}
            <ChevronRightIcon
              className={`ease-ios size-4 transition-transform duration-(--duration-base) ${why ? '-rotate-90' : 'rotate-90'}`}
            />
          </button>
        )}
        <Button
          href={hrefFor('offers', best.offer.id)}
          variant="quiet"
          chevron
          className="!min-h-11 !text-white bg-white/12 ring-1 ring-white/30 backdrop-blur-md hover:bg-white/18"
        >
          {t('compare.winnerDetails')}
        </Button>
        <Button
          href={hrefFor('compare', 'report')}
          variant="quiet"
          className="!min-h-11 !text-white bg-white/12 ring-1 ring-white/30 backdrop-blur-md hover:bg-white/18"
        >
          {t('report.open')}
        </Button>
      </div>
    </section>
  );
}

function OfferHeader({ column }: { column: CompareColumn }) {
  const { t } = useTranslation();
  return (
    <a href={hrefFor('offers', column.offer.id)} className="group flex min-w-0 items-center gap-3">
      {column.score && <ScoreRing score={column.score.total} band={column.score.band} size="sm" />}
      <span className="min-w-0">
        <span className="block text-[16px] leading-snug font-semibold [text-wrap:balance] [hyphens:manual] group-hover:underline">
          {column.offer.installer || t('offer.unnamed')}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-1.5">
          <SourceBadge offer={column.offer} />
          {column.flags.length > 0 && (
            <span className="text-ink-muted inline-flex items-center gap-1.5 text-[12.5px] font-medium">
              <span className="bg-coral size-2 rounded-full" />
              {t('flags.count', { count: column.flags.length })}
            </span>
          )}
        </span>
        {!column.analysis && (
          <span className="text-coral-ink mt-1 block text-[12.5px] font-medium">
            {t('compare.incomplete')}
          </span>
        )}
      </span>
    </a>
  );
}

/** iPad: Tabelle, erste Spalte fixiert, horizontal scrollbar, Bestwert hervorgehoben. */
function CompareTable({ columns, groups }: { columns: CompareColumn[]; groups: CompareGroup[] }) {
  const { t } = useTranslation();
  const f = useFormatters();
  return (
    <div className="bg-surface overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]">
      {/* relative: hält auch absolut positionierte Screenreader-Texte im Scrollbereich */}
      {/* tabIndex: Tastatur kann den waagerecht scrollbaren Bereich erreichen und scrollen */}
      <div
        className="focus-visible:ring-accent relative overflow-x-auto overscroll-x-contain rounded-[22px] focus-visible:ring-2 focus-visible:outline-none"
        tabIndex={0}
        role="region"
        aria-label={t('compare.tableTitle')}
      >
        <table className="w-full min-w-max border-separate border-spacing-0 text-left">
          <caption className="sr-only">{t('compare.tableTitle')}</caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="bg-surface border-line sticky left-0 z-10 w-[220px] min-w-[180px] border-r border-b px-5 py-4 text-[13px] font-medium text-ink-muted"
              >
                <span className="sr-only">{t('compare.metric')}</span>
              </th>
              {columns.map((c) => (
                <th
                  key={c.offer.id}
                  scope="col"
                  className="border-line min-w-[160px] border-b px-4 py-4 align-top"
                >
                  <OfferHeader column={c} />
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((group) => (
            <tbody key={group.def.key}>
              <tr>
                <th
                  scope="colgroup"
                  colSpan={columns.length + 1}
                  className="bg-surface-muted/50 text-ink-muted border-line border-b px-5 pt-4 pb-2 text-[13px] font-semibold"
                >
                  <span className="sticky left-5">{t(group.def.titleKey)}</span>
                </th>
              </tr>
              {group.rows.map((row) => (
                <tr key={row.def.key}>
                  <th
                    scope="row"
                    className="bg-surface border-line sticky left-0 z-10 border-r border-b px-5 py-3 text-[14.5px] font-medium"
                  >
                    {t(row.def.labelKey)}
                  </th>
                  {row.values.map((v, i) => {
                    const best = row.best.includes(i);
                    return (
                      <td
                        key={columns[i]?.offer.id ?? i}
                        className={`border-line border-b px-4 py-3 text-[16px] tabular-nums ${
                          best ? 'bg-accent-soft text-accent-ink font-semibold' : ''
                        }`}
                      >
                        {formatValue(row.def.format, v, f, t)}
                        {best && <span className="sr-only"> ({t('compare.best')})</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  );
}

/** Handy: wischbare Karten (Scroll-Snap); darüber Reiter mit Firmennamen statt Punkten. */
function CompareCards({ columns, groups }: { columns: CompareColumn[]; groups: CompareGroup[] }) {
  const { t } = useTranslation();
  const f = useFormatters();
  const scroller = useRef<HTMLUListElement>(null);
  const tabRow = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // Aktiven Reiter sichtbar halten, wenn man durch die Karten wischt
  useEffect(() => {
    const tab = tabRow.current?.children[active] as HTMLElement | undefined;
    tab?.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [active]);

  const goTo = (i: number) => {
    const el = scroller.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    el.scrollTo?.({ left: card.offsetLeft - el.offsetLeft - 16, behavior: 'smooth' });
    setActive(i);
  };

  return (
    <div>
      <div
        ref={tabRow}
        role="group"
        aria-label={t('compare.cardTabs')}
        className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]"
      >
        {columns.map((c, i) => {
          const p = offerProvider(c.offer);
          return (
            <button
              key={c.offer.id}
              type="button"
              aria-current={i === active ? 'true' : undefined}
              onClick={() => goTo(i)}
              className={`press inline-flex min-h-11 max-w-[13rem] shrink-0 items-center gap-2 rounded-full py-1 pr-4 pl-1.5 text-[14.5px] font-semibold transition-colors duration-(--duration-fast) ${
                i === active
                  ? 'bg-navy text-white dark:bg-white/14'
                  : 'bg-surface text-ink shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.08]'
              }`}
            >
              <ProviderMark initials={p.initials} tone={p.tone} size="sm" />
              <span className="truncate">
                {p.kwp !== null
                  ? `${p.name}, ${formatInputNumber(p.kwp, f.language, 2)} kWp`
                  : c.offer.installer || t('offer.unnamed')}
              </span>
            </button>
          );
        })}
      </div>
      <ul
        ref={scroller}
        aria-label={t('compare.cardsLabel')}
        onScroll={(e) => {
          const el = e.currentTarget;
          const card = el.firstElementChild as HTMLElement | null;
          if (!card) return;
          setActive(
            Math.min(columns.length - 1, Math.round(el.scrollLeft / (card.offsetWidth + 12))),
          );
        }}
        className="relative -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-4 pb-2 [scrollbar-width:none]"
      >
        {columns.map((c, i) => (
          <li
            key={c.offer.id}
            className="bg-surface relative w-[86%] max-w-[360px] shrink-0 snap-center overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]"
          >
            <div className="border-line border-b px-5 py-4">
              <OfferHeader column={c} />
            </div>
            {groups.map((group) => (
              <section key={group.def.key} className="border-line border-b last:border-b-0">
                <h3 className="bg-surface-muted/50 text-ink-muted border-line border-b px-5 pt-3 pb-1.5 text-[12.5px] font-semibold">
                  {t(group.def.titleKey)}
                </h3>
                <dl className="divide-line divide-y">
                  {group.rows.map((row) => {
                    const best = row.best.includes(i);
                    return (
                      <div
                        key={row.def.key}
                        className={`flex items-baseline justify-between gap-3 px-5 py-2.5 ${
                          best ? 'bg-accent-soft text-accent-ink' : ''
                        }`}
                      >
                        <dt className="text-[14px]">{t(row.def.labelKey)}</dt>
                        <dd
                          className={`text-right text-[15px] tabular-nums ${best ? 'font-semibold' : ''}`}
                        >
                          {formatValue(row.def.format, row.values[i] ?? null, f, t)}
                          {best && <span className="sr-only"> ({t('compare.best')})</span>}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </section>
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}
