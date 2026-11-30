import { animate, useInView } from 'motion/react';
import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../app/usePreferences';
import { COUNT_UP_S, EASE_IOS } from '../lib/motion';
import { InfoTip } from './Form';

/**
 * Zahl, die beim ersten Erscheinen hochzählt (CLAUDE.md 5.2). Bei reduzierter Bewegung steht
 * sofort der Endwert da. Screenreader lesen nur den Endwert (sichtbare Ziffern sind aria-hidden).
 */
export function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const shown = useRef<number | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduced) {
      node.textContent = format(value);
      shown.current = value;
      return;
    }
    if (!inView) return;
    const controls = animate(shown.current ?? 0, value, {
      duration: COUNT_UP_S,
      ease: EASE_IOS,
      onUpdate: (v) => {
        node.textContent = format(v);
        shown.current = v;
      },
    });
    return () => controls.stop();
  }, [inView, reduced, value, format]);

  return (
    <>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {format(reduced ? value : 0)}
      </span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}

interface MetricProps {
  label: string;
  info?: ReactNode;
  /** `null` = nicht berechenbar (zeigt „–“). */
  value: number | null;
  format: (n: number) => string;
  unit?: string;
  hint?: ReactNode;
  tone?: 'default' | 'warn';
}

function Value({ value, format, unit, tone, size }: MetricProps & { size: string }) {
  return (
    <span
      className={`headline leading-none font-[650] ${size} ${tone === 'warn' ? 'text-coral-ink' : ''}`}
    >
      {value === null ? '–' : <CountUp value={value} format={format} />}
      {unit && value !== null && (
        <span className="text-ink-muted ml-1.5 font-sans text-[15px] font-medium">{unit}</span>
      )}
    </span>
  );
}

/** Große Kennzahl (für die wichtigsten Werte oben auf der Seite). */
export function MetricTile(props: MetricProps) {
  const { label, info, hint } = props;
  return (
    <div className="flex flex-wrap content-start items-center gap-x-1 px-5 py-5">
      <span className="text-ink-muted text-[14.5px] font-medium">{label}</span>
      {info && <InfoTip label={label}>{info}</InfoTip>}
      <span className="mt-2 block basis-full">
        <Value {...props} size="text-[34px] tablet:text-[38px]" />
      </span>
      {hint && <span className="text-ink-muted mt-2 basis-full text-[13.5px]">{hint}</span>}
    </div>
  );
}

/** Kennzahl als Zeile einer gruppierten Fläche: Label links, Wert rechts. */
export function MetricRow(props: MetricProps) {
  const { label, info, hint } = props;
  return (
    <div className="flex flex-wrap items-center gap-x-1 px-5 py-4">
      <span className="text-[15px] font-semibold">{label}</span>
      {info && <InfoTip label={label}>{info}</InfoTip>}
      <span className="ml-auto pl-3 text-right">
        <Value {...props} size="text-[22px]" />
      </span>
      {hint && (
        <span className="text-ink-muted mt-1 basis-full text-[13.5px] leading-snug">{hint}</span>
      )}
    </div>
  );
}
