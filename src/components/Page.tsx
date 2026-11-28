import type { ReactNode } from 'react';

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <header className="mb-8">
      <h1 className="tablet:text-4xl text-3xl font-bold tracking-tight">{title}</h1>
      {description && (
        <p className="text-ink-muted mt-2 text-[17px] leading-relaxed">{description}</p>
      )}
    </header>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`bg-surface border-line/60 rounded-2xl border p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] ${className}`}
    >
      {children}
    </section>
  );
}
