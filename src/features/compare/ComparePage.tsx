import { motion } from 'motion/react';
import { Suspense, lazy, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { hrefFor } from '../../app/routes';
import { Button } from '../../components/Button';
import { BrandMark } from '../../components/Logo';
import { PageHeader } from '../../components/Page';
import { SkeletonRows } from '../../components/Skeleton';
import { CheckIcon, PlusIcon } from '../../components/icons';
import { BREAKPOINTS, useMediaQuery } from '../../lib/useMediaQuery';
import { DURATION, EASE_IOS, staggerContainer, staggerItem } from '../../lib/motion';
import { useFormatters } from '../../lib/useFormatters';
import { MAX_COMPARE, selectCompareOffers, useData } from '../../store/data';
import { DemoBadge } from '../offers/OfferList';
import type { CompareColumn, CompareGroup } from './compareModel';
import { formatValue } from './formatValue';
import { buildColumns, buildGroups, findWinner } from './compareModel';

// Diagramme (Recharts) erst laden, wenn der Vergleich geöffnet wird – hält den App-Start schlank.
const CompareCharts = lazy(() => import('./CompareCharts'));

/** Vergleich (CLAUDE.md 4.4): Tabelle auf dem iPad, wischbare Karten auf dem Handy. */
export function ComparePage() {
  const { t } = useTranslation();
  const hydrated = useData((s) => s.hydrated);
  const offers = useData((s) => s.offers);
  const profile = useData((s) => s.profile);
  const compareIds = useData((s) => s.compareIds);
  const isTablet = useMediaQuery(`(min-width: ${BREAKPOINTS.tablet}px)`);

  const selected = useMemo(() => selectCompareOffers(offers, compareIds), [offers, compareIds]);
  const columns = useMemo(() => buildColumns(selected, profile), [selected, profile]);
  const groups = useMemo(() => buildGroups(columns), [columns]);
  const winner = useMemo(() => findWinner(columns), [columns]);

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
          {winner && (
            <motion.div variants={staggerItem}>
              <WinnerStage columns={columns} winnerIndex={winner.index} />
            </motion.div>
          )}
          <motion.section variants={staggerItem} aria-labelledby="compare-table-title">
            <h2 id="compare-table-title" className="headline mb-4 px-1 text-[24px] font-[650]">
              {t('compare.tableTitle')}
            </h2>
            {isTablet ? (
              <CompareTable columns={columns} groups={groups} />
            ) : (
              <CompareCards columns={columns} groups={groups} />
            )}
            <p className="text-ink-muted mt-3 px-1 text-[13.5px]">{t('compare.bestHint')}</p>
          </motion.section>
          <motion.div variants={staggerItem}>
            <Suspense fallback={<SkeletonRows label={t('common.loading')} rows={3} />}>
              <CompareCharts columns={columns} />
            </Suspense>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

function Empty({ count }: { count: number }) {
  const { t } = useTranslation();
  const loadDemoOffers = useData((s) => s.loadDemoOffers);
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
        <Button href={hrefFor('offers', 'new')}>
          <PlusIcon className="size-[18px]" strokeWidth={2.2} />
          {t('offers.add')}
        </Button>
        <Button variant="secondary" onClick={loadDemoOffers}>
          {t('offers.loadDemos')}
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
    <fieldset>
      <legend className="mb-3 px-1 text-[15px] font-semibold">
        {t('compare.selection', { max: MAX_COMPARE })}
      </legend>
      <div className="flex flex-wrap gap-2">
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
              className={`press inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-medium disabled:cursor-not-allowed disabled:opacity-55 ${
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

/** Signatur-Element: das wirtschaftlichste Angebot mit warmem Sonnenschein. */
function WinnerStage({ columns, winnerIndex }: { columns: CompareColumn[]; winnerIndex: number }) {
  const { t } = useTranslation();
  const f = useFormatters();
  const winner = findWinner(columns);
  const column = columns[winnerIndex];
  if (!winner || !column) return null;
  const runnerUp = winner.runnerUpIndex !== null ? columns[winner.runnerUpIndex] : null;

  return (
    <section
      aria-labelledby="winner-title"
      className="grain relative overflow-hidden rounded-[30px] bg-[linear-gradient(160deg,var(--sc-navy)_0%,var(--sc-navy-deep)_100%)] px-6 py-8 text-white shadow-[var(--shadow-lift)] tablet:px-10 tablet:py-10"
    >
      {/* Sun-Burst: einmal kurz aufleuchten, dann ruhig */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: DURATION.slow * 3, ease: EASE_IOS }}
        className="pointer-events-none absolute -top-40 -right-24 size-[28rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_179_71/0.55),rgb(255_179_71/0.12)_55%,transparent)]"
      />
      <BrandMark className="tablet:block absolute top-10 right-10 hidden size-20 opacity-90" />
      <p className="tablet:pr-28 relative text-[14px] font-medium text-[#ffd9a0]">
        {t('compare.winnerLabel')}
      </p>
      <h2
        id="winner-title"
        className="headline tablet:pr-28 relative mt-2 max-w-[18ch] text-[34px] leading-[1.05] font-[680] tablet:text-[44px]"
      >
        {column.offer.installer || t('offer.unnamed')}
      </h2>
      {column.offer.isDemo && (
        <span className="relative mt-3 inline-block rounded-full bg-white/12 px-2.5 py-0.5 text-[12.5px] font-semibold ring-1 ring-white/25">
          {t('common.example')}
        </span>
      )}
      <p className="relative mt-4 max-w-[52ch] text-[17px] leading-relaxed text-white/85">
        {t('compare.winnerText', {
          profit: f.eur(winner.profit25),
          lead: winner.lead !== null ? f.eur(winner.lead) : '',
          runnerUp: runnerUp?.offer.installer ?? '',
        })}{' '}
        {winner.payback !== null && t('compare.winnerPayback', { years: f.one(winner.payback) })}
      </p>
      <Button
        href={hrefFor('offers', column.offer.id)}
        className="relative mt-6 !min-h-11 bg-white/12 text-white ring-1 ring-white/30 backdrop-blur-md hover:bg-white/18"
        variant="quiet"
        chevron
      >
        {t('compare.winnerDetails')}
      </Button>
    </section>
  );
}

function OfferHeader({ column }: { column: CompareColumn }) {
  const { t } = useTranslation();
  return (
    <a href={hrefFor('offers', column.offer.id)} className="group block min-w-0">
      <span className="block truncate text-[16px] font-semibold group-hover:underline">
        {column.offer.installer || t('offer.unnamed')}
      </span>
      {column.offer.isDemo && (
        <span className="mt-1 inline-block">
          <DemoBadge />
        </span>
      )}
      {!column.analysis && (
        <span className="text-coral mt-1 block text-[12.5px] font-medium">
          {t('compare.incomplete')}
        </span>
      )}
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
      <div className="relative overflow-x-auto overscroll-x-contain">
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

/** Handy: wischbare Karten (Scroll-Snap), nächste Karte schaut hervor; Punkte zeigen die Position. */
function CompareCards({ columns, groups }: { columns: CompareColumn[]; groups: CompareGroup[] }) {
  const { t } = useTranslation();
  const f = useFormatters();
  const scroller = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  return (
    <div>
      <ul
        ref={scroller}
        aria-label={t('compare.cardsLabel')}
        onScroll={(e) => {
          const el = e.currentTarget;
          const card = el.firstElementChild as HTMLElement | null;
          if (!card) return;
          setActive(Math.round(el.scrollLeft / (card.offsetWidth + 12)));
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
              <dl
                key={group.def.key}
                className="divide-line border-line divide-y border-b last:border-b-0"
              >
                <dt className="bg-surface-muted/50 text-ink-muted px-5 pt-3 pb-1.5 text-[12.5px] font-semibold">
                  {t(group.def.titleKey)}
                </dt>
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
            ))}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
        {columns.map((c, i) => (
          <span
            key={c.offer.id}
            className={`h-1.5 rounded-full transition-opacity ${
              i === active ? 'bg-sun w-5' : 'bg-line w-1.5'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
