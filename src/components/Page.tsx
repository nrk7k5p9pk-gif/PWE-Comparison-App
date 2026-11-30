import type { ReactNode } from 'react';

export function PageHeader({
  title,
  description,
  id,
}: {
  title: string;
  description?: string;
  id?: string;
}) {
  return (
    <header className="tablet:mb-10 tablet:pt-2 mb-7">
      <h1
        id={id}
        className="headline tablet:text-[44px] text-[34px] leading-[1.05] font-[680] [hyphens:auto]"
      >
        {title}
      </h1>
      {description && (
        <p className="text-ink-muted mt-3 max-w-[60ch] text-[17px] leading-relaxed">
          {description}
        </p>
      )}
    </header>
  );
}

/** Ruhige Inhaltsfläche. `as` erlaubt semantische Elemente (section, article …). */
export function Card({
  children,
  className = '',
  as: Tag = 'section',
}: {
  children: ReactNode;
  className?: string;
  as?: 'section' | 'div' | 'article';
}) {
  return (
    <Tag
      className={`bg-surface rounded-[22px] p-5 shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06] ${className}`}
    >
      {children}
    </Tag>
  );
}

/** Schmale Spalte für Formular- und Textseiten (Hero-Seiten nutzen die volle Breite). */
export function Narrow({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[760px]">{children}</div>;
}
