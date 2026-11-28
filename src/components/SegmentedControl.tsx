import { motion } from 'motion/react';
import { useId } from 'react';
import { SPRING_UI } from '../lib/motion';

interface Option<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
  /** Hilfetext unter der Auswahl (ink-muted). */
  hint?: string;
  /** Label nur für Screenreader (wenn die Zeile schon eine sichtbare Überschrift hat). */
  hideLabel?: boolean;
}

/**
 * Auswahl im iOS-Stil; intern echte Radio-Buttons (Tastatur und Screenreader funktionieren).
 * Die helle Markierung gleitet mit einer Feder zur neuen Auswahl.
 */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
  hideLabel = false,
}: SegmentedControlProps<T>) {
  const name = useId();
  // Lange Beschriftungen: in schmalen Containern (Handy, Split View) 2er-Raster statt gequetschter
  // Reihe – so wird kein Wort mitten im Wort getrennt (CLAUDE.md 5.3).
  const longestWord = Math.max(
    ...options.flatMap((o) => o.label.split(/\s+/).map((w) => w.length)),
  );
  const long = options.length >= 4 || (options.length >= 3 && longestWord > 10);
  return (
    <fieldset className="@container min-w-0">
      <legend className={hideLabel ? 'sr-only' : 'mb-2 text-[15px] font-semibold'}>{label}</legend>
      <div
        className={`bg-surface-muted isolate gap-1 rounded-xl p-1 ${
          long ? 'grid grid-cols-2 @lg:flex' : 'flex flex-wrap'
        }`}
      >
        {options.map((option) => {
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              className={`press has-[:focus-visible]:outline-accent relative flex min-h-11 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-lg px-3 py-1.5 text-center text-[15px] leading-tight font-medium [hyphens:manual] has-[:focus-visible]:outline-2 ${
                checked ? 'text-ink' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {checked && (
                <motion.span
                  layoutId={`${name}-indicator`}
                  transition={SPRING_UI}
                  className="bg-surface absolute inset-0 z-0 rounded-lg shadow-sm"
                  aria-hidden="true"
                />
              )}
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span className="relative z-10">{option.label}</span>
            </label>
          );
        })}
      </div>
      {hint && <p className="text-ink-muted mt-2 text-[13.5px] leading-snug">{hint}</p>}
    </fieldset>
  );
}
