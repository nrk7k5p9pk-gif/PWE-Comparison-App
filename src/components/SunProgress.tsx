import { motion } from 'motion/react';
import { SPRING_UI } from '../lib/motion';

/**
 * Fortschritt des Assistenten: dünne Linie, auf der ein Sonnen-Punkt weiterwandert
 * (Bezug zum Sonnenbogen der Startseite). Bewegt wird nur per transform.
 */
export function SunProgress({
  step,
  total,
  label,
  name,
}: {
  step: number;
  total: number;
  /** Fortschritt als Text, z. B. „Schritt 2 von 5“. */
  label: string;
  /** Name für Screenreader, z. B. „Fortschritt“. */
  name: string;
}) {
  const progress = total > 1 ? step / (total - 1) : 1;
  return (
    <div
      role="progressbar"
      aria-label={name}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={step + 1}
      aria-valuetext={label}
      className="relative h-6"
    >
      <div className="bg-line absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full" />
      <motion.div
        className="bg-sun absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full"
        style={{ originX: 0 }}
        initial={false}
        animate={{ scaleX: progress }}
        transition={SPRING_UI}
      />
      {/* Der Wrapper ist so breit wie die Linie: x in % entspricht dem Fortschritt. */}
      <motion.div
        className="absolute inset-y-0 left-0 w-full"
        initial={false}
        animate={{ x: `${progress * 100}%` }}
        transition={SPRING_UI}
      >
        <span className="absolute top-1/2 left-0 block size-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#ffe2a8,var(--sc-sun)_60%)] shadow-[0_0_0_4px_rgb(255_179_71/0.22),0_0_18px_4px_rgb(255_179_71/0.45)]" />
      </motion.div>
    </div>
  );
}
