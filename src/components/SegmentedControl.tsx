import { useId } from 'react';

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

/** Auswahl im iOS-Stil; intern echte Radio-Buttons (Tastatur und Screenreader funktionieren). */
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
      <div className="bg-surface-muted flex flex-wrap gap-1 rounded-xl p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className="has-[:checked]:bg-surface has-[:checked]:text-ink text-ink-muted has-[:focus-visible]:outline-accent flex min-h-11 min-w-[6rem] flex-1 cursor-pointer items-center justify-center rounded-lg px-3 text-center text-[15px] font-medium transition-colors has-[:checked]:shadow-sm has-[:focus-visible]:outline-2"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
