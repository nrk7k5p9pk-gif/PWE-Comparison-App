import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { hrefFor } from '../../app/routes';
import { useLanguage } from '../../app/usePreferences';
import { Button } from '../../components/Button';
import { BrandMark } from '../../components/Logo';
import { Narrow, PageHeader } from '../../components/Page';
import { SkeletonRows } from '../../components/Skeleton';
import { ChevronRightIcon, PlusIcon } from '../../components/icons';
import { offerGrossPrice, offerPricePerKwp, offerSizeKwp } from '../../data/analysis';
import type { Offer } from '../../data/types';
import { formatCurrency, formatInputNumber, formatPercent } from '../../lib/format';
import { staggerContainer, staggerItem } from '../../lib/motion';
import { evaluateOffer } from '../../data/evaluate';
import { useCalcSettings, useData } from '../../store/data';
import { useMemo } from 'react';
import { MarketTeaser } from './MarketTeaser';
import { OffersTabs } from './OffersTabs';

export function DemoBadge() {
  const { t } = useTranslation();
  return (
    <span className="bg-accent-soft text-accent-ink inline-flex items-center rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold">
      {t('common.example')}
    </span>
  );
}

/** Angebotsliste: eine Fläche mit Trennlinien (CLAUDE.md 5.4). */
export function OfferList() {
  const { t } = useTranslation();
  const offers = useData((s) => s.offers);
  const hydrated = useData((s) => s.hydrated);
  const loadDemoOffers = useData((s) => s.loadDemoOffers);
  const removeDemoOffers = useData((s) => s.removeDemoOffers);
  const profileSet = useData((s) => s.profile.updatedAt !== null);
  const hasDemos = offers.some((o) => o.isDemo);
  const onlyDemos = offers.length > 0 && offers.every((o) => o.isDemo);

  return (
    <Narrow>
      <PageHeader title={t('offers.title')} description={t('offers.description')} />
      <OffersTabs active="own" />

      {!hydrated ? (
        <SkeletonRows label={t('common.loading')} />
      ) : offers.length === 0 ? (
        <div className="flex flex-col gap-6">
          <MarketTeaser />
          <EmptyState onLoadDemos={loadDemoOffers} />
        </div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-6"
        >
          <motion.div variants={staggerItem} className="flex flex-wrap items-center gap-3">
            <Button href={hrefFor('offers', 'new')}>
              <PlusIcon className="size-[18px]" strokeWidth={2.2} />
              {t('offers.add')}
            </Button>
            {offers.length >= 2 && (
              <Button variant="secondary" href={hrefFor('compare')}>
                {t('offers.compare')}
              </Button>
            )}
          </motion.div>

          {onlyDemos && (
            <motion.div variants={staggerItem}>
              <MarketTeaser withDemos />
            </motion.div>
          )}

          {!profileSet && (
            <motion.p
              variants={staggerItem}
              className="text-ink-muted text-[14.5px] leading-relaxed"
            >
              {t('offers.profileHint')}{' '}
              <a
                href={hrefFor('profile')}
                className="text-accent-strong font-semibold underline-offset-4 hover:underline"
              >
                {t('offers.profileLink')}
              </a>
            </motion.p>
          )}

          <motion.ul
            aria-label={t('offers.title')}
            variants={staggerContainer}
            className="bg-surface divide-line divide-y overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]"
          >
            {offers.map((offer) => (
              <motion.li key={offer.id} variants={staggerItem}>
                <OfferRow offer={offer} />
              </motion.li>
            ))}
          </motion.ul>

          {hasDemos && (
            <motion.div variants={staggerItem} className="flex flex-wrap items-center gap-2">
              <p className="text-ink-muted text-[14px]">{t('offers.demoNote')}</p>
              <Button variant="tertiary" chevron={false} onClick={removeDemoOffers}>
                {t('offers.removeDemos')}
              </Button>
            </motion.div>
          )}
        </motion.div>
      )}
    </Narrow>
  );
}

function OfferRow({ offer }: { offer: Offer }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const profile = useData((s) => s.profile);
  const settings = useCalcSettings();
  const { score, flags } = useMemo(
    () => evaluateOffer(offer, profile, settings),
    [offer, profile, settings],
  );
  const gross = offerGrossPrice(offer);
  const kwp = offerSizeKwp(offer);
  const perKwp = offerPricePerKwp(offer);
  const battery = offer.battery.usableKwh;

  // Raster: Name | Preis mit IVA-Hinweis | Pfeil – darunter Kenndaten über die volle Breite
  return (
    <a
      href={hrefFor('offers', offer.id)}
      className="group hover:bg-surface-muted/50 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 px-5 py-4"
    >
      <div className="col-start-1 row-start-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <span className="truncate text-[17px] font-semibold">
          {offer.installer || t('offer.unnamed')}
        </span>
        {offer.isDemo && <DemoBadge />}
      </div>
      <div className="col-start-2 row-start-1 text-right">
        <p className="headline text-[24px] leading-tight font-[650] tabular-nums">
          {gross !== null ? formatCurrency(gross, language) : '–'}
        </p>
        <p className="text-ink-muted text-[13px]">
          {offer.vatMode === 'excluded' && offer.price !== null
            ? t('offers.grossFromNet', {
                net: formatCurrency(offer.price, language),
                rate: formatPercent(offer.vatRate, language),
              })
            : offer.vatMode === 'unknown'
              ? t('offers.vatUnclear')
              : t('offers.inclVat')}
        </p>
      </div>
      <ChevronRightIcon className="text-ink-muted ease-ios col-start-3 row-span-2 row-start-1 size-5 shrink-0 transition-transform duration-(--duration-base) group-hover:translate-x-0.5" />
      <dl className="text-ink-muted col-span-2 col-start-1 row-start-2 mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[14px]">
        <div>
          <dt className="sr-only">{t('offer.systemSize')}</dt>
          <dd className="tabular-nums">
            {kwp !== null ? `${formatInputNumber(kwp, language, 1)} kWp` : t('offer.sizeMissing')}
          </dd>
        </div>
        <div>
          <dt className="sr-only">{t('offer.battery')}</dt>
          <dd className="tabular-nums">
            {battery > 0
              ? t('offers.batteryKwh', { value: formatInputNumber(battery, language, 1) })
              : t('offer.noBattery')}
          </dd>
        </div>
        {score && (
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">{t('score.title')}</dt>
            <span
              aria-hidden="true"
              className={`size-2 rounded-full ${
                score.band === 'good' ? 'bg-good' : score.band === 'warn' ? 'bg-warn' : 'bg-bad'
              }`}
            />
            <dd className="tabular-nums">{t('score.short', { score: score.total })}</dd>
          </div>
        )}
        {flags.length > 0 && (
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">{t('flags.title')}</dt>
            <span aria-hidden="true" className="bg-coral size-2 rounded-full" />
            <dd>{t('flags.count', { count: flags.length })}</dd>
          </div>
        )}
        {perKwp !== null && (
          <div>
            <dt className="sr-only">{t('metrics.pricePerKwp')}</dt>
            <dd className="tabular-nums">{`${formatCurrency(perKwp, language)} / kWp`}</dd>
          </div>
        )}
      </dl>
    </a>
  );
}

/** Leerer Zustand: BrandMark + ein Satz + klarer Button (Muster aus ComingSoon). */
function EmptyState({ onLoadDemos }: { onLoadDemos: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="bg-surface relative flex flex-col items-center overflow-hidden rounded-[22px] px-6 pt-14 pb-12 text-center shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]">
      <div
        aria-hidden="true"
        className="absolute -top-28 left-1/2 size-80 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_179_71/0.22),transparent)]"
      />
      <BrandMark className="relative mb-6 size-24" />
      <h2 className="headline relative text-[26px] font-[650]">{t('offers.emptyTitle')}</h2>
      <p className="text-ink-muted relative mt-2 max-w-[44ch] leading-relaxed">
        {t('offers.emptyText')}
      </p>
      <div className="relative mt-7 flex flex-wrap justify-center gap-3">
        <Button href={hrefFor('offers', 'new')}>
          <PlusIcon className="size-[18px]" strokeWidth={2.2} />
          {t('offers.add')}
        </Button>
        <Button variant="secondary" onClick={onLoadDemos}>
          {t('offers.loadDemos')}
        </Button>
      </div>
    </div>
  );
}
