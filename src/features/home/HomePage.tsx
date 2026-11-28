import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { hrefFor } from '../../app/routes';
import { useLanguage } from '../../app/usePreferences';
import { CheckIcon, ChevronRightIcon, LockIcon } from '../../components/icons';
import { DEFAULT_VAT_RATE, toGrossPrice } from '../../engine';
import { formatCurrency, formatPercent } from '../../lib/format';
import { DURATION, EASE_IOS, staggerContainer, staggerItem } from '../../lib/motion';
import { useData } from '../../store/data';
import { useIntroActive } from '../intro/intro';
import { SkyHero } from './SkyHero';

// Beispiel aus docs/fachwissen-algarve.md, Abschnitt 1
const VAT_EXAMPLE_NET = 14800;
const VAT_EXAMPLE_OTHER_GROSS = 17000;

export function HomePage() {
  const { t } = useTranslation();
  // Inhalte erscheinen gestaffelt – beim Kaltstart erst, wenn das Intro ausblendet.
  const introActive = useIntroActive();

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate={introActive ? 'hidden' : 'show'}
      className="tablet:gap-12 flex flex-col gap-9"
    >
      <motion.div variants={staggerItem}>
        <SkyHero>
          <h1
            id="hero-title"
            className="headline tablet:text-[clamp(2.6rem,5.2cqi,3.6rem)] max-w-[14ch] text-[2.35rem] leading-[1.02] font-[680] [text-shadow:0_2px_24px_rgb(4_12_24/0.35)]"
          >
            {t('home.heroTitle')}
          </h1>
          <p className="mt-4 max-w-[44ch] text-[17px] leading-relaxed text-white/85 [hyphens:manual]">
            {t('home.heroText')}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={hrefFor('profile')}
              className="press bg-sun inline-flex min-h-12 items-center rounded-full px-6 text-[15px] font-semibold text-[#0b1b2f] shadow-[0_10px_24px_-10px_rgb(255_179_71/0.9)] hover:brightness-105"
            >
              {t('home.ctaHousehold')}
            </a>
            <a
              href={hrefFor('offers', 'new')}
              className="press inline-flex min-h-12 items-center rounded-full bg-white/12 px-6 text-[15px] font-semibold text-white ring-1 ring-white/30 backdrop-blur-md hover:bg-white/18"
            >
              {t('home.ctaOffer')}
            </a>
          </div>
        </SkyHero>
      </motion.div>

      <motion.section variants={staggerItem} aria-labelledby="steps-title">
        <h2 id="steps-title" className="headline mb-4 text-[26px] font-[650]">
          {t('home.stepsTitle')}
        </h2>
        <Steps />
      </motion.section>

      <motion.section variants={staggerItem} aria-labelledby="vat-title">
        <VatExplainer />
      </motion.section>

      <motion.p
        variants={staggerItem}
        className="text-ink-muted tablet:hidden flex items-center gap-2 text-sm"
      >
        <LockIcon className="size-4 shrink-0" />
        {t('home.privacy')}
      </motion.p>
    </motion.div>
  );
}

function Steps() {
  const { t } = useTranslation();
  const profileDone = useData((s) => s.profile.updatedAt !== null);
  const offerCount = useData((s) => s.offers.filter((o) => !o.isDemo).length);
  const steps = [
    {
      key: 'profile',
      href: hrefFor('profile'),
      title: t('home.step1Title'),
      text: t('home.step1Text'),
      action: profileDone ? t('home.step1ActionDone') : t('home.step1Action'),
      done: profileDone,
    },
    {
      key: 'offers',
      href: offerCount > 0 ? hrefFor('offers') : hrefFor('offers', 'new'),
      title: t('home.step2Title'),
      text: t('home.step2Text'),
      action: offerCount > 0 ? t('home.step2ActionList') : t('home.step2Action'),
      done: offerCount > 0,
    },
    {
      key: 'compare',
      href: hrefFor('compare'),
      title: t('home.step3Title'),
      text: t('home.step3Text'),
      action: t('home.step3Action'),
      done: false,
    },
  ];

  return (
    <ol className="bg-surface divide-line grid overflow-hidden rounded-[24px] shadow-[var(--shadow-card)] divide-y @3xl:grid-cols-3 @3xl:divide-x @3xl:divide-y-0 dark:ring-1 dark:ring-white/[0.06]">
      {steps.map((step, index) => (
        <li key={step.key} className="min-w-0">
          <a
            href={step.href}
            className="group hover:bg-surface-muted/60 ease-ios flex h-full gap-4 p-6 transition-colors duration-(--duration-base) @3xl:flex-col @3xl:gap-5 @3xl:p-7"
          >
            {/* Echte Reihenfolge – deshalb Nummern */}
            <span
              aria-hidden="true"
              className="headline text-accent-strong w-8 shrink-0 text-[40px] leading-[0.9] font-[560] @3xl:text-[52px]"
            >
              {index + 1}
            </span>
            {step.done && <span className="sr-only">{t('home.stepDone')}</span>}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-2 text-[17px] font-semibold">
                {step.title}
                {step.done && (
                  <span
                    aria-hidden="true"
                    className="bg-sun grid size-5 shrink-0 place-items-center rounded-full text-[#0b1b2f]"
                    title={t('home.stepDone')}
                  >
                    <CheckIcon className="size-3.5" strokeWidth={2.6} />
                  </span>
                )}
              </span>
              <span className="text-ink-muted mt-1 text-[15px] leading-relaxed">{step.text}</span>
              <span className="text-accent-strong mt-4 inline-flex items-center gap-1 text-[15px] font-semibold @3xl:mt-auto @3xl:pt-5">
                {step.action}
                <ChevronRightIcon className="ease-ios size-4 transition-transform duration-(--duration-base) group-hover:translate-x-0.5" />
              </span>
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Zeigt am Beispiel aus dem Fachwissen, warum Nettopreise täuschen. */
function VatExplainer() {
  const { t } = useTranslation();
  const language = useLanguage();
  const gross = toGrossPrice(VAT_EXAMPLE_NET, 'excluded', DEFAULT_VAT_RATE);
  const vat = gross - VAT_EXAMPLE_NET;
  const max = Math.max(gross, VAT_EXAMPLE_OTHER_GROSS);
  const fmt = (n: number) => formatCurrency(n, language);
  const rate = formatPercent(DEFAULT_VAT_RATE, language);

  const rows = [
    {
      label: t('home.vatOfferA'),
      value: t('home.vatOfferAValue', { amount: fmt(VAT_EXAMPLE_OTHER_GROSS) }),
      segments: [{ value: VAT_EXAMPLE_OTHER_GROSS, kind: 'price' as const }],
      total: fmt(VAT_EXAMPLE_OTHER_GROSS),
    },
    {
      label: t('home.vatOfferB'),
      value: t('home.vatOfferBValue', { net: fmt(VAT_EXAMPLE_NET), rate }),
      segments: [
        { value: VAT_EXAMPLE_NET, kind: 'price' as const },
        { value: vat, kind: 'vat' as const },
      ],
      total: fmt(gross),
    },
  ];

  return (
    <div className="bg-surface grid gap-8 rounded-[24px] p-6 shadow-[var(--shadow-card)] @3xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] @3xl:gap-12 @3xl:p-9 dark:ring-1 dark:ring-white/[0.06]">
      <div>
        <h2 id="vat-title" className="headline text-[26px] leading-tight font-[650]">
          {t('home.vatTitle')}
        </h2>
        <p className="mt-3 text-[16px] leading-relaxed" data-testid="vat-example">
          {t('home.vatText', {
            net: fmt(VAT_EXAMPLE_NET),
            rate,
            gross: fmt(gross),
            other: fmt(VAT_EXAMPLE_OTHER_GROSS),
          })}
        </p>
        <p className="text-ink-muted mt-3 text-[15px]">{t('home.vatHint')}</p>
      </div>

      <figure className="flex flex-col justify-center gap-6">
        {rows.map((row, i) => (
          <div key={row.label}>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <span className="min-w-0">
                <span className="block font-semibold">{row.label}</span>
                <span className="text-ink-muted block text-[13.5px]">{row.value}</span>
              </span>
              <span className="headline text-[22px] font-[650] tabular-nums">{row.total}</span>
            </div>
            <div className="bg-surface-muted flex h-10 overflow-hidden rounded-[12px]">
              {row.segments.map((seg, j) => (
                <motion.div
                  key={j}
                  className={
                    seg.kind === 'price'
                      ? 'bg-navy dark:bg-sea h-full'
                      : 'h-full bg-[repeating-linear-gradient(135deg,var(--sc-sun)_0_6px,color-mix(in_oklab,var(--sc-sun)_70%,white)_6px_12px)]'
                  }
                  style={{ width: `${(seg.value / max) * 100}%`, originX: 0 }}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{
                    duration: DURATION.slow * 2,
                    ease: EASE_IOS,
                    delay: 0.1 + i * 0.12 + j * 0.35,
                  }}
                />
              ))}
            </div>
          </div>
        ))}
        <figcaption className="text-ink-muted flex flex-wrap gap-x-5 gap-y-1 text-[13px]">
          <span className="inline-flex items-center gap-2">
            <span className="bg-navy dark:bg-sea size-3 rounded-[4px]" />
            {t('home.vatLegendPrice')}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="bg-sun size-3 rounded-[4px]" />
            {t('home.vatLegendVat', { rate })}
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
