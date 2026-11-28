import type { ComponentType, ReactNode, SVGProps } from 'react';
import { useTranslation } from 'react-i18next';
import { hrefFor } from '../app/routes';
import { BrandMark } from './Logo';
import { Card, Narrow, PageHeader } from './Page';

interface ComingSoonProps {
  title: string;
  description: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  children?: ReactNode;
}

/** Platzhalter für Bereiche, die in Phase 2/3 gebaut werden. */
export function ComingSoon({ title, description, Icon, children }: ComingSoonProps) {
  const { t } = useTranslation();
  return (
    <Narrow>
      <PageHeader title={title} description={description} />
      <Card className="relative flex flex-col items-center overflow-hidden px-6 pt-14 pb-12 text-center">
        <div
          aria-hidden="true"
          className="absolute -top-28 left-1/2 size-80 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_179_71/0.22),transparent)]"
        />
        <div className="relative mb-6">
          <BrandMark className="size-24" />
          <span className="bg-surface text-accent-strong ring-line absolute -right-2 -bottom-1 grid size-10 place-items-center rounded-full shadow-[var(--shadow-card)] ring-1">
            <Icon className="size-5" />
          </span>
        </div>
        <h2 className="headline relative text-[24px] font-[650]">{t('common.comingSoon')}</h2>
        <p className="text-ink-muted relative mt-2 max-w-[42ch] leading-relaxed">
          {t('common.comingSoonText')}
        </p>
        <a
          href={hrefFor('home')}
          className="press bg-navy relative mt-7 inline-flex min-h-11 items-center rounded-full px-5 text-[15px] font-semibold text-white dark:bg-white/10"
        >
          {t('common.backHome')}
        </a>
      </Card>
      {children}
    </Narrow>
  );
}
