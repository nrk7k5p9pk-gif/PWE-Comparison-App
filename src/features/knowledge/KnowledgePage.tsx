import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { PageProps } from '../../App';
import { hrefFor } from '../../app/routes';
import { Button } from '../../components/Button';
import { BackLink as SharedBackLink } from '../../components/LinkList';
import { Narrow, PageHeader } from '../../components/Page';
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from '../../components/icons';
import { ALGARVE_INSTALLERS, BROKER_PLATFORMS, NATIONAL_PROVIDERS } from '../../data/installers';
import type { Source, Topic } from '../../data/knowledge';
import { INSTALLER_SOURCES, KNOWLEDGE_DATE, TOPICS } from '../../data/knowledge';
import { LOCALES } from '../../i18n/languages';
import { formatDate } from '../../lib/format';
import { staggerContainer, staggerItem } from '../../lib/motion';
import { printPage } from '../../lib/native';
import { useFormatters } from '../../lib/useFormatters';

interface Section {
  title: string;
  text: string[];
  points?: string[];
}

/**
 * Wissen & Hilfe (CLAUDE.md 4.6):
 * #/knowledge             Übersicht
 * #/knowledge/<thema>     Artikel
 * #/knowledge/questions   Fragenliste für Anbieter
 * #/knowledge/installers  Anbieter in der Algarve
 */
export function KnowledgePage({ params }: PageProps) {
  const [id] = params;
  if (id === 'questions') return <Questions />;
  if (id === 'installers') return <Installers />;
  const topic = TOPICS.find((t) => t.id === id);
  return topic ? <Article topic={topic} /> : <Overview />;
}

const SURFACE =
  'bg-surface divide-line divide-y overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]';

function Overview() {
  const { t } = useTranslation();
  const helpers = [
    {
      id: 'questions',
      title: t('knowledge.questions.title'),
      summary: t('knowledge.questions.summary'),
    },
    {
      id: 'installers',
      title: t('knowledge.installers.title'),
      summary: t('knowledge.installers.summary'),
    },
  ];
  return (
    <Narrow>
      <MoreBackLink />
      <PageHeader title={t('knowledge.title')} description={t('knowledge.description')} />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-9"
      >
        <motion.section variants={staggerItem} aria-labelledby="topics-title">
          <h2 id="topics-title" className="headline mb-3 px-1 text-[22px] font-[650]">
            {t('knowledge.topicsTitle')}
          </h2>
          <ul className={SURFACE}>
            {TOPICS.map((topic) => (
              <li key={topic.id}>
                <TopicLink
                  href={hrefFor('knowledge', topic.id)}
                  title={t(`knowledge.topics.${topic.id}.title`)}
                  summary={t(`knowledge.topics.${topic.id}.summary`)}
                />
              </li>
            ))}
          </ul>
        </motion.section>
        <motion.section variants={staggerItem} aria-labelledby="helpers-title">
          <h2 id="helpers-title" className="headline mb-3 px-1 text-[22px] font-[650]">
            {t('knowledge.helpersTitle')}
          </h2>
          <ul className={SURFACE}>
            {helpers.map((h) => (
              <li key={h.id}>
                <TopicLink href={hrefFor('knowledge', h.id)} title={h.title} summary={h.summary} />
              </li>
            ))}
          </ul>
        </motion.section>
        <motion.div variants={staggerItem}>
          <AsOf />
        </motion.div>
      </motion.div>
    </Narrow>
  );
}

function TopicLink({ href, title, summary }: { href: string; title: string; summary: string }) {
  return (
    <a
      href={href}
      className="group hover:bg-surface-muted/50 flex min-h-16 items-center gap-4 px-5 py-4"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-semibold">{title}</span>
        <span className="text-ink-muted mt-0.5 block text-[14.5px] leading-snug">{summary}</span>
      </span>
      <ChevronRightIcon className="text-ink-muted ease-ios size-5 shrink-0 transition-transform duration-(--duration-base) group-hover:translate-x-0.5" />
    </a>
  );
}

/** „Stand“-Datum und Hinweis: keine Rechts- oder Steuerberatung. */
function AsOf({ withDisclaimer = true }: { withDisclaimer?: boolean }) {
  const { t } = useTranslation();
  const f = useFormatters();
  return (
    <p className="text-ink-muted px-1 text-[14px] leading-relaxed">
      {t('knowledge.asOf', { date: formatDate(KNOWLEDGE_DATE, f.language) })}
      {withDisclaimer && <>. {t('knowledge.disclaimer')}</>}
    </p>
  );
}

function MoreBackLink() {
  const { t } = useTranslation();
  return <SharedBackLink href={hrefFor('more')} label={t('nav.more')} />;
}

function BackLink() {
  const { t } = useTranslation();
  return (
    <Button variant="tertiary" chevron={false} href={hrefFor('knowledge')} className="-ml-1 mb-4">
      <ChevronLeftIcon className="size-4" />
      {t('knowledge.back')}
    </Button>
  );
}

function Sources({ sources }: { sources: Source[] }) {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="sources-title">
      <h2 id="sources-title" className="headline mb-3 px-1 text-[22px] font-[650]">
        {t('knowledge.sources')}
      </h2>
      <ul className={SURFACE}>
        {sources.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group hover:bg-surface-muted/50 flex min-h-14 items-center gap-3 px-5 py-3"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">{s.label}</span>
                <span className="text-ink-muted block truncate text-[13px]">
                  {new URL(s.url).hostname.replace(/^www\./, '')}
                </span>
              </span>
              <ChevronRightIcon className="text-ink-muted size-5 shrink-0" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Prose({ children }: { children: ReactNode }) {
  return <div className="text-[17px] leading-[1.7]">{children}</div>;
}

function Article({ topic }: { topic: Topic }) {
  const { t } = useTranslation();
  const sections = t(`knowledge.topics.${topic.id}.sections`, { returnObjects: true }) as Section[];
  return (
    <Narrow>
      <BackLink />
      <PageHeader
        title={t(`knowledge.topics.${topic.id}.title`)}
        description={t(`knowledge.topics.${topic.id}.summary`)}
      />
      <motion.article
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-10"
      >
        {sections.map((section) => (
          <motion.section key={section.title} variants={staggerItem}>
            <h2 className="headline mb-3 text-[24px] leading-tight font-[650]">{section.title}</h2>
            <Prose>
              {section.text.map((p) => (
                <p key={p} className="mb-4 last:mb-0">
                  {p}
                </p>
              ))}
              {section.points && (
                <ul className="mt-4 flex flex-col gap-2.5">
                  {section.points.map((p) => (
                    <li key={p} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="bg-sun mt-[0.7em] size-2 shrink-0 rounded-full"
                      />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Prose>
          </motion.section>
        ))}
        <motion.div
          variants={staggerItem}
          className="bg-accent-soft text-accent-ink rounded-[22px] px-5 py-4 text-[15px] leading-relaxed"
        >
          {t('knowledge.disclaimer')}
        </motion.div>
        <motion.div variants={staggerItem}>
          <Sources sources={topic.sources} />
        </motion.div>
        <motion.div variants={staggerItem}>
          <AsOf withDisclaimer={false} />
        </motion.div>
      </motion.article>
    </Narrow>
  );
}

/** Fragenliste (Fachwissen Abschnitt 12) – teilen, kopieren oder drucken. */
function Questions() {
  const { t } = useTranslation();
  const items = t('knowledge.questions.items', { returnObjects: true }) as string[];
  const [copied, setCopied] = useState(false);
  const asText = `${t('knowledge.questions.shareTitle')}\n\n${items.map((q, i) => `${i + 1}. ${q}`).join('\n')}`;
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(asText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Narrow>
      <BackLink />
      <PageHeader
        title={t('knowledge.questions.title')}
        description={t('knowledge.questions.intro')}
      />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-8"
      >
        <motion.div variants={staggerItem} className="print:hidden flex flex-wrap gap-3">
          {canShare && (
            <Button
              onClick={() =>
                void navigator
                  .share({ title: t('knowledge.questions.shareTitle'), text: asText })
                  .catch(() => undefined)
              }
            >
              {t('knowledge.questions.share')}
            </Button>
          )}
          <Button variant={canShare ? 'secondary' : 'primary'} onClick={() => void copy()}>
            {copied && <CheckIcon className="size-4" strokeWidth={2.4} />}
            {copied ? t('knowledge.questions.copied') : t('knowledge.questions.copy')}
          </Button>
          <Button variant="tertiary" chevron={false} onClick={() => void printPage()}>
            {t('knowledge.questions.print')}
          </Button>
        </motion.div>
        <motion.ol variants={staggerItem} className={SURFACE}>
          {items.map((q, i) => (
            <li key={q} className="flex gap-4 px-5 py-4">
              <span
                aria-hidden="true"
                className="headline text-accent-strong w-7 shrink-0 text-[22px] leading-[1.2] font-[600] tabular-nums"
              >
                {i + 1}
              </span>
              <span className="text-[16px] leading-relaxed">{q}</span>
            </li>
          ))}
        </motion.ol>
        <motion.div variants={staggerItem}>
          <AsOf />
        </motion.div>
      </motion.div>
    </Narrow>
  );
}

/** Anbieterliste (Fachwissen Abschnitt 11) – Orientierung, keine Empfehlung. */
function Installers() {
  const { t } = useTranslation();
  const f = useFormatters();
  const list = (items: readonly string[]) =>
    new Intl.ListFormat(LOCALES[f.language], { style: 'long', type: 'conjunction' }).format(items);
  return (
    <Narrow>
      <BackLink />
      <PageHeader
        title={t('knowledge.installers.title')}
        description={t('knowledge.installers.summary')}
      />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-8"
      >
        <motion.p
          variants={staggerItem}
          className="bg-accent-soft text-accent-ink rounded-[22px] px-5 py-4 text-[15px] leading-relaxed"
        >
          {t('knowledge.installers.disclaimer')}
        </motion.p>
        <motion.ul variants={staggerItem} className={SURFACE}>
          {ALGARVE_INSTALLERS.map((i) => (
            <li key={i.id} className="px-5 py-4">
              <p className="text-[17px] font-semibold">{i.name}</p>
              {i.company && <p className="text-ink-muted text-[13.5px]">{i.company}</p>}
              <p className="mt-1.5 text-[15px] leading-relaxed">
                {t(`knowledge.installers.notes.${i.id}`)}
              </p>
              <dl className="text-ink-muted mt-2 flex flex-col gap-1 text-[14px]">
                <div className="flex gap-2">
                  <dt className="font-medium">{t('knowledge.installers.area')}:</dt>
                  <dd className="[hyphens:manual]">{i.area}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-medium">{t('knowledge.installers.website')}:</dt>
                  <dd>
                    <a
                      href={`https://${i.web}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent-strong font-semibold underline-offset-4 hover:underline"
                    >
                      {i.web}
                    </a>
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </motion.ul>
        <motion.section variants={staggerItem}>
          <h2 className="headline mb-2 px-1 text-[22px] font-[650]">
            {t('knowledge.installers.nationalTitle')}
          </h2>
          <p className="px-1 text-[16px] leading-relaxed">
            {t('knowledge.installers.nationalText', {
              list: list(NATIONAL_PROVIDERS),
              broker: list(BROKER_PLATFORMS),
            })}
          </p>
        </motion.section>
        <motion.div variants={staggerItem}>
          <Sources sources={INSTALLER_SOURCES} />
        </motion.div>
        <motion.div variants={staggerItem}>
          <AsOf />
        </motion.div>
      </motion.div>
    </Narrow>
  );
}
