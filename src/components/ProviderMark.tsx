/** Farbtöne für Firmenzeichen – nur aus den Marken-Tokens, damit es ruhig bleibt. */
const TONES = [
  'bg-sun/30 text-accent-ink',
  'bg-sea/15 text-sea',
  'bg-navy/10 text-navy dark:bg-white/10 dark:text-ink',
  'bg-surface-muted text-ink-muted',
] as const;

export type ProviderTone = 0 | 1 | 2 | 3;

/**
 * Rundes Firmenzeichen mit Kürzel. Bewusst keine echten Logos (Markenrechte, CLAUDE.md 4.9).
 */
export function ProviderMark({
  initials,
  tone,
  size = 'md',
}: {
  initials: string;
  tone: ProviderTone;
  size?: 'sm' | 'md';
}) {
  return (
    <span
      aria-hidden="true"
      className={`headline grid shrink-0 place-items-center rounded-full font-[700] tracking-tight ${TONES[tone]} ${
        size === 'sm'
          ? `size-7 ${initials.length > 2 ? 'text-[9px]' : 'text-[11.5px]'}`
          : `size-11 ${initials.length > 2 ? 'text-[13px]' : 'text-[16px]'}`
      }`}
    >
      {initials}
    </span>
  );
}
