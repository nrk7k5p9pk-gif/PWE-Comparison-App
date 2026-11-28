import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from '../app/usePreferences';
import type { ScoreBand } from '../engine';
import { EASE_IOS, RING_FILL_S } from '../lib/motion';
import { CountUp } from './Metric';

const BAND_COLOR: Record<ScoreBand, string> = {
  good: 'var(--sc-good)',
  warn: 'var(--sc-warn)',
  bad: 'var(--sc-bad)',
};

/** Auf Navy-Flächen die hellen Ampeltöne (genug Kontrast auf dunklem Grund). */
const BAND_COLOR_ON_DARK: Record<ScoreBand, string> = {
  good: 'var(--sc-good-on-dark)',
  warn: 'var(--sc-warn-on-dark)',
  bad: 'var(--sc-bad-on-dark)',
};

const SIZES = {
  lg: { box: 132, stroke: 11, number: 'text-[40px]', unit: 'text-[13px]' },
  md: { box: 92, stroke: 8, number: 'text-[28px]', unit: 'text-[11px]' },
  sm: { box: 52, stroke: 5, number: 'text-[17px]', unit: 'hidden' },
} as const;

/**
 * Bewertungsring 0–100 im Stil des Logos (CLAUDE.md 5.4): Der Ring füllt sich, die Farbe wandert
 * von Grau zur Ampelfarbe (zwei Ringe, die per Deckkraft überblenden), in der Mitte zählt die Zahl hoch.
 */
export function ScoreRing({
  score,
  band,
  size = 'lg',
  onDark = false,
}: {
  score: number;
  band: ScoreBand;
  size?: keyof typeof SIZES;
  /** Auf dunklen Flächen (z. B. Gewinner-Fläche) heller Hintergrundring und weiße Zahl. */
  onDark?: boolean;
}) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const s = SIZES[size];
  const r = (s.box - s.stroke) / 2;
  const fill = Math.max(0, Math.min(1, score / 100));
  const transition = { duration: reduced ? 0 : RING_FILL_S, ease: EASE_IOS };

  return (
    <div
      role="img"
      aria-label={t('score.ringLabel', { score, band: t(`score.band.${band}`) })}
      className="relative grid shrink-0 place-items-center"
      style={{ width: s.box, height: s.box }}
    >
      <svg
        viewBox={`0 0 ${s.box} ${s.box}`}
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={s.box / 2}
          cy={s.box / 2}
          r={r}
          fill="none"
          stroke={onDark ? 'rgb(255 255 255 / 0.12)' : 'var(--sc-surface-muted)'}
          strokeWidth={s.stroke}
        />
        {/* grauer Ring füllt sich … */}
        <motion.circle
          cx={s.box / 2}
          cy={s.box / 2}
          r={r}
          fill="none"
          stroke="var(--sc-neutral)"
          strokeWidth={s.stroke}
          strokeLinecap="round"
          initial={{ pathLength: reduced ? fill : 0 }}
          animate={{ pathLength: fill }}
          transition={transition}
        />
        {/* … und die Ampelfarbe blendet darüber ein */}
        <motion.circle
          cx={s.box / 2}
          cy={s.box / 2}
          r={r}
          fill="none"
          stroke={(onDark ? BAND_COLOR_ON_DARK : BAND_COLOR)[band]}
          strokeWidth={s.stroke}
          strokeLinecap="round"
          initial={{ pathLength: reduced ? fill : 0, opacity: reduced ? 1 : 0 }}
          animate={{ pathLength: fill, opacity: 1 }}
          transition={transition}
        />
      </svg>
      <span className="relative flex flex-col items-center leading-none" aria-hidden="true">
        <span className={`headline font-[650] ${s.number} ${onDark ? 'text-white' : ''}`}>
          <CountUp value={score} format={(n) => String(Math.round(n))} />
        </span>
        <span
          className={`mt-1 font-medium ${s.unit} ${onDark ? 'text-white/70' : 'text-ink-muted'}`}
        >
          {t('score.outOf')}
        </span>
      </span>
    </div>
  );
}

/** Ampel-Text, z. B. „Gut“ in Grün. */
export function BandLabel({ band }: { band: ScoreBand }) {
  const { t } = useTranslation();
  const cls = band === 'good' ? 'text-good' : band === 'warn' ? 'text-warn' : 'text-bad';
  return <span className={`font-semibold ${cls}`}>{t(`score.band.${band}`)}</span>;
}
