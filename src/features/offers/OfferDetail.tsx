import { motion } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { hrefFor, navigate } from '../../app/routes';
import { Button } from '../../components/Button';
import { FormSection } from '../../components/Form';
import { MetricRow, MetricTile } from '../../components/Metric';
import { Narrow, PageHeader } from '../../components/Page';
import { ChevronLeftIcon, PencilIcon, TrashIcon } from '../../components/icons';
import { analyzeStoredOffer } from '../../data/analysis';
import { deleteAttachment } from '../../data/attachments';
import type { Offer } from '../../data/types';
import {
  DEFAULT_ASSUMPTIONS,
  SPECIFIC_YIELD_CORRIDOR_KWH_PER_KWP,
  DEFAULT_SPECIFIC_YIELD_KWH_PER_KWP,
} from '../../engine';
import { formatDate } from '../../lib/format';
import { staggerContainer, staggerItem } from '../../lib/motion';
import { useFormatters } from '../../lib/useFormatters';
import { useData } from '../../store/data';
import { DemoBadge } from './OfferList';

/** Kennzahlen eines Angebots für den eigenen Haushalt (CLAUDE.md 4.3). */
export function OfferDetail({ offer }: { offer: Offer }) {
  const { t } = useTranslation();
  const f = useFormatters();
  const profile = useData((s) => s.profile);
  const offerCount = useData((s) => s.offers.length);
  const analysis = analyzeStoredOffer(offer, profile);
  const today = new Date().toISOString().slice(0, 10);
  const expired = offer.validUntil !== null && offer.validUntil < today;

  const dateLine = [
    offer.offerDate && t('offer.datedLine', { date: formatDate(offer.offerDate, f.language) }),
    offer.validUntil &&
      t(expired ? 'offer.expiredLine' : 'offer.validLine', {
        date: formatDate(offer.validUntil, f.language),
      }),
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Narrow>
      <Button variant="tertiary" chevron={false} href={hrefFor('offers')} className="-ml-1 mb-4">
        <ChevronLeftIcon className="size-4" />
        {t('offer.toList')}
      </Button>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {offer.isDemo && <DemoBadge />}
        {expired && (
          <span className="bg-coral/12 text-coral rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold">
            {t('offer.expired')}
          </span>
        )}
      </div>
      <PageHeader
        title={offer.installer || t('offer.unnamed')}
        description={dateLine || undefined}
      />

      {!analysis ? (
        <Incomplete offer={offer} />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-9"
        >
          <motion.section
            variants={staggerItem}
            aria-label={t('offerDetail.keyFigures')}
            className="bg-surface divide-line grid grid-cols-2 divide-y overflow-hidden rounded-[24px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06] [&>*:nth-child(odd)]:border-r [&>*:nth-child(odd)]:border-line [&>*:nth-child(2)]:!border-t-0"
          >
            <MetricTile
              label={t('metrics.grossPrice')}
              value={analysis.grossPriceEur}
              format={f.eur}
              info={t('metrics.grossPriceInfo')}
            />
            <MetricTile
              label={t('metrics.pricePerKwp')}
              value={analysis.pricePerKwpEur}
              format={f.eur}
              info={t('metrics.pricePerKwpInfo')}
            />
            <MetricTile
              label={t('metrics.payback')}
              value={analysis.economics.paybackYears}
              format={f.one}
              unit={t('units.years')}
              info={t('metrics.paybackInfo')}
              hint={
                analysis.economics.paybackYears === null ? t('metrics.paybackNever') : undefined
              }
            />
            <MetricTile
              label={t('metrics.profit25')}
              value={analysis.economics.profitAfter25YearsEur}
              format={f.eur}
              info={t('metrics.profitInfo')}
              tone={(analysis.economics.profitAfter25YearsEur ?? 0) < 0 ? 'warn' : 'default'}
            />
          </motion.section>

          <motion.div variants={staggerItem}>
            <FormSection
              title={t('offerDetail.energyTitle')}
              description={t('offerDetail.energyText')}
            >
              <MetricRow
                label={t('metrics.production')}
                value={analysis.expectedAnnualProductionKwh}
                format={f.kwh}
                unit={t('units.kwhPerYear')}
                info={t('metrics.productionInfo', {
                  kwp: f.two(analysis.sizeKwp),
                  yield: f.int(DEFAULT_SPECIFIC_YIELD_KWH_PER_KWP),
                })}
              />
              {analysis.claimedSpecificYieldKwhPerKwp !== null &&
                offer.claimedAnnualProductionKwh !== null && (
                  <MetricRow
                    label={t('metrics.claimedProduction')}
                    value={offer.claimedAnnualProductionKwh}
                    format={f.kwh}
                    unit={t('units.kwhPerYear')}
                    hint={t('metrics.claimedHint', {
                      value: f.int(analysis.claimedSpecificYieldKwhPerKwp),
                      min: f.int(SPECIFIC_YIELD_CORRIDOR_KWH_PER_KWP.min),
                      max: f.int(SPECIFIC_YIELD_CORRIDOR_KWH_PER_KWP.max),
                    })}
                  />
                )}
              <MetricRow
                label={t('metrics.directUse')}
                value={analysis.firstYearFlows.directSelfConsumptionKwh}
                format={f.kwh}
                unit="kWh"
                info={t('metrics.directUseInfo')}
              />
              {offer.battery.usableKwh > 0 && (
                <MetricRow
                  label={t('metrics.batteryUse')}
                  value={analysis.firstYearFlows.batterySelfConsumptionKwh}
                  format={f.kwh}
                  unit="kWh"
                  info={t('metrics.batteryUseInfo')}
                />
              )}
              <MetricRow
                label={t('metrics.feedIn')}
                value={analysis.firstYearFlows.feedInKwh}
                format={f.kwh}
                unit="kWh"
                info={t('metrics.feedInInfo')}
              />
              <MetricRow
                label={t('metrics.autarky')}
                value={analysis.firstYearFlows.autarkyRate}
                format={f.percent}
                info={t('metrics.autarkyInfo')}
              />
            </FormSection>
          </motion.div>

          <motion.div variants={staggerItem}>
            <FormSection
              title={t('offerDetail.moneyTitle')}
              description={t('offerDetail.moneyText')}
            >
              <MetricRow
                label={t('metrics.savings')}
                value={analysis.economics.firstYearSavingsEur}
                format={f.eur}
                info={t('metrics.savingsInfo')}
              />
              <MetricRow
                label={t('metrics.feedInRevenue')}
                value={analysis.economics.firstYearFeedInRevenueEur}
                format={f.eur}
                info={t('metrics.feedInRevenueInfo')}
              />
              <MetricRow
                label={t('metrics.profit20')}
                value={analysis.economics.profitAfter20YearsEur}
                format={f.eur}
                tone={(analysis.economics.profitAfter20YearsEur ?? 0) < 0 ? 'warn' : 'default'}
                info={t('metrics.profitInfo')}
              />
              <MetricRow
                label={t('metrics.lcoe')}
                value={analysis.economics.lcoeEurPerKwh}
                format={f.eurCents}
                unit={t('units.perKwh')}
                info={t('metrics.lcoeInfo', {
                  price: f.eurCents(profile.electricityPriceEurPerKwh),
                })}
              />
            </FormSection>
          </motion.div>

          <motion.div variants={staggerItem}>
            <FormSection title={t('offerDetail.priceTitle')}>
              <MetricRow
                label={t('metrics.pricePerKwpNoBattery')}
                value={analysis.pricePerKwpExcludingBatteryEur?.value ?? null}
                format={f.eur}
                info={t('metrics.pricePerKwpNoBatteryInfo')}
                hint={
                  analysis.pricePerKwpExcludingBatteryEur?.estimated
                    ? t('metrics.estimatedBattery')
                    : undefined
                }
              />
              {analysis.pricePerUsableBatteryKwhEur && (
                <MetricRow
                  label={t('metrics.pricePerBatteryKwh')}
                  value={analysis.pricePerUsableBatteryKwhEur.value}
                  format={f.eur}
                  info={t('metrics.pricePerBatteryKwhInfo')}
                  hint={
                    analysis.pricePerUsableBatteryKwhEur.estimated
                      ? t('metrics.estimatedBattery')
                      : undefined
                  }
                />
              )}
            </FormSection>
          </motion.div>

          <motion.p variants={staggerItem} className="text-ink-muted text-[14px] leading-relaxed">
            {profile.updatedAt === null
              ? t('offerDetail.defaultsNote')
              : t('offerDetail.profileNote')}{' '}
            {t('offerDetail.assumptionsNote', {
              increase: f.percent(DEFAULT_ASSUMPTIONS.electricityPriceIncreasePerYear),
              years: DEFAULT_ASSUMPTIONS.analysisYears,
            })}{' '}
            <a
              href={hrefFor('profile')}
              className="text-accent-strong font-semibold underline-offset-4 hover:underline"
            >
              {t('offerDetail.editProfile')}
            </a>
          </motion.p>
        </motion.div>
      )}

      <Actions offer={offer} canCompare={offerCount >= 2} />
    </Narrow>
  );
}

function Incomplete({ offer }: { offer: Offer }) {
  const { t } = useTranslation();
  return (
    <div className="bg-accent-soft text-accent-ink rounded-[22px] px-5 py-5 text-[15px] leading-relaxed">
      <p>{t('offerDetail.incomplete')}</p>
      <Button variant="secondary" href={hrefFor('offers', offer.id, 'edit')} className="mt-4">
        {t('offerDetail.complete')}
      </Button>
    </div>
  );
}

function Actions({ offer, canCompare }: { offer: Offer; canCompare: boolean }) {
  const { t } = useTranslation();
  const deleteOffer = useData((s) => s.deleteOffer);
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="mt-10 flex flex-wrap items-center gap-3">
      <Button variant="secondary" href={hrefFor('offers', offer.id, 'edit')}>
        <PencilIcon className="size-[18px]" />
        {t('offerDetail.edit')}
      </Button>
      {canCompare && (
        <Button variant="tertiary" href={hrefFor('compare')}>
          {t('offers.compare')}
        </Button>
      )}
      <span className="flex-1" />
      {confirming ? (
        <span
          className="flex items-center gap-2"
          role="group"
          aria-label={t('offerDetail.deleteConfirm')}
        >
          <span className="text-[14px] font-medium">{t('offerDetail.deleteConfirm')}</span>
          <Button variant="quiet" onClick={() => setConfirming(false)}>
            {t('common.cancel')}
          </Button>
          <button
            type="button"
            onClick={() => {
              for (const a of offer.attachments) void deleteAttachment(a.id);
              deleteOffer(offer.id);
              navigate('offers');
            }}
            className="press bg-coral inline-flex min-h-11 items-center rounded-full px-5 text-[15px] font-semibold text-white"
          >
            {t('offerDetail.delete')}
          </button>
        </span>
      ) : (
        <Button variant="quiet" onClick={() => setConfirming(true)}>
          <TrashIcon className="size-[18px]" />
          {t('offerDetail.delete')}
        </Button>
      )}
    </div>
  );
}
