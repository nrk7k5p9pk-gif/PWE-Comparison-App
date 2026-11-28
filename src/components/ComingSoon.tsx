import type { ComponentType, ReactNode, SVGProps } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, PageHeader } from './Page';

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
    <>
      <PageHeader title={title} description={description} />
      <Card className="flex flex-col items-center py-12 text-center">
        <span className="bg-accent-soft text-accent-strong mb-4 grid size-14 place-items-center rounded-2xl">
          <Icon className="size-7" />
        </span>
        <h2 className="text-lg font-semibold">{t('common.comingSoon')}</h2>
        <p className="text-ink-muted mt-1 max-w-sm">{t('common.comingSoonText')}</p>
      </Card>
      {children}
    </>
  );
}
