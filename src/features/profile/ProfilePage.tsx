import { motion } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { hrefFor } from '../../app/routes';
import { useLanguage } from '../../app/usePreferences';
import { Button } from '../../components/Button';
import { Disclosure, FormRow, FormSection, NumberField, RangeField } from '../../components/Form';
import { Narrow, PageHeader } from '../../components/Page';
import { SkeletonRows } from '../../components/Skeleton';
import { SegmentedControl } from '../../components/SegmentedControl';
import { Switch } from '../../components/Switch';
import { CheckIcon } from '../../components/icons';
import type { HouseholdPlans, HouseholdProfile, Tariff } from '../../data/types';
import type { RoofOrientation, Shading } from '../../engine';
import {
  DAYTIME_SHARE_PRESETS,
  DEFAULT_FEED_IN_TARIFF_EUR_PER_KWH,
  TYPICAL_CONSUMPTION_CORRIDOR_KWH,
  estimateAnnualConsumptionFromMonthlyBill,
} from '../../engine';
import { formatCurrency, formatNumber, formatPercent } from '../../lib/format';
import { staggerContainer, staggerItem } from '../../lib/motion';
import { useData } from '../../store/data';

type PresetKey = keyof typeof DAYTIME_SHARE_PRESETS;
const PRESET_KEYS = Object.keys(DAYTIME_SHARE_PRESETS) as PresetKey[];
const PLAN_KEYS = ['electricCar', 'heatPump', 'pool', 'airConditioning'] as const;
const TARIFF_LABEL: Record<Tariff, string> = {
  simple: 'profile.tariffSimple',
  biHourly: 'profile.tariffBi',
  triHourly: 'profile.tariffTri',
};
const SHADING_LABEL: Record<Shading, string> = {
  none: 'profile.shadingNoneSummary',
  light: 'profile.shadingLightSummary',
  heavy: 'profile.shadingHeavySummary',
};

/** Haushaltsprofil (CLAUDE.md 4.1): einmal ausfüllen, gilt für alle Angebote. Speichert sofort. */
export function ProfilePage() {
  const { t } = useTranslation();
  const language = useLanguage();
  const profile = useData((s) => s.profile);
  const update = useData((s) => s.updateProfile);
  const hydrated = useData((s) => s.hydrated);

  const kwh = (n: number) => `${formatNumber(n, language)} kWh`;

  // Erst die gespeicherten Werte laden – sonst blitzen nach dem Neuladen kurz die Standardwerte auf.
  if (!hydrated) {
    return (
      <Narrow>
        <PageHeader title={t('profile.title')} description={t('profile.description')} />
        <SkeletonRows label={t('common.loading')} rows={4} />
      </Narrow>
    );
  }

  return (
    <Narrow>
      <PageHeader title={t('profile.title')} description={t('profile.description')} />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-9"
      >
        <motion.div variants={staggerItem}>
          <SaveStatus profile={profile} />
        </motion.div>

        <motion.div variants={staggerItem}>
          <FormSection
            title={t('profile.essentialsTitle')}
            description={t('profile.essentialsHint')}
          >
            <FormRow
              label={t('profile.annualConsumption')}
              htmlFor="annual-consumption"
              hint={t('profile.annualConsumptionHint', {
                min: kwh(TYPICAL_CONSUMPTION_CORRIDOR_KWH.min),
                max: kwh(TYPICAL_CONSUMPTION_CORRIDOR_KWH.max),
              })}
              footer={
                <BillEstimate
                  price={profile.electricityPriceEurPerKwh}
                  onApply={(annualConsumptionKwh) => update({ annualConsumptionKwh })}
                />
              }
            >
              <NumberField
                id="annual-consumption"
                value={profile.annualConsumptionKwh}
                onChange={(v) => v !== null && update({ annualConsumptionKwh: v })}
                unit={t('units.kwhPerYear')}
                maxFractionDigits={0}
                min={0}
              />
            </FormRow>
            <DaytimeShareRow
              value={profile.daytimeShare}
              onChange={(daytimeShare) => update({ daytimeShare })}
            />
            <div className="px-5 py-4">
              <SegmentedControl<RoofOrientation>
                label={t('profile.orientation')}
                value={profile.roofOrientation}
                onChange={(roofOrientation) => update({ roofOrientation })}
                options={[
                  { value: 'south', label: t('profile.orientationSouth') },
                  { value: 'southeastSouthwest', label: t('profile.orientationSeSw') },
                  { value: 'eastWest', label: t('profile.orientationEw') },
                  { value: 'flat', label: t('profile.orientationFlat') },
                ]}
              />
            </div>
            <div className="px-5 py-4">
              <Switch
                label={t('profile.coast')}
                description={t('profile.coastHint')}
                checked={profile.nearCoast}
                onChange={(nearCoast) => update({ nearCoast })}
              />
            </div>
          </FormSection>
        </motion.div>

        <motion.div variants={staggerItem}>
          <FormSection title={t('profile.moreTitle')} description={t('profile.moreHint')}>
            <Disclosure
              title={t('profile.electricityTitle')}
              summary={t('profile.electricitySummary', {
                price: formatCurrency(profile.electricityPriceEurPerKwh, language, 2),
                tariff: t(TARIFF_LABEL[profile.tariff]),
              })}
            >
              <FormRow
                label={t('profile.price')}
                htmlFor="electricity-price"
                hint={t('profile.priceHint')}
              >
                <NumberField
                  id="electricity-price"
                  value={profile.electricityPriceEurPerKwh}
                  onChange={(v) => v !== null && update({ electricityPriceEurPerKwh: v })}
                  unit={t('units.eurPerKwh')}
                  maxFractionDigits={4}
                  min={0}
                />
              </FormRow>
              <div className="px-5 py-4">
                <SegmentedControl<Tariff>
                  label={t('profile.tariff')}
                  value={profile.tariff}
                  onChange={(tariff) => update({ tariff })}
                  hint={t('profile.tariffHint')}
                  options={[
                    { value: 'simple', label: t('profile.tariffSimple') },
                    { value: 'biHourly', label: t('profile.tariffBi') },
                    { value: 'triHourly', label: t('profile.tariffTri') },
                  ]}
                />
              </div>
              <FormRow
                label={t('profile.feedIn')}
                htmlFor="feed-in"
                hint={t('profile.feedInHint', {
                  value: formatCurrency(DEFAULT_FEED_IN_TARIFF_EUR_PER_KWH, language, 2),
                })}
                info={t('profile.feedInInfo')}
              >
                <NumberField
                  id="feed-in"
                  value={profile.feedInTariffEurPerKwh}
                  onChange={(v) => v !== null && update({ feedInTariffEurPerKwh: v })}
                  unit={t('units.eurPerKwh')}
                  maxFractionDigits={4}
                  min={0}
                />
              </FormRow>
            </Disclosure>
            <Disclosure
              title={t('profile.roofDetailsTitle')}
              summary={t(SHADING_LABEL[profile.shading])}
            >
              <div className="px-5 py-4">
                <SegmentedControl<Shading>
                  label={t('profile.shading')}
                  value={profile.shading}
                  onChange={(shading) => update({ shading })}
                  hint={t('profile.shadingHint')}
                  options={[
                    { value: 'none', label: t('profile.shadingNone') },
                    { value: 'light', label: t('profile.shadingLight') },
                    { value: 'heavy', label: t('profile.shadingHeavy') },
                  ]}
                />
              </div>
              <FormRow label={t('profile.tilt')} htmlFor="roof-tilt" hint={t('profile.tiltHint')}>
                <NumberField
                  id="roof-tilt"
                  value={profile.roofTiltDeg}
                  onChange={(roofTiltDeg) => update({ roofTiltDeg })}
                  unit="°"
                  maxFractionDigits={0}
                  min={0}
                  max={90}
                  placeholder={t('common.optional')}
                />
              </FormRow>
            </Disclosure>
            <Disclosure
              title={t('profile.plansTitle')}
              summary={
                PLAN_KEYS.filter((key) => profile.plans[key])
                  .map((key) => t(`profile.plan.${key}`))
                  .join(', ') || t('profile.plansNone')
              }
            >
              <p className="text-ink-muted px-5 py-3 text-[14.5px] leading-relaxed">
                {t('profile.plansHint')}
              </p>
              {PLAN_KEYS.map((key) => (
                <div key={key} className="px-5 py-3">
                  <Switch
                    label={t(`profile.plan.${key}`)}
                    checked={profile.plans[key]}
                    onChange={(on) => {
                      const plans: HouseholdPlans = { ...profile.plans, [key]: on };
                      update({ plans });
                    }}
                  />
                </div>
              ))}
            </Disclosure>
          </FormSection>
        </motion.div>

        <motion.div variants={staggerItem}>
          <Summary profile={profile} />
        </motion.div>

        <motion.div variants={staggerItem} className="flex flex-wrap items-center gap-3">
          <Button href={hrefFor('offers')}>{t('profile.toOffers')}</Button>
          <Button variant="tertiary" href={hrefFor('home')}>
            {t('common.backHome')}
          </Button>
        </motion.div>
      </motion.div>
    </Narrow>
  );
}

function SaveStatus({ profile }: { profile: HouseholdProfile }) {
  const { t } = useTranslation();
  const saved = profile.updatedAt !== null;
  return (
    <p className="text-ink-muted flex items-center gap-2 text-[14px]" role="status">
      {saved ? (
        <>
          <span className="bg-sun grid size-5 place-items-center rounded-full text-[#0b1b2f]">
            <CheckIcon className="size-3.5" strokeWidth={2.6} />
          </span>
          {t('profile.savedAutomatically')}
        </>
      ) : (
        t('profile.usingDefaults')
      )}
    </p>
  );
}

/** Alternative zur Jahresangabe: aus dem monatlichen Rechnungsbetrag schätzen. */
function BillEstimate({ price, onApply }: { price: number; onApply: (kwh: number) => void }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const [open, setOpen] = useState(false);
  const [bill, setBill] = useState<number | null>(null);
  const estimate = bill !== null ? estimateAnnualConsumptionFromMonthlyBill(bill, price) : null;

  if (!open) {
    return (
      <Button variant="tertiary" className="mt-1 -mb-2" onClick={() => setOpen(true)}>
        {t('profile.estimateFromBill')}
      </Button>
    );
  }
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-surface-muted/60 mt-3 rounded-[16px] p-4"
    >
      <label htmlFor="monthly-bill" className="text-[15px] font-semibold">
        {t('profile.monthlyBill')}
      </label>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <div className="min-w-[10rem] flex-1">
          <NumberField
            id="monthly-bill"
            value={bill}
            onChange={setBill}
            unit={t('units.eurPerMonth')}
            min={0}
            autoFocus
          />
        </div>
        <Button
          variant="secondary"
          disabled={estimate === null}
          onClick={() => {
            if (estimate !== null) {
              onApply(estimate);
              setOpen(false);
              setBill(null);
            }
          }}
        >
          {estimate !== null
            ? t('profile.applyEstimate', { value: `${formatNumber(estimate, language)} kWh` })
            : t('profile.applyEstimateEmpty')}
        </Button>
      </div>
      <p className="text-ink-muted mt-2 text-[13.5px] leading-snug">
        {t('profile.estimateHint', { price: formatCurrency(price, language, 2) })}
      </p>
    </motion.div>
  );
}

function DaytimeShareRow({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const percent = Math.round(value * 100);
  const preset = PRESET_KEYS.find((k) => Math.abs(DAYTIME_SHARE_PRESETS[k] - value) < 0.001);

  return (
    <FormRow
      label={t('profile.daytimeShare')}
      htmlFor="daytime-share"
      info={t('profile.daytimeShareInfo')}
      aside={
        <span className="headline text-[22px] font-[650] tabular-nums">
          {formatPercent(value, language)}
        </span>
      }
    >
      <SegmentedControl<PresetKey | 'custom'>
        label={t('profile.daytimePresets')}
        hideLabel
        value={preset ?? 'custom'}
        onChange={(key) => key !== 'custom' && onChange(DAYTIME_SHARE_PRESETS[key])}
        options={PRESET_KEYS.map((key) => ({ value: key, label: t(`profile.preset.${key}`) }))}
      />
      <div className="mt-3">
        <RangeField
          id="daytime-share"
          min={10}
          max={90}
          step={5}
          value={percent}
          onChange={(p) => onChange(p / 100)}
          valueText={formatPercent(value, language)}
        />
      </div>
      <div className="text-ink-muted flex justify-between text-[13px]">
        <span>{t('profile.mostlyNight')}</span>
        <span>{t('profile.mostlyDay')}</span>
      </div>
    </FormRow>
  );
}

/** Was die Angaben bedeuten – in einem Satz, ohne Fachbegriffe. */
function Summary({ profile }: { profile: HouseholdProfile }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const yearlyCost = profile.annualConsumptionKwh * profile.electricityPriceEurPerKwh;
  const day = profile.annualConsumptionKwh * profile.daytimeShare;
  const night = profile.annualConsumptionKwh - day;
  const kwh = (n: number) => `${formatNumber(Math.round(n / 10) * 10, language)} kWh`;
  return (
    <div className="bg-accent-soft text-accent-ink rounded-[22px] px-5 py-4 text-[15px] leading-relaxed">
      <p>
        {t('profile.summary', {
          cost: formatCurrency(Math.round(yearlyCost), language),
          day: kwh(day),
          night: kwh(night),
        })}
      </p>
    </div>
  );
}
