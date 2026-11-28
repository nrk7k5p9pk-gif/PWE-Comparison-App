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
}: SegmentedControlProps<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{label}</legend>
      <div className="bg-surface-muted isolate flex flex-wrap gap-1 rounded-xl p-1">
        {options.map((option) => {
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              className={`press has-[:focus-visible]:outline-accent relative flex min-h-11 min-w-[6rem] flex-1 cursor-pointer items-center justify-center rounded-lg px-3 text-center text-[15px] font-medium has-[:focus-visible]:outline-2 ${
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
    </fieldset>
  );
}
