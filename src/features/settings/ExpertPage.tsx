import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { hrefFor } from '../../app/routes';
import { Button } from '../../components/Button';
import { FormSection, NumberField } from '../../components/Form';
import { Narrow, PageHeader } from '../../components/Page';
import { ChevronLeftIcon } from '../../components/icons';
import type { CalcOverrides, CalcSettings } from '../../data/evaluate';
import { DEFAULT_CALC_SETTINGS, countOverrides } from '../../data/evaluate';
import { SCORE_CATEGORIES } from '../../engine';
import { formatInputNumber } from '../../lib/format';
import { staggerContainer, staggerItem } from '../../lib/motion';
import { useFormatters } from '../../lib/useFormatters';
import { useCalcSettings, useData } from '../../store/data';

/** Ein editierbarer Wert im Experten-Modus. */
interface FieldDef {
  group: keyof CalcOverrides;
  key: string;
  labelKey: string;
  unit: string;
  /** Anzeige = Wert × scale (z. B. 100 für Prozent). */
  scale?: number;
  digits?: number;
  /** true = Annahme (nicht im Fachwissen belegt), false = Wert aus dem Fachwissen. */
  assumption: boolean;
  get: (s: CalcSettings) => number;
}

const A = (s: CalcSettings) => s.assumptions;
const T = (s: CalcSettings) => s.thresholds;

const SECTIONS: { titleKey: string; fields: FieldDef[] }[] = [
  {
    titleKey: 'expert.section.yield',
    fields: [
      {
        group: 'assumptions',
        key: 'specificYieldKwhPerKwp',
        labelKey: 'expert.field.specificYield',
        unit: 'kWh/kWp',
        digits: 0,
        assumption: false,
        get: (s) => A(s).specificYieldKwhPerKwp,
      },
      {
        group: 'orientationFactors',
        key: 'south',
        labelKey: 'expert.field.orientation.south',
        unit: '×',
        digits: 2,
        assumption: true,
        get: (s) => A(s).orientationFactors.south,
      },
      {
        group: 'orientationFactors',
        key: 'southeastSouthwest',
        labelKey: 'expert.field.orientation.southeastSouthwest',
        unit: '×',
        digits: 2,
        assumption: true,
        get: (s) => A(s).orientationFactors.southeastSouthwest,
      },
      {
        group: 'orientationFactors',
        key: 'eastWest',
        labelKey: 'expert.field.orientation.eastWest',
        unit: '×',
        digits: 2,
        assumption: true,
        get: (s) => A(s).orientationFactors.eastWest,
      },
      {
        group: 'orientationFactors',
        key: 'flat',
        labelKey: 'expert.field.orientation.flat',
        unit: '×',
        digits: 2,
        assumption: true,
        get: (s) => A(s).orientationFactors.flat,
      },
      {
        group: 'shadingFactors',
        key: 'light',
        labelKey: 'expert.field.shading.light',
        unit: '×',
        digits: 2,
        assumption: true,
        get: (s) => A(s).shadingFactors.light,
      },
      {
        group: 'shadingFactors',
        key: 'heavy',
        labelKey: 'expert.field.shading.heavy',
        unit: '×',
        digits: 2,
        assumption: true,
        get: (s) => A(s).shadingFactors.heavy,
      },
      {
        group: 'assumptions',
        key: 'moduleDegradationPerYear',
        labelKey: 'expert.field.degradation',
        unit: 'units.percentPerYear',
        scale: 100,
        digits: 2,
        assumption: true,
        get: (s) => A(s).moduleDegradationPerYear,
      },
    ],
  },
  {
    titleKey: 'expert.section.selfConsumption',
    fields: [
      {
        group: 'assumptions',
        key: 'simultaneityFactor',
        labelKey: 'expert.field.simultaneity',
        unit: '%',
        scale: 100,
        digits: 0,
        assumption: true,
        get: (s) => A(s).simultaneityFactor,
      },
      {
        group: 'assumptions',
        key: 'batteryEfficiency',
        labelKey: 'expert.field.batteryEfficiency',
        unit: '%',
        scale: 100,
        digits: 0,
        assumption: false,
        get: (s) => A(s).batteryEfficiency,
      },
      {
        group: 'assumptions',
        key: 'batteryFullCyclesPerYear',
        labelKey: 'expert.field.cycles',
        unit: 'units.perYear',
        digits: 0,
        assumption: true,
        get: (s) => A(s).batteryFullCyclesPerYear,
      },
    ],
  },
  {
    titleKey: 'expert.section.economics',
    fields: [
      {
        group: 'assumptions',
        key: 'electricityPriceIncreasePerYear',
        labelKey: 'expert.field.priceIncrease',
        unit: 'units.percentPerYear',
        scale: 100,
        digits: 1,
        assumption: true,
        get: (s) => A(s).electricityPriceIncreasePerYear,
      },
      {
        group: 'assumptions',
        key: 'maintenanceCostEurPerYear',
        labelKey: 'expert.field.maintenance',
        unit: 'units.eurPerYear',
        digits: 0,
        assumption: true,
        get: (s) => A(s).maintenanceCostEurPerYear,
      },
      {
        group: 'assumptions',
        key: 'inverterReplacementYear',
        labelKey: 'expert.field.inverterYear',
        unit: 'units.years',
        digits: 0,
        assumption: true,
        get: (s) => A(s).inverterReplacementYear,
      },
      {
        group: 'assumptions',
        key: 'inverterReplacementCostEur',
        labelKey: 'expert.field.inverterCost',
        unit: '€',
        digits: 0,
        assumption: true,
        get: (s) => A(s).inverterReplacementCostEur,
      },
      {
        group: 'assumptions',
        key: 'discountRate',
        labelKey: 'expert.field.discountRate',
        unit: '%',
        scale: 100,
        digits: 1,
        assumption: true,
        get: (s) => A(s).discountRate,
      },
      {
        group: 'assumptions',
        key: 'analysisYears',
        labelKey: 'expert.field.years',
        unit: 'units.years',
        digits: 0,
        assumption: false,
        get: (s) => A(s).analysisYears,
      },
    ],
  },
  {
    titleKey: 'expert.section.flags',
    fields: [
      {
        group: 'thresholds',
        key: 'marketPriceMinEurPerKwp',
        labelKey: 'expert.field.marketMin',
        unit: '€/kWp',
        digits: 0,
        assumption: false,
        get: (s) => T(s).marketPriceMinEurPerKwp,
      },
      {
        group: 'thresholds',
        key: 'marketPriceMaxEurPerKwp',
        labelKey: 'expert.field.marketMax',
        unit: '€/kWp',
        digits: 0,
        assumption: false,
        get: (s) => T(s).marketPriceMaxEurPerKwp,
      },
      {
        group: 'thresholds',
        key: 'claimedYieldMaxKwhPerKwp',
        labelKey: 'expert.field.yieldMax',
        unit: 'kWh/kWp',
        digits: 0,
        assumption: true,
        get: (s) => T(s).claimedYieldMaxKwhPerKwp,
      },
      {
        group: 'thresholds',
        key: 'downPaymentMaxShare',
        labelKey: 'expert.field.downPaymentMax',
        unit: '%',
        scale: 100,
        digits: 0,
        assumption: true,
        get: (s) => T(s).downPaymentMaxShare,
      },
      {
        group: 'thresholds',
        key: 'installerWarrantyMinYears',
        labelKey: 'expert.field.installerMin',
        unit: 'units.years',
        digits: 0,
        assumption: true,
        get: (s) => T(s).installerWarrantyMinYears,
      },
      {
        group: 'thresholds',
        key: 'inverterWarrantyMinYears',
        labelKey: 'expert.field.inverterMin',
        unit: 'units.years',
        digits: 0,
        assumption: true,
        get: (s) => T(s).inverterWarrantyMinYears,
      },
      {
        group: 'thresholds',
        key: 'telecontagemFromKw',
        labelKey: 'expert.field.telecontagem',
        unit: 'kW',
        digits: 1,
        assumption: false,
        get: (s) => T(s).telecontagemFromKw,
      },
      {
        group: 'thresholds',
        key: 'batteryOversizeTolerance',
        labelKey: 'expert.field.batteryTolerance',
        unit: '%',
        scale: 100,
        digits: 0,
        assumption: true,
        get: (s) => T(s).batteryOversizeTolerance,
      },
    ],
  },
];

const FORMULAS = [
  'production',
  'direct',
  'battery',
  'feedIn',
  'savings',
  'payback',
  'lcoe',
  'batterySize',
  'score',
] as const;

/** Experten-Modus: alle Annahmen und Formeln sichtbar und editierbar (CLAUDE.md 4.3/4.4). */
export function ExpertPage() {
  const { t } = useTranslation();
  const calc = useData((s) => s.calc);
  const resetCalc = useData((s) => s.resetCalc);
  const own = countOverrides(calc);

  return (
    <Narrow>
      <Button variant="tertiary" chevron={false} href={hrefFor('settings')} className="-ml-1 mb-4">
        <ChevronLeftIcon className="size-4" />
        {t('settings.title')}
      </Button>
      <PageHeader title={t('expert.title')} description={t('expert.description')} />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-9"
      >
        <motion.div variants={staggerItem} className="flex flex-wrap items-center gap-3">
          <p className="text-ink-muted text-[14.5px]">
            {own > 0 ? t('expert.ownValues', { count: own }) : t('expert.allDefault')}
          </p>
          {own > 0 && (
            <Button variant="tertiary" chevron={false} onClick={resetCalc}>
              {t('expert.resetAll')}
            </Button>
          )}
        </motion.div>

        {SECTIONS.map((section) => (
          <motion.div key={section.titleKey} variants={staggerItem}>
            <FormSection title={t(section.titleKey)}>
              {section.fields.map((field) => (
                <ExpertField key={`${field.group}.${field.key}`} field={field} />
              ))}
            </FormSection>
          </motion.div>
        ))}

        <motion.div variants={staggerItem}>
          <WeightsSection />
        </motion.div>

        <motion.section variants={staggerItem} aria-labelledby="formulas-title">
          <h2 id="formulas-title" className="headline mb-1 px-1 text-[22px] font-[650]">
            {t('expert.formulasTitle')}
          </h2>
          <p className="text-ink-muted mb-3 px-1 text-[15px] leading-relaxed">
            {t('expert.formulasText')}
          </p>
          <dl className="bg-surface divide-line divide-y overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]">
            {FORMULAS.map((id) => (
              <div key={id} className="px-5 py-4">
                <dt className="text-[15px] font-semibold">{t(`expert.formula.${id}.title`)}</dt>
                <dd>
                  <code className="bg-surface-muted mt-2 block rounded-[12px] px-3.5 py-2.5 font-mono text-[13.5px] leading-relaxed break-words whitespace-pre-wrap [hyphens:manual]">
                    {t(`expert.formula.${id}.formula`)}
                  </code>
                  <p className="text-ink-muted mt-2 text-[14px] leading-relaxed">
                    {t(`expert.formula.${id}.text`)}
                  </p>
                </dd>
              </div>
            ))}
          </dl>
        </motion.section>
      </motion.div>
    </Narrow>
  );
}

function ExpertField({ field }: { field: FieldDef }) {
  const { t } = useTranslation();
  const f = useFormatters();
  const settings = useCalcSettings();
  const calc = useData((s) => s.calc);
  const setCalc = useData((s) => s.setCalc);
  const scale = field.scale ?? 1;
  const value = field.get(settings);
  const fallback = field.get(DEFAULT_CALC_SETTINGS);
  const overridden =
    (calc[field.group] as Record<string, number | undefined>)[field.key] !== undefined;
  const id = `expert-${field.group}-${field.key}`;
  const shown = (n: number) =>
    Math.round(n * scale * 10 ** (field.digits ?? 2)) / 10 ** (field.digits ?? 2);
  const set = (v: number | undefined) => setCalc(field.group, field.key as never, v);
  const unit = field.unit.startsWith('units.') ? t(field.unit) : field.unit;

  return (
    <div className="px-5 py-4">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <label htmlFor={id} className="text-[15px] font-semibold">
          {t(field.labelKey)}
        </label>
        <span
          className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${
            field.assumption ? 'bg-accent-soft text-accent-ink' : 'bg-surface-muted text-ink-muted'
          }`}
        >
          {field.assumption ? t('expert.assumption') : t('expert.fromKnowledge')}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <NumberField
            id={id}
            value={shown(value)}
            onChange={(v) => {
              if (v === null) return set(undefined);
              const raw = v / scale;
              set(Math.abs(raw - fallback) < 1e-9 ? undefined : raw);
            }}
            unit={unit}
            maxFractionDigits={field.digits ?? 2}
            min={0}
          />
        </div>
      </div>
      <p className="text-ink-muted mt-2 flex flex-wrap items-center gap-x-3 text-[13.5px]">
        <span>
          {t('expert.default', {
            value: `${formatInputNumber(shown(fallback), f.language, field.digits ?? 2)} ${unit}`,
          })}
        </span>
        {overridden && (
          <button
            type="button"
            onClick={() => set(undefined)}
            className="text-accent-strong min-h-11 font-semibold hover:underline"
          >
            {t('expert.reset')}
          </button>
        )}
      </p>
    </div>
  );
}

function WeightsSection() {
  const { t } = useTranslation();
  const f = useFormatters();
  const settings = useCalcSettings();
  const setCalc = useData((s) => s.setCalc);
  const sum = SCORE_CATEGORIES.reduce((n, c) => n + Math.max(0, settings.weights[c]), 0);

  return (
    <FormSection title={t('expert.section.weights')} description={t('expert.weightsText')}>
      {SCORE_CATEGORIES.map((c) => {
        const w = settings.weights[c];
        const id = `weight-${c}`;
        return (
          <div key={c} className="flex items-center gap-4 px-5 py-3">
            <label htmlFor={id} className="min-w-0 flex-1 text-[15px] font-semibold">
              {t(`score.category.${c}`)}
              <span className="text-ink-muted block text-[13px] font-normal">
                {t('expert.weightShare', { share: f.percent(sum > 0 ? Math.max(0, w) / sum : 0) })}
              </span>
            </label>
            <div className="w-32 shrink-0">
              <NumberField
                id={id}
                value={w}
                onChange={(v) =>
                  setCalc(
                    'weights',
                    c,
                    v === null || v === DEFAULT_CALC_SETTINGS.weights[c] ? undefined : v,
                  )
                }
                maxFractionDigits={0}
                min={0}
                max={100}
              />
            </div>
          </div>
        );
      })}
    </FormSection>
  );
}
