import { motion } from 'motion/react';
import { useId } from 'react';
import { SPRING_UI } from '../lib/motion';

interface SwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

/** Ein/Aus-Schalter im iOS-Stil (role="switch"); der Knopf gleitet per Feder. */
export function Switch({ label, description, checked, disabled = false, onChange }: SwitchProps) {
  const id = useId();
  return (
    <div className={`flex gap-4 ${description ? 'items-start' : 'items-center'}`}>
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="text-[15px] font-semibold">
          {label}
        </label>
        {description && (
          <p id={`${id}-desc`} className="text-ink-muted mt-1 text-[13.5px] leading-snug">
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? `${id}-desc` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="press grid min-h-11 shrink-0 place-items-center disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span
          className={`flex h-[31px] w-[51px] rounded-full p-0.5 ${
            checked ? 'bg-accent justify-end' : 'bg-surface-muted border-line justify-start border'
          }`}
        >
          <motion.span
            layout
            transition={SPRING_UI}
            className="block size-[27px] rounded-full bg-white shadow-[0_2px_4px_rgb(0_0_0/0.2)]"
          />
        </span>
      </button>
    </div>
  );
}
