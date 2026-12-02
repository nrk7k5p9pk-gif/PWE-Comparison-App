import type { ComponentType, ReactNode, SVGProps } from 'react';
import { Button } from './Button';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';

/** Eine Fläche mit Trennlinien – wie gruppierte iOS-Listen. */
export const LIST_SURFACE =
  'bg-surface divide-line divide-y overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]';

/** Zeile in einer gruppierten Liste, die zu einer Unterseite führt. */
export function ListLink({
  href,
  title,
  summary,
  Icon,
  external = false,
}: {
  href: string;
  title: string;
  summary?: ReactNode;
  Icon?: ComponentType<SVGProps<SVGSVGElement>>;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="group hover:bg-surface-muted/50 flex min-h-16 items-center gap-4 px-5 py-4"
    >
      {Icon && (
        <span className="bg-surface-muted text-accent-strong grid size-10 shrink-0 place-items-center rounded-[12px]">
          <Icon className="size-[22px]" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-semibold">{title}</span>
        {summary && (
          <span className="text-ink-muted mt-0.5 block text-[14.5px] leading-snug">{summary}</span>
        )}
      </span>
      <ChevronRightIcon className="text-ink-muted ease-ios size-5 shrink-0 transition-transform duration-(--duration-base) group-hover:translate-x-0.5" />
    </a>
  );
}

/** Wie `ListLink`, aber als Knopf (öffnet etwas auf derselben Seite). */
export function ListButton({
  onClick,
  title,
  summary,
  Icon,
}: {
  onClick: () => void;
  title: string;
  summary?: ReactNode;
  Icon?: ComponentType<SVGProps<SVGSVGElement>>;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group hover:bg-surface-muted/50 flex min-h-16 w-full items-center gap-4 px-5 py-4 text-left"
    >
      {Icon && (
        <span className="bg-surface-muted text-accent-strong grid size-10 shrink-0 place-items-center rounded-[12px]">
          <Icon className="size-[22px]" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-semibold">{title}</span>
        {summary && (
          <span className="text-ink-muted mt-0.5 block text-[14.5px] leading-snug">{summary}</span>
        )}
      </span>
      <ChevronRightIcon className="text-ink-muted ease-ios size-5 shrink-0 transition-transform duration-(--duration-base) group-hover:translate-x-0.5" />
    </button>
  );
}

/** „Zurück“-Link über dem Seitentitel. */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Button variant="tertiary" chevron={false} href={href} className="-ml-1 mb-4">
      <ChevronLeftIcon className="size-4" />
      {label}
    </Button>
  );
}
