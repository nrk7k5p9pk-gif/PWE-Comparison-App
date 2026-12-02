import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { hrefFor } from '../../app/routes';
import { Button } from '../../components/Button';
import { AppIcon } from '../../components/Logo';
import { BandLabel } from '../../components/ScoreRing';
import { useFlagText } from '../../components/flagText';
import { ChevronLeftIcon } from '../../components/icons';
import { KNOWLEDGE_DATE } from '../../data/knowledge';
import { formatDate } from '../../lib/format';
import { printPage } from '../../lib/native';
import { useFormatters } from '../../lib/useFormatters';
import { selectCompareOffers, useCalcSettings, useData } from '../../store/data';
import { buildColumns, buildGroups, buildVerdict } from './compareModel';
import { formatValue } from './formatValue';
import { useVerdictText } from './useVerdictText';

/**
 * Vergleichsbericht (CLAUDE.md 4.7): druckoptimiert – im iOS-Teilen-Menü als PDF sicherbar.
 * Logo, Navy/Sonne und saubere Tabellen; gedruckt immer hell.
 */
export function ReportPage() {
  const { t } = useTranslation();
  const f = useFormatters();
  const offers = useData((s) => s.offers);
  const profile = useData((s) => s.profile);
  const compareIds = useData((s) => s.compareIds);
  const settings = useCalcSettings();
  const verdictText = useVerdictText();
  const flagText = useFlagText();

  const columns = useMemo(
    () => buildColumns(selectCompareOffers(offers, compareIds), profile, settings),
    [offers, compareIds, profile, settings],
  );
  const groups = useMemo(() => buildGroups(columns), [columns]);
  const verdict = useMemo(() => buildVerdict(columns, groups), [columns, groups]);
  const text = verdict ? verdictText(columns, verdict) : null;
  const today = new Date().toISOString().slice(0, 10);
  const name = (i: number) => columns[i]?.offer.installer || t('offer.unnamed');

  return (
    <div className="mx-auto max-w-[900px] print:max-w-none">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button variant="tertiary" chevron={false} href={hrefFor('compare')} className="-ml-1">
          <ChevronLeftIcon className="size-4" />
          {t('compare.title')}
        </Button>
        <Button onClick={() => void printPage()} disabled={columns.length === 0}>
          {t('report.print')}
        </Button>
      </div>

      <article className="report bg-surface overflow-hidden rounded-[24px] shadow-[var(--shadow-card)] print:rounded-none print:shadow-none dark:ring-1 dark:ring-white/[0.06] print:dark:ring-0">
        <header className="flex flex-wrap items-center tablet:px-7 tablet:pt-7 gap-x-4 gap-y-2 px-5 pt-5 pb-5 print:px-0 print:pt-0">
          <AppIcon className="size-12" />
          <div className="min-w-[9rem] flex-1">
            <p className="headline text-[20px] leading-6 font-[650]">{t('app.name')}</p>
            <p className="text-ink-muted text-[13px]">{t('app.region')}</p>
          </div>
          <p className="text-ink-muted text-[13px] whitespace-nowrap">
            {t('report.created', { date: formatDate(today, f.language) })}
          </p>
        </header>

        <div className="tablet:px-7 tablet:pb-7 px-5 pb-6 print:px-0">
          <h1 className="headline text-[34px] leading-[1.08] font-[680] print:text-[26pt]">
            {t('report.title')}
          </h1>
          <p className="text-ink-muted mt-2 text-[15px] leading-relaxed">
            {t('report.household', {
              consumption: f.int(profile.annualConsumptionKwh),
              price: f.eurCents(profile.electricityPriceEurPerKwh),
              share: f.percent(profile.daytimeShare),
            })}{' '}
            {profile.updatedAt === null && t('offerDetail.defaultsNote')}
          </p>

          {columns.length === 0 ? (
            <p className="mt-8 text-[16px]">{t('report.empty')}</p>
          ) : (
            <>
              {text && verdict && (
                <section className="grain relative mt-7 overflow-hidden rounded-[22px] bg-[linear-gradient(160deg,var(--sc-navy)_0%,var(--sc-navy-deep)_100%)] px-6 py-6 text-white break-inside-avoid">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-32 -right-20 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(255_179_71/0.45),transparent)]"
                  />
                  <p className="relative text-[13px] font-medium text-[#ffd9a0]">
                    {t('verdict.label')}
                  </p>
                  <h2 className="headline relative mt-1 text-[26px] font-[650]">
                    {text.name}
                    <span className="ml-3 text-[18px] font-[600] text-[#ffd9a0]">
                      {t('score.short', { score: verdict.score })}
                    </span>
                  </h2>
                  <p className="relative mt-3 text-[15px] leading-relaxed text-white/90">
                    {text.lead} {text.strengths}
                  </p>
                  {text.economic && (
                    <p className="relative mt-2 text-[14px] leading-relaxed text-white/80">
                      {text.economic}
                    </p>
                  )}
                  {text.bestFlags && (
                    <p className="relative mt-2 text-[14px] leading-relaxed text-white/80">
                      {text.bestFlags}
                    </p>
                  )}
                  {text.others.map((o) => (
                    <p
                      key={o.index}
                      className="relative mt-2 text-[14px] leading-relaxed text-white/80"
                    >
                      {o.text}
                    </p>
                  ))}
                </section>
              )}

              <section className="mt-8">
                <h2 className="headline mb-3 text-[22px] font-[650]">{t('compare.tableTitle')}</h2>
                <div
                  className="focus-visible:ring-accent relative overflow-x-auto rounded-[12px] focus-visible:ring-2 focus-visible:outline-none print:overflow-visible"
                  tabIndex={0}
                  role="region"
                  aria-label={t('compare.tableTitle')}
                >
                  <table className="w-full min-w-max border-separate border-spacing-0 text-left text-[14px] print:min-w-0 print:text-[9.5pt]">
                    <thead>
                      <tr>
                        <th className="bg-navy rounded-tl-[12px] px-3 py-2.5 text-[12.5px] font-medium text-white/75">
                          {t('compare.metric')}
                        </th>
                        {columns.map((c, i) => (
                          <th
                            key={c.offer.id}
                            className={`bg-navy px-3 py-2.5 align-top font-semibold text-white ${
                              i === columns.length - 1 ? 'rounded-tr-[12px]' : ''
                            }`}
                          >
                            {name(i)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    {groups.map((group) => (
                      <tbody key={group.def.key} className="break-inside-avoid">
                        <tr>
                          <th
                            colSpan={columns.length + 1}
                            className="text-ink-muted border-line border-b px-3 pt-4 pb-1.5 text-[12px] font-semibold"
                          >
                            {t(group.def.titleKey)}
                          </th>
                        </tr>
                        {group.rows.map((row) => (
                          <tr key={row.def.key}>
                            <th scope="row" className="border-line border-b px-3 py-2 font-medium">
                              {t(row.def.labelKey)}
                            </th>
                            {row.values.map((v, i) => {
                              const best = row.best.includes(i);
                              const score = row.def.key === 'score' ? columns[i]?.score : null;
                              return (
                                <td
                                  key={columns[i]?.offer.id ?? i}
                                  className={`border-line border-b px-3 py-2 tabular-nums ${
                                    best ? 'bg-accent-soft text-accent-ink font-semibold' : ''
                                  }`}
                                >
                                  {formatValue(row.def.format, v, f, t)}
                                  {score && (
                                    <span className="ml-1.5 text-[12px]">
                                      <BandLabel band={score.band} />
                                    </span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    ))}
                  </table>
                </div>
                <p className="text-ink-muted mt-2 text-[12.5px]">{t('compare.bestHint')}</p>
              </section>

              <section className="mt-8">
                <h2 className="headline mb-3 text-[22px] font-[650]">{t('report.flagsTitle')}</h2>
                <div className="flex flex-col gap-4">
                  {columns.map((c, i) => (
                    <div key={c.offer.id} className="break-inside-avoid">
                      <p className="text-[15px] font-semibold">{name(i)}</p>
                      {c.flags.length === 0 ? (
                        <p className="text-ink-muted text-[14px]">{t('report.noFlags')}</p>
                      ) : (
                        <ul className="mt-1 flex flex-col gap-1">
                          {c.flags.map((fl) => (
                            <li key={fl.id} className="flex gap-2.5 text-[14px] leading-snug">
                              <span
                                aria-hidden="true"
                                className="bg-coral mt-[6px] size-2 shrink-0 rounded-full"
                              />
                              <span>
                                <span className="font-medium">{flagText(fl, 'title')}:</span>{' '}
                                <span className="text-ink-muted">{flagText(fl, 'text')}</span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <section className="border-line mt-8 border-t pt-5 break-inside-avoid">
                <h2 className="text-[15px] font-semibold">{t('report.assumptionsTitle')}</h2>
                <p className="text-ink-muted mt-1 text-[13px] leading-relaxed">
                  {t('report.assumptions', {
                    yield: f.int(settings.assumptions.specificYieldKwhPerKwp),
                    increase: f.percent(settings.assumptions.electricityPriceIncreasePerYear),
                    feedIn: f.eurCents(profile.feedInTariffEurPerKwh),
                    years: settings.assumptions.analysisYears,
                  })}{' '}
                  {t('knowledge.asOf', { date: formatDate(KNOWLEDGE_DATE, f.language) })}.{' '}
                  {t('knowledge.disclaimer')}
                </p>
              </section>
            </>
          )}
        </div>
      </article>
    </div>
  );
}
