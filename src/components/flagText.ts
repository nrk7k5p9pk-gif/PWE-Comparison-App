import { useTranslation } from 'react-i18next';
import type { RedFlag } from '../engine';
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
