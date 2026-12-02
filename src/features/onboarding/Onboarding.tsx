import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import type { ComponentType, SVGProps } from 'react';
import { useTranslation } from 'react-i18next';
import { navigate } from '../../app/routes';
import { Button } from '../../components/Button';
import {
  CheckIcon,
  CompareIcon,
  HouseholdIcon,
  OffersIcon,
  PlusIcon,
} from '../../components/icons';
import { DURATION, EASE_IOS, SPRING_UI } from '../../lib/motion';
import { BREAKPOINTS, useMediaQuery } from '../../lib/useMediaQuery';
import { useSettings } from '../../store/settings';
import { useIntroActive } from '../intro/intro';

interface Step {
  key: 'household' | 'choose' | 'result';
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const STEPS: readonly Step[] = [
  { key: 'household', Icon: HouseholdIcon },
  { key: 'choose', Icon: OffersIcon },
  { key: 'result', Icon: CompareIcon },
];

/**
 * Kurze Einführung beim ersten Start: drei Schritte, wie man vergleicht.
 * Erscheint nach dem Intro, nur einmal; über „Mehr → Kurze Einführung“ wieder aufrufbar.
 */
export function Onboarding() {
  const seen = useSettings((s) => s.onboardingSeen);
  const introActive = useIntroActive();
  return <AnimatePresence>{!seen && !introActive && <OnboardingDialog />}</AnimatePresence>;
}

function OnboardingDialog() {
  const { t } = useTranslation();
  const setSeen = useSettings((s) => s.setOnboardingSeen);
  const isTablet = useMediaQuery(`(min-width: ${BREAKPOINTS.tablet}px)`);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const step = STEPS[Math.min(index, STEPS.length - 1)] as Step;
  const last = index === STEPS.length - 1;

  const close = () => setSeen(true);
  const go = (next: number) => {
    setDirection(next > index ? 1 : -1);
    setIndex(next);
  };

  // Fokus in den Dialog, Escape schließt, Tab bleibt im Dialog
  useEffect(() => {
    panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab' || !panel.current) return;
      const focusable = panel.current.querySelectorAll<HTMLElement>('button, a[href]');
      const first = focusable[0];
      const lastEl = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        lastEl?.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center print:hidden tablet:items-center tablet:p-8">
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: DURATION.base, ease: EASE_IOS }}
        className="absolute inset-0 bg-[#06111d]/45 backdrop-blur-sm"
        onClick={close}
      />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={isTablet ? { opacity: 0, scale: 0.94 } : { opacity: 0, y: 60 }}
        animate={isTablet ? { opacity: 1, scale: 1 } : { opacity: 1, y: 0 }}
        exit={isTablet ? { opacity: 0, scale: 0.96 } : { opacity: 0, y: 60 }}
        transition={SPRING_UI}
        className="bg-surface relative w-full max-w-[460px] overflow-hidden rounded-t-[28px] px-6 pt-7 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] shadow-[var(--shadow-lift)] tablet:rounded-[28px] tablet:pb-7 dark:ring-1 dark:ring-white/[0.08]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 size-72 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_179_71/0.28),transparent)]"
        />
        <p className="text-ink-muted relative text-center text-[13.5px] font-medium">
          {t('onboarding.label', { current: index + 1, total: STEPS.length })}
        </p>

        <div className="relative mt-4 min-h-[15.5rem]">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={step.key}
              custom={direction}
              initial={{ opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -24 }}
              transition={{ duration: DURATION.base, ease: EASE_IOS }}
              className="flex flex-col items-center text-center"
            >
              <span className="bg-sun/25 text-accent-ink grid size-16 place-items-center rounded-[20px]">
                <step.Icon className="size-8" />
              </span>
              <h2 id={titleId} className="headline mt-5 text-[26px] leading-tight font-[680]">
                {t(`onboarding.${step.key}.title`)}
              </h2>
              <p className="text-ink-muted mt-2 max-w-[34ch] text-[16px] leading-relaxed">
                {t(`onboarding.${step.key}.text`)}
              </p>
              <StepHint step={step.key} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Fortschritt: der Sonnen-Punkt wandert mit */}
        <div className="relative mt-2 flex justify-center gap-2">
          {STEPS.map((s, i) => (
            <button
              key={s.key}
              type="button"
              aria-label={t('onboarding.goTo', { step: i + 1 })}
              aria-current={i === index ? 'step' : undefined}
              onClick={() => go(i)}
              className="grid size-6 place-items-center"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-(--duration-base) ${
                  i === index ? 'bg-sun w-6' : 'bg-line w-2'
                }`}
              />
            </button>
          ))}
        </div>

        <div className="relative mt-5 flex flex-col gap-2">
          <Button
            data-autofocus=""
            onClick={() => {
              if (!last) return go(index + 1);
              close();
              navigate('profile');
            }}
            className="w-full justify-center"
          >
            {last ? t('onboarding.start') : t('onboarding.next')}
          </Button>
          <Button variant="quiet" onClick={close} className="w-full justify-center">
            {last ? t('onboarding.later') : t('onboarding.skip')}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

/** Kleine Erinnerungshilfe: so sieht es später in der App aus. */
function StepHint({ step }: { step: Step['key'] }) {
  const { t } = useTranslation();
  if (step === 'choose')
    return (
      <span
        aria-hidden="true"
        className="bg-surface-muted mt-5 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold"
      >
        <PlusIcon className="size-[18px]" strokeWidth={2.2} />
        {t('market.addToCompare')}
      </span>
    );
  if (step === 'result')
    return (
      <span
        aria-hidden="true"
        className="bg-navy mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[14.5px] font-semibold text-white"
      >
        <CheckIcon className="text-sun size-4" strokeWidth={2.6} />
        {t('verdict.label')}
      </span>
    );
  return (
    <span
      aria-hidden="true"
      className="bg-surface-muted text-ink-muted mt-5 inline-flex items-center rounded-full px-4 py-2 text-[14.5px] font-medium tabular-nums"
    >
      {t('onboarding.household.hint')}
    </span>
  );
}
