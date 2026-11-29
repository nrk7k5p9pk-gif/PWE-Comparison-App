import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../app/usePreferences';
import { formatInputNumber, parseNumber } from '../lib/format';
import { DURATION, EASE_IOS } from '../lib/motion';
import { CheckIcon, ChevronRightIcon, InfoIcon } from './icons';

// ---------------------------------------------------------------------------
// Gruppen und Zeilen (gruppierte iOS-Listen, CLAUDE.md 5.4)
// ---------------------------------------------------------------------------

/** Eine Fläche mit Trennlinien; optional mit Abschnittstitel darüber. */
export function FormSection({
  title,
  description,
  children,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={title ? id : undefined}>
      {title && (
        <h2 id={id} className="headline mb-1 px-1 text-[22px] font-[650]">
          {title}
        </h2>
      )}
      {description && (
        <p className="text-ink-muted mb-3 px-1 text-[15px] leading-relaxed">{description}</p>
      )}
      {!description && title && <div className="h-2" />}
      <div className="bg-surface divide-line divide-y overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]">
        {children}
      </div>
    </section>
  );
}

interface FormRowProps {
  label: string;
  /** id des Eingabefelds (für <label htmlFor>). Ohne id wird das Label als Überschrift gesetzt. */
  htmlFor?: string;
  hint?: ReactNode;
  /** Erklärung in einfacher Sprache hinter dem ⓘ. */
  info?: ReactNode;
  children?: ReactNode;
  /** Zusätzlicher Inhalt rechts neben dem Label (z. B. ein Wert). */
  aside?: ReactNode;
  /** Inhalt unter dem Hilfetext (z. B. eine zusätzliche Aktion). */
  footer?: ReactNode;
}

/** Eine Zeile: Label oben, Feld, Hilfetext darunter in ink-muted. */
export function FormRow({ label, htmlFor, hint, info, children, aside, footer }: FormRowProps) {
  const hintId = useId();
  return (
    <div className="px-5 py-4">
      <div className="flex flex-wrap items-center gap-x-1">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="text-[15px] font-semibold">
            {label}
          </label>
        ) : (
          <span className="text-[15px] font-semibold">{label}</span>
        )}
        {info && <InfoTip label={label}>{info}</InfoTip>}
        {aside && <span className="ml-auto">{aside}</span>}
      </div>
      {children && <div className="mt-2">{children}</div>}
      {hint && (
        <p id={hintId} className="text-ink-muted mt-2 text-[13.5px] leading-snug">
          {hint}
        </p>
      )}
      {footer}
    </div>
  );
}

/** Schieberegler: Spur in surface-muted, gefüllter Teil in Sonne, großer Griff (44 px Touch-Ziel). */
export function RangeField({
  id,
  value,
  min,
  max,
  step,
  onChange,
  valueText,
}: {
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  valueText: string;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-valuetext={valueText}
      onChange={(e) => onChange(Number(e.target.value))}
      className="range-sun h-11 w-full cursor-pointer"
      style={{ ['--fill' as string]: `${fill}%` }}
    />
  );
}

// ---------------------------------------------------------------------------
// ⓘ-Erklärung: klappt unter der Zeile auf, verdeckt nichts
// ---------------------------------------------------------------------------

export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={t('common.infoAbout', { label })}
        onClick={() => setOpen((o) => !o)}
        className={`press -my-2.5 grid size-11 place-items-center rounded-full ${
          open ? 'text-accent-strong' : 'text-ink-muted hover:text-accent-strong'
        }`}
      >
        <InfoIcon className="size-[18px]" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            role="note"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: DURATION.fast } }}
            transition={{ duration: DURATION.base, ease: EASE_IOS }}
            className="bg-surface-muted text-ink order-last mt-2 basis-full rounded-[16px] px-4 py-3 text-[14.5px] leading-relaxed font-normal"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ---------------------------------------------------------------------------
// Eingabefelder: 48 px hoch, Radius 14 px, surface-muted, Einheit rechts
// ---------------------------------------------------------------------------

const FIELD =
  'bg-surface-muted focus-within:ring-accent flex h-12 w-full items-center gap-2 rounded-[14px] px-4 focus-within:ring-2';
const INPUT =
  'placeholder:text-ink-muted/70 h-full w-full min-w-0 flex-1 bg-transparent text-[17px] outline-none focus-visible:outline-none';

interface NumberFieldProps {
  id: string;
  value: number | null;
  onChange: (value: number | null) => void;
  unit?: string;
  maxFractionDigits?: number;
  placeholder?: string;
  min?: number;
  max?: number;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  autoFocus?: boolean;
}

/** Zahlenfeld mit Dezimal-Tastatur, Formatierung nach Sprache und Einheit im Feld. */
export function NumberField({
  id,
  value,
  onChange,
  unit,
  maxFractionDigits = 2,
  placeholder,
  min,
  max,
  required,
  invalid,
  describedBy,
  autoFocus,
}: NumberFieldProps) {
  const language = useLanguage();
  const format = (v: number | null) =>
    v === null ? '' : formatInputNumber(v, language, maxFractionDigits);
  const [text, setText] = useState(() => format(value));
  const [focused, setFocused] = useState(false);
  const clamp = (v: number) =>
    Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min ?? Number.NEGATIVE_INFINITY, v));

  return (
    <div className={`${FIELD} ${invalid ? 'ring-coral ring-2' : ''}`}>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        enterKeyHint="next"
        className={`${INPUT} tabular-nums`}
        value={focused ? text : format(value)}
        placeholder={placeholder}
        required={required}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        autoFocus={autoFocus}
        onFocus={() => {
          setText(format(value));
          setFocused(true);
        }}
        onChange={(e) => {
          setText(e.target.value);
          const parsed = parseNumber(e.target.value, language);
          if (parsed === null && e.target.value.trim() !== '') return;
          onChange(parsed);
        }}
        onBlur={() => {
          setFocused(false);
          const parsed = parseNumber(text, language);
          onChange(parsed === null ? null : clamp(parsed));
        }}
      />
      {unit && <span className="text-ink-muted shrink-0 text-[15px]">{unit}</span>}
    </div>
  );
}

interface TextFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'date';
  list?: string;
  required?: boolean;
  invalid?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
}

export function TextField({
  id,
  value,
  onChange,
  placeholder,
  type = 'text',
  list,
  required,
  invalid,
  autoFocus,
  autoComplete = 'off',
}: TextFieldProps) {
  return (
    <div className={`${FIELD} ${invalid ? 'ring-coral ring-2' : ''}`}>
      <input
        id={id}
        type={type}
        list={list}
        className={`${INPUT} ${type === 'date' ? 'appearance-none' : ''}`}
        value={value}
        placeholder={placeholder}
        required={required}
        aria-invalid={invalid || undefined}
        autoFocus={autoFocus}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function TextArea({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <textarea
      id={id}
      rows={3}
      className="bg-surface-muted focus-visible:ring-accent placeholder:text-ink-muted/70 w-full rounded-[14px] px-4 py-3 text-[17px] leading-relaxed outline-none focus-visible:ring-2 focus-visible:outline-none"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

// ---------------------------------------------------------------------------
// Checkliste (große Zeilen, Häkchen in Sonne) und Schalterzeile
// ---------------------------------------------------------------------------

export function ChecklistRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="hover:bg-surface-muted/50 flex min-h-14 w-full items-center gap-4 px-5 py-3 text-left"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[16px]">{label}</span>
        {hint && <span className="text-ink-muted block text-[13.5px] leading-snug">{hint}</span>}
      </span>
      <span
        aria-hidden="true"
        className={`press grid size-7 shrink-0 place-items-center rounded-full ${
          checked ? 'bg-sun text-[#0b1b2f]' : 'ring-line ring-2'
        }`}
      >
        {checked && <CheckIcon className="size-4" strokeWidth={2.6} />}
      </span>
    </button>
  );
}

// ---------------------------------------------------------------------------
// Aufklappbarer Abschnitt (Detail-Erfassung)
// ---------------------------------------------------------------------------

export function Disclosure({
  title,
  summary,
  children,
  defaultOpen = false,
}: {
  title: string;
  summary?: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="hover:bg-surface-muted/50 flex min-h-16 w-full items-center gap-4 px-5 py-3 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] font-semibold">{title}</span>
          {summary && (
            <span className="text-ink-muted block truncate text-[13.5px]">{summary}</span>
          )}
        </span>
        <ChevronRightIcon
          className={`text-ink-muted ease-ios size-5 shrink-0 transition-transform duration-(--duration-base) ${
            open ? 'rotate-90' : ''
          }`}
        />
      </button>
      {open && (
        <motion.div
          id={id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: DURATION.base, ease: EASE_IOS }}
          className="divide-line border-line divide-y border-t"
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}
