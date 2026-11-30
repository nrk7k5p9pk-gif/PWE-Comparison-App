import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { PageProps } from '../../App';
import { hrefFor } from '../../app/routes';
import { BackLink } from '../../components/LinkList';
import { Card, Narrow, PageHeader } from '../../components/Page';
import licenses from '../../data/licenses.json';
import type { Operator } from '../../data/operator';
import { hasRelationship, missingOperatorFields, OPERATOR } from '../../data/operator';
import type { Language } from '../../i18n/languages';
import { formatDate } from '../../lib/format';
import { staggerContainer, staggerItem } from '../../lib/motion';
import { useFormatters } from '../../lib/useFormatters';

type LegalId = 'imprint' | 'privacy' | 'terms' | 'licenses';
const PAGES: readonly LegalId[] = ['imprint', 'privacy', 'terms', 'licenses'];

/** Abschnitte je Seite: Schlüssel legal.<seite>.s<n>Title / s<n>Text. */
const SECTION_COUNT: Record<'privacy' | 'terms', number> = { privacy: 6, terms: 7 };

export function LegalPage({ params }: PageProps) {
  const page = (PAGES as readonly string[]).includes(params[0] ?? '')
    ? (params[0] as LegalId)
    : 'imprint';
  const { t } = useTranslation();
  const { language } = useFormatters();
  return (
    <Narrow>
      <BackLink href={hrefFor('more')} label={t('nav.more')} />
      <PageHeader title={t(`legal.${page}.title`)} description={t(`legal.${page}.intro`)} />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-6"
      >
        {page === 'imprint' && <Imprint operator={OPERATOR} />}
        {page === 'privacy' && <Sections page="privacy" operator={OPERATOR} language={language} />}
        {page === 'terms' && <Sections page="terms" operator={OPERATOR} language={language} />}
        {page === 'licenses' && <Licenses />}
        {page !== 'licenses' && (
          <motion.p variants={staggerItem} className="text-ink-muted px-1 text-[14px]">
            {t('legal.asOf', { date: formatDate(OPERATOR.asOf, language) })}
          </motion.p>
        )}
      </motion.div>
    </Narrow>
  );
}

/** Text mit Leerzeilen als Absätze. */
function Paragraphs({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-3 text-[16px] leading-relaxed">
      {text.split('\n\n').map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <motion.div variants={staggerItem}>
      <Card as="section">
        <h2 className="headline mb-2 text-[20px] font-[650]">{title}</h2>
        {children}
      </Card>
    </motion.div>
  );
}

function operatorLabel(op: Operator, fallback: string): string {
  return op.name || fallback;
}

function Sections({
  page,
  operator,
  language,
}: {
  page: 'privacy' | 'terms';
  operator: Operator;
  language: Language;
}) {
  const { t } = useTranslation();
  const values = {
    operator: operatorLabel(operator, t('legal.operatorFallback')),
    email: operator.email || t('legal.operatorFallback'),
    host: operator.hosting.name || t('legal.hostFallback'),
  };
  return (
    <>
      {Array.from({ length: SECTION_COUNT[page] }, (_, i) => i + 1).map((n) => (
        <Section key={n} title={t(`legal.${page}.s${n}Title`)}>
          <Paragraphs text={t(`legal.${page}.s${n}Text`, values)} />
          {page === 'privacy' && n === 4 && operator.hosting.privacyUrl && (
            <ExternalLink href={operator.hosting.privacyUrl}>
              {t('legal.privacy.hostLink', { host: values.host })}
            </ExternalLink>
          )}
          {page === 'terms' && n === 4 && <Relationship operator={operator} language={language} />}
          {page === 'terms' && n === 7 && operator.complaintsBookUrl && (
            <ExternalLink href={operator.complaintsBookUrl}>
              {t('legal.complaintsBook')}
            </ExternalLink>
          )}
        </Section>
      ))}
    </>
  );
}

/** Verbindung des Betreibers zu Anbietern – erscheint, sobald die Angaben vorliegen. */
function Relationship({ operator, language }: { operator: Operator; language: Language }) {
  const { t } = useTranslation();
  if (operator.sellsSolar === null || operator.receivesCommissions === null) return null;
  const text = hasRelationship(operator)
    ? operator.relationship[language] || operator.relationship.en
    : t('legal.terms.independent', { operator: operatorLabel(operator, '') });
  return <p className="mt-3 text-[16px] leading-relaxed font-medium">{text}</p>;
}

function Imprint({ operator }: { operator: Operator }) {
  const { t } = useTranslation();
  const missing = missingOperatorFields(operator);
  const rows: [string, ReactNode][] = [
    [t('legal.imprint.name'), operator.name],
    [t('legal.imprint.legalForm'), operator.legalForm],
    [t('legal.imprint.taxId'), operator.taxId],
    [t('legal.imprint.address'), operator.address],
    [
      t('legal.imprint.email'),
      operator.email && (
        <a className="text-accent-strong underline" href={`mailto:${operator.email}`}>
          {operator.email}
        </a>
      ),
    ],
    [t('legal.imprint.phone'), operator.phone],
    [
      t('legal.imprint.website'),
      operator.website && (
        <ExternalLink href={operator.website} inline>
          {operator.website}
        </ExternalLink>
      ),
    ],
  ];
  const filled = rows.filter(([, value]) => Boolean(value));
  return (
    <>
      {missing.length > 0 && (
        <motion.p
          variants={staggerItem}
          role="note"
          className="bg-accent-soft text-accent-ink rounded-[18px] px-5 py-4 text-[15px] font-medium"
        >
          {t('legal.imprint.pending')}
        </motion.p>
      )}
      {filled.length > 0 && (
        <motion.div variants={staggerItem}>
          <Card>
            <dl className="divide-line divide-y">
              {filled.map(([label, value]) => (
                <div key={label} className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
                  <dt className="text-ink-muted text-[13.5px]">{label}</dt>
                  <dd className="text-[16px] whitespace-pre-line">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </motion.div>
      )}
      <Section title={t('legal.imprint.contentTitle')}>
        <Paragraphs text={t('legal.imprint.contentText')} />
      </Section>
      {operator.complaintsBookUrl && (
        <Section title={t('legal.complaintsBook')}>
          <ExternalLink href={operator.complaintsBookUrl}>
            {t('legal.complaintsBookLink')}
          </ExternalLink>
        </Section>
      )}
    </>
  );
}

function Licenses() {
  const { t } = useTranslation();
  return (
    <>
      <Section title={t('legal.licenses.fontTitle')}>
        <Paragraphs text={t('legal.licenses.fontText')} />
      </Section>
      <motion.div variants={staggerItem}>
        <Card>
          <ul className="divide-line divide-y">
            {licenses.map((l) => (
              <li key={l.name} className="flex items-baseline justify-between gap-4 py-2.5">
                <span className="min-w-0">
                  {l.url ? (
                    <ExternalLink href={l.url} inline>
                      {l.name}
                    </ExternalLink>
                  ) : (
                    <span>{l.name}</span>
                  )}{' '}
                  <span className="text-ink-muted text-[13px] tabular-nums">{l.version}</span>
                </span>
                <span className="text-ink-muted shrink-0 text-[13.5px]">{l.license}</span>
              </li>
            ))}
          </ul>
        </Card>
      </motion.div>
    </>
  );
}

function ExternalLink({
  href,
  children,
  inline = false,
}: {
  href: string;
  children: ReactNode;
  inline?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`text-accent-strong inline-block font-semibold break-words underline-offset-2 hover:underline ${inline ? '' : 'mt-3'}`}
    >
      {children}
    </a>
  );
}
