import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { hrefFor, navigate } from '../../app/routes';
import { useLanguage } from '../../app/usePreferences';
import { Button } from '../../components/Button';
import { FormSection } from '../../components/Form';
import { Narrow } from '../../components/Page';
import { SunProgress } from '../../components/SunProgress';
import { ChevronLeftIcon } from '../../components/icons';
import { offerGrossPrice, offerPricePerKwp, offerSizeKwp } from '../../data/analysis';
import type { Offer } from '../../data/types';
import { formatCurrency, formatInputNumber, formatNumber } from '../../lib/format';
import { stepVariants } from '../../lib/motion';
import { useData } from '../../store/data';
import { DraftNotice } from './DraftNotice';
import type { OfferDraft } from './draft';
import { clearDraft, useDraftAutosave } from './draft';
import type { UpdateOffer } from './OfferFields';
import { BatteryFields, InstallerFields, PriceFields, SystemFields } from './OfferFields';
import type { QuickErrors, QuickField } from './validation';
import { validateQuick } from './validation';

const STEPS = ['installer', 'price', 'system', 'battery', 'review'] as const;
type Step = (typeof STEPS)[number];

/** Welche Pflichtfelder gehören zu welchem Schritt. */
const STEP_FIELDS: Record<Step, QuickField[]> = {
  installer: ['installer'],
  price: ['price'],
  system: ['modulePower', 'moduleCount'],
  battery: ['battery'],
  review: [],
};

/**
 * Assistent für das erste Angebot (CLAUDE.md 4.2/5.4): ein Thema pro Schritt, Sonnen-Punkt-
 * Fortschritt, Schritte gleiten seitlich, „Weiter“ primär, „Zurück“ tertiär.
 */
export function OfferWizard({ initial, draft }: { initial: Offer; draft?: OfferDraft | null }) {
  const { t } = useTranslation();
  const saveOffer = useData((s) => s.saveOffer);
  const [offer, setOffer] = useState(draft?.offer ?? initial);
  const [index, setIndex] = useState(() =>
    Math.min(STEPS.length - 1, Math.max(0, draft?.step ?? 0)),
  );
  const [restored, setRestored] = useState(Boolean(draft));
  useDraftAutosave('new', initial, offer, index, null);
  const [direction, setDirection] = useState(1);
  const [attempted, setAttempted] = useState<Partial<Record<Step, true>>>({});
  const step = STEPS[index] ?? 'installer';
  const update: UpdateOffer = (fn) => setOffer((o) => fn(o));

  const all = validateQuick(offer);
  const stepErrors = (s: Step): QuickErrors =>
    Object.fromEntries(STEP_FIELDS[s].filter((f) => all[f]).map((f) => [f, true]));
  const errors = attempted[step] ? stepErrors(step) : {};

  const go = (delta: number) => {
    setDirection(delta);
    setIndex((i) => Math.min(STEPS.length - 1, Math.max(0, i + delta)));
  };

  const next = () => {
    if (Object.keys(stepErrors(step)).length > 0) {
      setAttempted((a) => ({ ...a, [step]: true }));
      return;
    }
    if (step === 'review') {
      clearDraft('new');
      saveOffer({ ...offer, installer: offer.installer.trim() });
      navigate('offers', offer.id);
      return;
    }
    go(1);
  };

  const stepLabel = t('wizard.stepOf', { step: index + 1, total: STEPS.length });

  return (
    <Narrow>
      <div className="mx-auto max-w-[620px]">
        <div className="mb-8 flex items-center justify-between gap-4">
          <p className="text-ink-muted text-[14px] font-medium">{stepLabel}</p>
          <Button
            variant="quiet"
            href={hrefFor('offers', 'mine')}
            onClick={() => clearDraft('new')}
          >
            {t('common.cancel')}
          </Button>
        </div>
        {restored && (
          <DraftNotice
            onDiscard={() => {
              setOffer(initial);
              setDirection(-1);
              setIndex(0);
              setAttempted({});
              setRestored(false);
              clearDraft('new');
            }}
          />
        )}
        <SunProgress
          step={index}
          total={STEPS.length}
          label={stepLabel}
          name={t('wizard.progress')}
        />

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
          className="mt-10"
        >
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <h1 className="headline tablet:text-[40px] text-[32px] leading-[1.08] font-[680]">
                {t(`wizard.${step}Title`)}
              </h1>
              <p className="text-ink-muted mt-3 mb-8 text-[17px] leading-relaxed">
                {t(`wizard.${step}Text`)}
              </p>
              {step === 'review' ? (
                <Review offer={offer} />
              ) : (
                <FormSection>
                  {step === 'installer' && (
                    <InstallerFields offer={offer} update={update} errors={errors} autoFocus />
                  )}
                  {step === 'price' && (
                    <PriceFields offer={offer} update={update} errors={errors} autoFocus />
                  )}
                  {step === 'system' && (
                    <SystemFields offer={offer} update={update} errors={errors} autoFocus />
                  )}
                  {step === 'battery' && (
                    <BatteryFields offer={offer} update={update} errors={errors} />
                  )}
                </FormSection>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            {index > 0 ? (
              <Button variant="tertiary" chevron={false} onClick={() => go(-1)}>
                <ChevronLeftIcon className="size-4" />
                {t('common.back')}
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit">{step === 'review' ? t('offer.save') : t('common.next')}</Button>
          </div>
        </form>
      </div>
    </Narrow>
  );
}

function Review({ offer }: { offer: Offer }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const gross = offerGrossPrice(offer);
  const kwp = offerSizeKwp(offer);
  const perKwp = offerPricePerKwp(offer);
  const rows = [
    { label: t('offer.installer'), value: offer.installer.trim() },
    {
      label: t('offer.systemSize'),
      value: kwp !== null ? `${formatNumber(kwp, language, 2)} kWp` : '–',
    },
    {
      label: t('offer.battery'),
      value:
        offer.battery.usableKwh > 0
          ? `${formatInputNumber(offer.battery.usableKwh, language, 1)} kWh`
          : t('offer.noBattery'),
    },
    {
      label: t('metrics.pricePerKwp'),
      value: perKwp !== null ? formatCurrency(perKwp, language) : '–',
    },
  ];
  return (
    <div className="bg-surface overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]">
      <div className="bg-accent-soft px-5 py-6">
        <p className="text-accent-ink text-[14px] font-medium">{t('offer.grossPrice')}</p>
        <p className="headline text-accent-ink mt-1 text-[40px] leading-none font-[650] tabular-nums">
          {gross !== null ? formatCurrency(gross, language) : '–'}
        </p>
      </div>
      <dl className="divide-line divide-y">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-4 px-5 py-4">
            <dt className="text-ink-muted text-[15px]">{r.label}</dt>
            <dd className="text-right text-[17px] font-semibold tabular-nums">{r.value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-ink-muted border-line border-t px-5 py-4 text-[14px] leading-snug">
        {t('wizard.reviewHint')}
      </p>
    </div>
  );
}
