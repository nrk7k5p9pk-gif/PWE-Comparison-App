import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { hrefFor } from '../../app/routes';
import { useLanguage } from '../../app/usePreferences';
import { Button } from '../../components/Button';
import { Disclosure } from '../../components/Form';
import { Narrow, PageHeader } from '../../components/Page';
import { CheckIcon, ChevronRightIcon, PlusIcon } from '../../components/icons';
import { ProviderMark } from '../../components/ProviderMark';
import { evaluateOffer } from '../../data/evaluate';
import type { MarketPackage } from '../../data/marketOffers';
import {
  MARKET_DATA_AS_OF,
  MARKET_PACKAGES,
  REQUEST_ONLY_PROVIDERS,
  isExactPackage,
  isMarketOffer,
  marketOfferId,
  packagePricePerKwp,
  packageSizeKwp,
  packageToOffer,
  providerNote,
  sizeForAnnualConsumptionKwp,
} from '../../data/marketOffers';
import { BATTERY_ADDON_PRICE_CORRIDOR_EUR, MARKET_PRICE_CORRIDOR_EUR_PER_KWP } from '../../engine';
import { formatCurrency, formatDate, formatInputNumber, formatNumber } from '../../lib/format';
import { DURATION, EASE_IOS, SPRING_UI, staggerContainer, staggerItem } from '../../lib/motion';
import { MAX_COMPARE, selectCompareOffers, useCalcSettings, useData } from '../../store/data';
import type { Evaluated, MarketFilter, MarketSort } from './marketView';
import {
  MARKET_PROVIDERS,
  NO_FILTER,
  SCALE_DOT,
  isFiltered,
  providerInitials,
  providerTone,
  viewPackages,
} from './marketView';
import { OffersTabs } from './OffersTabs';

const SURFACE =
  'bg-surface divide-line divide-y overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]';

/**
 * Marktübersicht (CLAUDE.md 4.8): veröffentlichte Richtpreise, für den eigenen Haushalt durchgerechnet.
 * #/offers (auch #/offers/market)
 */
/** Zahl der Pakete, die ohne „Alle zeigen“ sichtbar sind. */
const TOP_COUNT = 3;

export function MarketPage() {
  const { t } = useTranslation();
  const language = useLanguage();
  const profile = useData((s) => s.profile);
  const saveOffer = useData((s) => s.saveOffer);
  const deleteOffer = useData((s) => s.deleteOffer);
  const hydrated = useData((s) => s.hydrated);
  const offers = useData((s) => s.offers);
  const compareIds = useData((s) => s.compareIds);
  const setCompareIds = useData((s) => s.setCompareIds);
  const settings = useCalcSettings();
  const profileSet = profile.updatedAt !== null;

  const { assumptions } = settings;
  const needKwp = sizeForAnnualConsumptionKwp(
    profile.annualConsumptionKwh,
    assumptions.specificYieldKwhPerKwp,
    assumptions.orientationFactors[profile.roofOrientation],
    assumptions.shadingFactors[profile.shading],
  );

  const evaluated = useMemo<Evaluated[]>(
    () =>
      MARKET_PACKAGES.map((pkg) => {
        const kwp = packageSizeKwp(pkg);
        const perKwp = packagePricePerKwp(pkg);
        if (!isExactPackage(pkg)) return { pkg, kwp, perKwp, paybackYears: null, profit25: null };
        const { analysis } = evaluateOffer(packageToOffer(pkg, ''), profile, settings);
        return {
          pkg,
          kwp,
          perKwp,
          paybackYears: analysis?.economics.paybackYears ?? null,
          profit25: analysis?.economics.profitAfter25YearsEur ?? null,
        };
      }),
    [profile, settings],
  );

  const home = { needKwp, annualConsumptionKwh: profile.annualConsumptionKwh };
  const byProfit = viewPackages(evaluated, NO_FILTER, 'profit', home);
  const exact = byProfit.filter((e) => isExactPackage(e.pkg));
  // „Am besten für dein Haus“ bleibt beim Paket mit dem höchsten Gewinn – egal wie sortiert wird
  const bestId = exact[0]?.profit25 !== null ? exact[0]?.pkg.id : undefined;

  const [filter, setFilter] = useState<MarketFilter>(NO_FILTER);
  const [sort, setSort] = useState<MarketSort>('profit');
  const [needOpen, setNeedOpen] = useState(false);
  // Übersichtlich: erst die besten drei, der Rest auf Wunsch. Ausgewählte bleiben immer sichtbar.
  const [showAll, setShowAll] = useState(false);
  const allPackages = viewPackages(evaluated, filter, sort, home);
  const hasBatteryChoice =
    MARKET_PACKAGES.some((p) => p.batteryKwh > 0) &&
    MARKET_PACKAGES.some((p) => p.batteryKwh === 0);

  const chosen = new Set(offers.filter(isMarketOffer).map((o) => o.id));
  const comparedCount = selectCompareOffers(offers, compareIds).length;

  // Ein Tipp nimmt das Paket in den Vergleich auf, ein zweiter nimmt es wieder heraus.
  const toggleCompare = (pkg: MarketPackage) => {
    const id = marketOfferId(pkg);
    if (chosen.has(id)) {
      deleteOffer(id);
      return;
    }
    const note = t('market.transferNote', {
      source: pkg.source.label,
      date: formatDate(pkg.source.asOf, language),
    });
    const current = selectCompareOffers(offers, compareIds).map((o) => o.id);
    saveOffer(packageToOffer(pkg, note));
    if (compareIds !== null && current.length < MAX_COMPARE) setCompareIds([...current, id]);
  };

  const eur = (n: number) => formatCurrency(n, language);
  const corridor = MARKET_PRICE_CORRIDOR_EUR_PER_KWP;

  const visible =
    showAll || isFiltered(filter)
      ? allPackages
      : allPackages.filter((e, i) => i < TOP_COUNT || chosen.has(marketOfferId(e.pkg)));
  const hidden = allPackages.length - visible.length;

  return (
    <Narrow>
      <PageHeader title={t('market.title')} description={t('market.description')} />
      <OffersTabs active="market" />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-9"
      >
        {/* Signatur dieser Seite: der eigene Bedarf – kurz, Details auf Wunsch */}
        <motion.section
          variants={staggerItem}
          aria-labelledby="need-title"
          className="bg-navy grain relative isolate overflow-hidden rounded-[24px] px-5 py-5 text-white shadow-[var(--shadow-lift)] @3xl:px-7"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-24 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(255_179_71/0.28),transparent)]"
          />
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
            <div className="min-w-0">
              <h2 id="need-title" className="text-[14px] font-medium text-white/75">
                {t('market.needTitle')}
              </h2>
              <p className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <span className="headline text-[32px] leading-none font-[650] tabular-nums">
                  {formatInputNumber(needKwp, language, 1)}
                  <span className="ml-1.5 text-[17px] font-[560] text-white/70">kWp</span>
                </span>
                <span className="text-[15.5px] font-semibold tabular-nums">
                  {t('market.needPriceShort', {
                    min: eur(needKwp * corridor.min),
                    max: eur(needKwp * corridor.max),
                  })}
                </span>
              </p>
            </div>
            <button
              type="button"
              aria-expanded={needOpen}
              aria-controls="need-details"
              onClick={() => setNeedOpen((v) => !v)}
              className="press inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/12 px-4 text-[14.5px] font-semibold ring-1 ring-white/30"
            >
              {needOpen ? t('market.needLess') : t('market.needMore')}
              <ChevronRightIcon
                className={`ease-ios size-4 transition-transform duration-(--duration-base) ${needOpen ? '-rotate-90' : 'rotate-90'}`}
              />
            </button>
          </div>
          {!profileSet && (
            <p className="mt-3 text-[14.5px] text-white/85">
              {t('market.profileHint')}{' '}
              <a
                href={hrefFor('profile')}
                className="text-sun font-semibold underline-offset-4 hover:underline"
              >
                {t('offers.profileLink')}
              </a>
            </p>
          )}
          <AnimatePresence initial={false}>
            {needOpen && (
              <motion.div
                id="need-details"
                key="need-details"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.base, ease: EASE_IOS }}
              >
                <p className="mt-4 text-[15px] leading-relaxed text-white/85">
                  {t('market.needSizeFull', {
                    kwh: formatNumber(profile.annualConsumptionKwh, language),
                    kwp: formatInputNumber(needKwp, language, 1),
                  })}
                </p>
                <dl className="mt-4 grid gap-4 @md:grid-cols-2">
                  <div>
                    <dt className="text-[13.5px] text-white/70">{t('market.needPriceLabel')}</dt>
                    <dd className="mt-0.5 text-[17px] font-semibold tabular-nums">
                      {`${eur(needKwp * corridor.min)} – ${eur(needKwp * corridor.max)}`}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[13.5px] text-white/70">{t('market.needBatteryLabel')}</dt>
                    <dd className="mt-0.5 text-[17px] font-semibold tabular-nums">
                      {`+ ${eur(BATTERY_ADDON_PRICE_CORRIDOR_EUR.min)} – ${eur(BATTERY_ADDON_PRICE_CORRIDOR_EUR.max)}`}
                    </dd>
                  </div>
                </dl>
                <p className="mt-4 max-w-[60ch] text-[14.5px] leading-relaxed text-white/75">
                  {t('market.needHint', {
                    feedIn: formatCurrency(profile.feedInTariffEurPerKwh, language, 2),
                  })}
                </p>
                <PriceScale items={exact} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>

        <motion.section variants={staggerItem} aria-labelledby="priced-title">
          <h2 id="priced-title" className="headline mb-1 text-[24px] font-[650]">
            {t('market.pricedTitle')}
          </h2>
          <p className="text-ink-muted mb-4 text-[15px] leading-relaxed">
            {t('market.pricedText')}
          </p>
          <FilterBar
            filter={filter}
            onFilter={(f) => setFilter(f)}
            sort={sort}
            onSort={setSort}
            count={allPackages.length}
            showBattery={hasBatteryChoice}
          />
          {allPackages.length === 0 ? (
            <div className="bg-surface rounded-[22px] px-5 py-8 text-center shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]">
              <p className="text-[16px] font-semibold">{t('market.noMatch')}</p>
              <Button
                variant="tertiary"
                chevron={false}
                onClick={() => setFilter(NO_FILTER)}
                className="mt-1"
              >
                {t('market.resetFilter')}
              </Button>
            </div>
          ) : (
            <ul className={SURFACE}>
              {visible.map((e) => (
                <li key={e.pkg.id}>
                  <PackageRow
                    item={e}
                    best={e.pkg.id === bestId}
                    chosen={chosen.has(marketOfferId(e.pkg))}
                    ready={hydrated}
                    onToggle={toggleCompare}
                  />
                </li>
              ))}
              {hidden > 0 && (
                <li>
                  <button
                    type="button"
                    onClick={() => setShowAll(true)}
                    className="text-accent-strong hover:bg-surface-muted/50 flex min-h-14 w-full items-center justify-center gap-1.5 px-5 py-3 text-[15.5px] font-semibold"
                  >
                    {t('market.showAll', { count: allPackages.length })}
                    <ChevronRightIcon className="size-4 rotate-90" />
                  </button>
                </li>
              )}
            </ul>
          )}
          <SourceNotes />
        </motion.section>

        <motion.section variants={staggerItem} aria-labelledby="request-title">
          <h2 id="request-title" className="headline mb-1 text-[24px] font-[650]">
            {t('market.requestTitle')}
          </h2>
          <p className="text-ink-muted mb-4 text-[15px] leading-relaxed">
            {t('market.requestText')}{' '}
            <a
              href={hrefFor('knowledge', 'questions')}
              className="text-accent-strong font-semibold underline-offset-4 hover:underline"
            >
              {t('market.questionsLink')}
            </a>
          </p>
          <div className={SURFACE}>
            <Disclosure
              title={t('market.requestShow', { count: REQUEST_ONLY_PROVIDERS.length })}
              summary={REQUEST_ONLY_PROVIDERS.slice(0, 3)
                .map((p) => p.name)
                .join(', ')}
            >
              <ul className="divide-line divide-y">
                {REQUEST_ONLY_PROVIDERS.map((p) => (
                  <li key={p.id}>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group hover:bg-surface-muted/50 flex items-center gap-3 px-5 py-4"
                    >
                      <ProviderMark initials={providerInitials(p.name)} tone={3} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{p.name}</span>
                        <span className="text-ink-muted block text-[14px] leading-snug">
                          {p.kind === 'installer'
                            ? t('market.installerLocal', { area: p.area })
                            : t('market.simulator')}
                        </span>
                      </span>
                      <span className="text-accent-strong shrink-0 text-[14.5px] font-semibold">
                        {t('market.website')}
                      </span>
                      <ChevronRightIcon className="text-accent-strong ease-ios size-4 shrink-0 transition-transform duration-(--duration-base) group-hover:translate-x-0.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </Disclosure>
          </div>
        </motion.section>

        <motion.section
          variants={staggerItem}
          aria-labelledby="farm-title"
          className="bg-surface rounded-[22px] p-6 shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]"
        >
          <h2 id="farm-title" className="headline text-[22px] font-[650]">
            {t('market.farmTitle')}
          </h2>
          <p className="mt-2 text-[15.5px] leading-relaxed">{t('market.farmText')}</p>
          <Button variant="tertiary" href={hrefFor('knowledge', 'farming')} className="mt-2">
            {t('market.farmLink')}
          </Button>
        </motion.section>

        <motion.p variants={staggerItem} className="text-ink-muted text-[13.5px] leading-relaxed">
          {t('market.disclaimer', { date: formatDate(MARKET_DATA_AS_OF, language) })}{' '}
          <a
            href={hrefFor('legal', 'terms')}
            className="text-accent-strong font-semibold underline-offset-2 hover:underline"
          >
            {t('market.termsLink')}
          </a>
        </motion.p>
      </motion.div>
      <AnimatePresence>
        {chosen.size > 0 && (
          <motion.div
            key="compare-bar"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={SPRING_UI}
            className="tablet:bottom-[calc(env(safe-area-inset-bottom)+1.5rem)] sticky bottom-[calc(env(safe-area-inset-bottom)+6.25rem)] z-20 mt-8"
          >
            <div
              role="status"
              className="bg-navy flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[22px] py-3 pr-3 pl-5 text-white shadow-[var(--shadow-lift)] ring-1 ring-white/10"
            >
              <p className="min-w-0 text-[15px] leading-snug">
                <span className="font-semibold">
                  {t('market.compareBar', { count: comparedCount })}
                </span>
                {comparedCount < 2 && (
                  <span className="block text-[13.5px] text-white/70">
                    {t('market.compareBarHint')}
                  </span>
                )}
              </p>
              <div className="ml-auto flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => chosen.forEach((id) => deleteOffer(id))}
                  className="press min-h-11 rounded-full px-3 text-[14.5px] font-semibold whitespace-nowrap text-white/80 hover:text-white"
                >
                  {t('market.clearSelection')}
                </button>
                {comparedCount >= 2 && (
                  <Button href={hrefFor('compare')} chevron className="min-h-11 whitespace-nowrap">
                    {t('market.compareAction')}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Narrow>
  );
}

function PackageRow({
  item,
  best,
  chosen,
  ready,
  onToggle,
}: {
  item: Evaluated;
  best: boolean;
  chosen: boolean;
  /** Erst klickbar, wenn die gespeicherte Auswahl geladen ist. */
  ready: boolean;
  onToggle: (pkg: MarketPackage) => void;
}) {
  const { t } = useTranslation();
  const language = useLanguage();
  const [open, setOpen] = useState(false);
  const detailsId = `pkg-${item.pkg.id}`;
  const { pkg, kwp, perKwp, paybackYears } = item;
  const exact = isExactPackage(pkg);
  const eur = (n: number) => formatCurrency(n, language);

  // Kurz sichtbar: Größe bzw. Verbrauchsbereich. Alles andere in den Details.
  const size =
    kwp !== null
      ? `${formatInputNumber(kwp, language, 2)} kWp`
      : pkg.forConsumptionKwh
        ? t('market.forConsumption', {
            min: formatNumber(pkg.forConsumptionKwh.min, language),
            max: formatNumber(pkg.forConsumptionKwh.max, language),
          })
        : t('market.panelsRange', { min: pkg.panels.min, max: pkg.panels.max });

  const details: [string, string][] = [];
  details.push([
    t('market.detailModules'),
    kwp !== null && pkg.panelW !== null
      ? t('market.panels', { count: pkg.panels.min, watt: pkg.panelW })
      : t('market.panelsRange', { min: pkg.panels.min, max: pkg.panels.max }),
  ]);
  if (pkg.inverter?.topology === 'micro')
    details.push([t('market.detailInverter'), t('market.microInverters')]);
  else if (pkg.inverter?.brand) details.push([t('market.detailInverter'), pkg.inverter.brand]);
  if (pkg.warranties.inverterYears)
    details.push([
      t('market.detailInverterWarranty'),
      t('market.years', { count: pkg.warranties.inverterYears }),
    ]);
  if (perKwp !== null) details.push([t('metrics.pricePerKwp'), eur(perKwp)]);
  details.push([t('market.detailPriceBasis'), t(`market.basis.${pkg.basis}`)]);

  return (
    <article className="relative px-5 py-4">
      {best && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: [0, 1, 0.55], scale: [0.6, 1.1, 1] }}
          transition={{ duration: DURATION.slow * 3, ease: EASE_IOS, delay: 0.5 }}
          className="pointer-events-none absolute -top-16 -left-10 size-56 rounded-full bg-[radial-gradient(closest-side,rgb(255_179_71/0.25),transparent)]"
        />
      )}
      <div className="relative flex gap-3.5">
        <ProviderMark initials={providerInitials(pkg.provider)} tone={providerTone(pkg.provider)} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-[17px] leading-snug font-semibold">{pkg.provider}</h3>
              <p className="text-ink-muted text-[14.5px] leading-snug">
                <span>{pkg.name}</span>
                <span className="tabular-nums">{`, ${size}`}</span>
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="headline text-[22px] leading-tight font-[650] tabular-nums">
                {pkg.basis === 'from'
                  ? t('market.fromPrice', { price: eur(pkg.priceGrossEur) })
                  : eur(pkg.priceGrossEur)}
              </p>
              <p className="text-ink-muted text-[12.5px] leading-snug">
                {t(`market.basisShort.${pkg.basis}`)}
              </p>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {best && (
              <span className="bg-accent-soft text-accent-ink rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold">
                {t('market.bestBadge')}
              </span>
            )}
            {exact && (
              <span className="bg-surface-muted rounded-full px-2.5 py-0.5 text-[12.5px] font-medium tabular-nums">
                {paybackYears !== null
                  ? t('market.paybackChip', { years: formatInputNumber(paybackYears, language, 1) })
                  : t('market.paybackNeverChip')}
              </span>
            )}
            {pkg.vatIncluded === null && (
              <span className="text-coral-ink bg-coral/10 rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold">
                {t('market.vatUnknown')}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
            {exact && (
              <button
                type="button"
                aria-pressed={chosen}
                disabled={!ready}
                aria-label={t(chosen ? 'market.removeFromCompare' : 'market.addNamed', {
                  name: `${pkg.provider} ${pkg.name}`,
                })}
                onClick={() => onToggle(pkg)}
                className={`press inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold disabled:opacity-45 ${
                  chosen
                    ? 'bg-sun text-[#0b1b2f] shadow-[0_8px_20px_-10px_rgb(255_179_71/0.9)]'
                    : 'bg-surface-muted text-ink hover:bg-sun/25'
                }`}
              >
                {chosen ? (
                  <CheckIcon className="size-[18px]" strokeWidth={2.4} />
                ) : (
                  <PlusIcon className="size-[18px]" strokeWidth={2.2} />
                )}
                {chosen ? t('market.inCompare') : t('market.addToCompare')}
              </button>
            )}
            <button
              type="button"
              aria-expanded={open}
              aria-controls={detailsId}
              aria-label={t(open ? 'market.hideDetailsFor' : 'market.showDetailsFor', {
                name: `${pkg.provider} ${pkg.name}`,
              })}
              onClick={() => setOpen((v) => !v)}
              className="text-accent-strong hover:bg-surface-muted/60 inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-[15px] font-semibold"
            >
              {t('market.details')}
              <ChevronRightIcon
                className={`ease-ios size-4 transition-transform duration-(--duration-base) ${open ? '-rotate-90' : 'rotate-90'}`}
              />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={detailsId}
                key="details"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.base, ease: EASE_IOS }}
                className="bg-surface-muted/60 mt-2 rounded-[16px] px-4 py-3"
              >
                <dl className="divide-line divide-y text-[14.5px]">
                  {details.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4 py-2">
                      <dt className="text-ink-muted">{label}</dt>
                      <dd className="text-right font-medium whitespace-nowrap tabular-nums">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <Button
                  variant="tertiary"
                  href={pkg.requestUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1"
                >
                  {t('market.websiteOf', { provider: pkg.provider })}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
  );
}

/** Firmen-Filter, Schnellfilter und Sortierung über der Paketliste. */
function FilterBar({
  filter,
  onFilter,
  sort,
  onSort,
  count,
  showBattery,
}: {
  filter: MarketFilter;
  onFilter: (f: MarketFilter) => void;
  sort: MarketSort;
  onSort: (s: MarketSort) => void;
  count: number;
  showBattery: boolean;
}) {
  const { t } = useTranslation();
  const chip = (pressed: boolean) =>
    `press inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14.5px] font-semibold whitespace-nowrap transition-colors duration-(--duration-fast) ${
      pressed
        ? 'bg-sun text-[#0b1b2f]'
        : 'bg-surface text-ink shadow-[var(--shadow-card)] hover:bg-sun/20 dark:ring-1 dark:ring-white/[0.08]'
    }`;
  return (
    <div className="mb-4">
      <div
        role="group"
        aria-label={t('market.filterLabel')}
        className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [mask-image:linear-gradient(to_right,#000_calc(100%-28px),transparent)] [scrollbar-width:none] @3xl:mx-0 @3xl:flex-wrap @3xl:px-0 @3xl:[mask-image:none]"
      >
        <button
          type="button"
          aria-pressed={filter.provider === null}
          onClick={() => onFilter({ ...filter, provider: null })}
          className={chip(filter.provider === null)}
        >
          {t('market.filterAll')}
        </button>
        {MARKET_PROVIDERS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={filter.provider === name}
            onClick={() =>
              onFilter({ ...filter, provider: filter.provider === name ? null : name })
            }
            className={`${chip(filter.provider === name)} pl-1.5`}
          >
            <ProviderMark initials={providerInitials(name)} tone={providerTone(name)} size="sm" />
            {name}
          </button>
        ))}
        <span aria-hidden="true" className="bg-line mx-1 my-2 w-px shrink-0" />
        <button
          type="button"
          aria-pressed={filter.fitsHome}
          onClick={() => onFilter({ ...filter, fitsHome: !filter.fitsHome })}
          className={chip(filter.fitsHome)}
        >
          {t('market.filterFits')}
        </button>
        {showBattery && (
          <button
            type="button"
            aria-pressed={filter.withBattery}
            onClick={() => onFilter({ ...filter, withBattery: !filter.withBattery })}
            className={chip(filter.withBattery)}
          >
            {t('market.filterBattery')}
          </button>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-ink-muted text-[14px]" aria-live="polite">
          {t('market.resultCount', { count })}
        </p>
        <label className="text-ink-muted flex items-center gap-2 text-[14px]">
          {t('market.sortLabel')}
          <select
            value={sort}
            onChange={(e) => onSort(e.target.value as MarketSort)}
            className="bg-surface text-ink min-h-11 rounded-full px-4 text-[14.5px] font-semibold shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.08]"
          >
            <option value="profit">{t('market.sortProfit')}</option>
            <option value="price">{t('market.sortPrice')}</option>
            <option value="payback">{t('market.sortPayback')}</option>
          </select>
        </label>
      </div>
    </div>
  );
}

/** Hinweise und Quellen – einmal pro Anbieter statt in jeder Zeile. */
function SourceNotes() {
  const { t } = useTranslation();
  const language = useLanguage();
  const groups = new Map<string, MarketPackage['source'][]>();
  for (const p of MARKET_PACKAGES) {
    const sources = groups.get(p.provider) ?? [];
    if (!sources.some((s) => s.url === p.source.url)) sources.push(p.source);
    groups.set(p.provider, sources);
  }
  return (
    <div className={`${SURFACE} mt-5`}>
      <Disclosure title={t('market.notesTitle')} summary={[...groups.keys()].join(', ')}>
        <dl className="text-ink-muted flex flex-col gap-3 px-5 py-4 text-[13.5px] leading-relaxed">
          {[...groups.entries()].map(([provider, sources]) => (
            <div key={provider}>
              <dt className="text-ink font-semibold">{provider}</dt>
              <dd>
                {providerNote(provider, language)}{' '}
                {sources.map((s, i) => (
                  <span key={s.url}>
                    {i > 0 && ', '}
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2"
                    >
                      {s.label}
                    </a>
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Disclosure>
    </div>
  );
}

/** €/kWp-Skala: Marktkorridor als Band, jedes Paket als Punkt. */
function PriceScale({ items }: { items: Evaluated[] }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const points = items.filter((i) => i.perKwp !== null) as (Evaluated & { perKwp: number })[];
  if (points.length === 0) return null;
  const corridor = MARKET_PRICE_CORRIDOR_EUR_PER_KWP;
  const lo = Math.floor(Math.min(corridor.min, ...points.map((p) => p.perKwp)) / 100) * 100 - 100;
  const hi = Math.ceil(Math.max(corridor.max, ...points.map((p) => p.perKwp)) / 100) * 100 + 100;
  const pos = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const eur = (n: number) => formatCurrency(n, language);

  return (
    <figure className="mt-6">
      <figcaption className="mb-3 text-[13.5px] text-white/70">{t('market.scaleTitle')}</figcaption>
      <div className="relative h-10">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/20" />
        <div
          className="absolute top-1/2 h-3 -translate-y-1/2 rounded-full bg-white/14 ring-1 ring-white/20"
          style={{
            left: `${pos(corridor.min)}%`,
            width: `${pos(corridor.max) - pos(corridor.min)}%`,
          }}
          title={t('market.scaleCorridor')}
        />
        {points.map((p, i) => (
          <motion.span
            key={p.pkg.id}
            role="img"
            aria-label={`${p.pkg.provider} ${p.pkg.name}: ${eur(p.perKwp)} / kWp`}
            title={`${p.pkg.provider} – ${p.pkg.name}: ${eur(p.perKwp)} / kWp`}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25 + i * 0.04, duration: DURATION.slow, ease: EASE_IOS }}
            className={`absolute top-1/2 -mt-[7px] -ml-[7px] size-3.5 rounded-full ring-2 ring-[var(--sc-navy)] ${
              SCALE_DOT[providerTone(p.pkg.provider)]
            }`}
            style={{ left: `${pos(p.perKwp)}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[12.5px] text-white/60 tabular-nums">
        <span>{eur(lo)}</span>
        <span>{t('market.scaleCorridor')}</span>
        <span>{eur(hi)}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12.5px] text-white/75">
        {[...new Set(points.map((p) => p.pkg.provider))].map((name) => (
          <span key={name} className="inline-flex items-center gap-2">
            <span className={`size-2.5 rounded-full ${SCALE_DOT[providerTone(name)]}`} />
            {name}
          </span>
        ))}
      </div>
    </figure>
  );
}
