import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from '../app/usePreferences';
import type { RedFlag } from '../engine';
import { EASE_IOS, PULSE_S, PULSE_STAGGER_S } from '../lib/motion';
import { useFormatters } from '../lib/useFormatters';

/** Werte eines Warnsignals passend formatiert (für die Übersetzungstexte). */
export function useFlagText() {
  const { t } = useTranslation();
  const f = useFormatters();
  return (flag: RedFlag, part: 'title' | 'text' | 'short') => {
    const v = flag.values;
    const fmt: Record<string, string> = {};
    for (const [key, value] of Object.entries(v)) {
      if (flag.id === 'downPaymentHigh') fmt[key] = f.percent(value);
      else if (flag.id.startsWith('price')) fmt[key] = f.eur(value);
      else if (flag.id === 'batteryOversized') fmt[key] = f.one(value);
      else fmt[key] = f.int(value);
    }
    return t(`flags.${flag.id}.${part}`, fmt);
  };
}

/** Koralle-Punkt, der beim Erscheinen genau einmal sanft pulsiert (kein Dauerblinken). */
export function FlagDot({ delay = 0 }: { delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <span
      aria-hidden="true"
      className="relative mt-[7px] grid size-2.5 shrink-0 place-items-center"
    >
      {!reduced && (
        <motion.span
          className="bg-coral absolute inset-0 rounded-full"
          initial={{ scale: 1, opacity: 0.55 }}
          animate={{ scale: 3.2, opacity: 0 }}
          transition={{ duration: PULSE_S, ease: EASE_IOS, delay }}
        />
      )}
      <span className="bg-coral relative size-2.5 rounded-full" />
    </span>
  );
}

/** Warnsignale als ruhige Hinweise in einer Fläche mit Trennlinien. */
export function RedFlagList({ flags }: { flags: RedFlag[] }) {
  const { t } = useTranslation();
  const text = useFlagText();
  return (
    <ul className="bg-surface divide-line divide-y overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]">
      {flags.map((flag, i) => (
        <li key={flag.id} className="flex gap-3.5 px-5 py-4">
          <FlagDot delay={0.3 + i * PULSE_STAGGER_S} />
          <div className="min-w-0">
            <p className="text-[15.5px] font-semibold">
              {text(flag, 'title')}
              {flag.severity === 'high' && (
                <span className="text-coral ml-2 text-[12.5px] font-semibold whitespace-nowrap">
                  {t('flags.important')}
                </span>
              )}
            </p>
            <p className="text-ink-muted mt-1 text-[14.5px] leading-relaxed">
              {text(flag, 'text')}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
