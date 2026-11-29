import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { ChevronRightIcon } from './icons';

/**
 * Buttons nach CLAUDE.md 5.4:
 * - primary: Sonne, Navy-Text, rund, warmer Schatten
 * - secondary: Navy gefüllt (auf hellen Flächen)
 * - tertiary: Text in Akzentfarbe mit Pfeil
 * Alle mit Press-Effekt; mit `href` als Link, sonst als <button>.
 */
type Variant = 'primary' | 'secondary' | 'tertiary' | 'quiet';

const BASE =
  'press inline-flex items-center justify-center gap-2 text-[15px] font-semibold disabled:pointer-events-none disabled:opacity-45';

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-sun min-h-12 rounded-full px-6 text-[#0b1b2f] shadow-[0_10px_24px_-10px_rgb(255_179_71/0.9)] hover:brightness-105',
  secondary: 'bg-navy min-h-12 rounded-full px-6 text-white hover:brightness-110 dark:bg-white/10',
  tertiary:
    'text-accent-strong min-h-11 min-w-11 rounded-full px-1 hover:underline underline-offset-4',
  quiet: 'text-ink-muted hover:text-ink min-h-11 min-w-11 rounded-full px-3',
};

interface CommonProps {
  variant?: Variant;
  children: ReactNode;
  className?: string;
  /** Tertiär-Buttons zeigen standardmäßig einen Pfeil nach rechts. */
  chevron?: boolean;
}

type ButtonProps = CommonProps &
  Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children'> & { href?: undefined };
type LinkProps = CommonProps &
  Omit<ComponentPropsWithoutRef<'a'>, 'className' | 'children'> & { href: string };

export function Button(props: ButtonProps | LinkProps) {
  const { variant = 'primary', children, className = '', chevron, ...rest } = props;
  const showChevron = chevron ?? variant === 'tertiary';
  const cls = `${BASE} ${VARIANTS[variant]} ${className}`;
  const content = (
    <>
      {children}
      {showChevron && <ChevronRightIcon className="size-4 shrink-0" />}
    </>
  );
  if (rest.href !== undefined) {
    return (
      <a {...(rest as Omit<LinkProps, keyof CommonProps>)} className={cls}>
        {content}
      </a>
    );
  }
  const buttonProps = rest as Omit<ButtonProps, keyof CommonProps>;
  return (
    <button type="button" {...buttonProps} className={cls}>
      {content}
    </button>
  );
}
