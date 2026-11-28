import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { hrefFor } from '../../app/routes';
import { useLanguage } from '../../app/usePreferences';
import { Card, PageHeader } from '../../components/Page';
import {
  ChevronRightIcon,
  CompareIcon,
  HouseholdIcon,
  LockIcon,
  OffersIcon,
  SunIcon,
} from '../../components/icons';
import { DEFAULT_VAT_RATE, toGrossPrice } from '../../engine';
import { formatCurrency, formatPercent } from '../../lib/format';
import { staggerContainer, staggerItem } from '../../lib/motion';
import { useIntroActive } from '../intro/intro';

// Beispiel aus docs/fachwissen-algarve.md, Abschnitt 1
const VAT_EXAMPLE_NET = 14800;
const VAT_EXAMPLE_OTHER_GROSS = 17000;

export function HomePage() {
  const { t } = useTranslation();
  const language = useLanguage();
  const gross = toGrossPrice(VAT_EXAMPLE_NET, 'excluded', DEFAULT_VAT_RATE);
  // Karten erscheinen gestaffelt – beim Kaltstart erst, wenn das Intro ausblendet.
  const introActive = useIntroActive();

  const steps = [
    {
      route: 'profile',
      title: t('home.step1Title'),
      text: t('home.step1Text'),
      Icon: HouseholdIcon,
    },
    { route: 'offers', title: t('home.step2Title'), text: t('home.step2Text'), Icon: OffersIcon },
    { route: 'compare', title: t('home.step3Title'), text: t('home.step3Text'), Icon: CompareIcon },
  ] as const;

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate={introActive ? 'hidden' : 'show'}
    >
      <motion.span
        variants={staggerItem}
        className="bg-accent-soft text-accent-ink mb-4 inline-block rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase"
      >
        {t('app.preview')}
      </motion.span>
      <motion.div variants={staggerItem}>
        <PageHeader title={t('home.title')} description={t('home.intro')} />
      </motion.div>

      <motion.h2 variants={staggerItem} className="mb-3 text-xl font-semibold">
        {t('home.stepsTitle')}
      </motion.h2>
      <motion.ol variants={staggerContainer} className="mb-8 grid gap-3 @2xl:grid-cols-3">
        {steps.map((step, index) => (
          <motion.li key={step.route} variants={staggerItem}>
            <a
              href={hrefFor(step.route)}
              className="bg-surface border-line/60 hover:border-accent group press flex h-full min-h-11 items-start gap-3 rounded-2xl border p-4"
            >
              <span className="bg-accent-soft text-accent-strong grid size-10 shrink-0 place-items-center rounded-xl">
                <step.Icon />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">
                  {index + 1}. {step.title}
                </span>
                <span className="text-ink-muted mt-0.5 block text-sm">{step.text}</span>
              </span>
              <ChevronRightIcon className="text-ink-muted ease-ios mt-2 size-5 shrink-0 transition-transform duration-(--duration-base) group-hover:translate-x-0.5" />
            </a>
          </motion.li>
        ))}
      </motion.ol>

      <motion.div variants={staggerItem}>
        <Card className="mb-4">
          <div className="flex items-start gap-3">
            <SunIcon className="text-accent-strong mt-0.5 shrink-0" />
            <div>
              <h2 className="font-semibold">{t('home.vatTitle')}</h2>
              <p className="mt-1 leading-relaxed" data-testid="vat-example">
                {t('home.vatText', {
                  net: formatCurrency(VAT_EXAMPLE_NET, language),
                  rate: formatPercent(DEFAULT_VAT_RATE, language),
                  gross: formatCurrency(gross, language),
                  other: formatCurrency(VAT_EXAMPLE_OTHER_GROSS, language),
                })}
              </p>
              <p className="text-ink-muted mt-2 text-sm">{t('home.vatHint')}</p>
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.p variants={staggerItem} className="text-ink-muted flex items-center gap-2 text-sm">
        <LockIcon className="size-4 shrink-0" />
        {t('home.privacy')}
      </motion.p>
    </motion.div>
  );
}
