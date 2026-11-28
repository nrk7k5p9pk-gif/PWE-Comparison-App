import { useTranslation } from 'react-i18next';
import { useFlagText } from '../../components/flagText';
import { LOCALES } from '../../i18n/languages';
import { useFormatters } from '../../lib/useFormatters';
import type { CompareColumn, Verdict } from './compareModel';

export interface VerdictText {
  name: string;
  lead: string;
  strengths: string | null;
  economic: string | null;
  bestFlags: string | null;
  others: { index: number; text: string }[];
}

/** Klartext-Fazit als fertige Sätze – gemeinsam für Gewinner-Fläche und Bericht. */
export function useVerdictText() {
  const { t } = useTranslation();
  const f = useFormatters();
  const flagText = useFlagText();
  const list = (items: string[]) =>
    new Intl.ListFormat(LOCALES[f.language], { style: 'long', type: 'conjunction' }).format(items);
  const nameOf = (c: CompareColumn | undefined) => c?.offer.installer || t('offer.unnamed');

  return (columns: CompareColumn[], verdict: Verdict): VerdictText => {
    const best = columns[verdict.bestIndex];
    const economic = verdict.economicIndex !== null ? columns[verdict.economicIndex] : null;
    return {
      name: nameOf(best),
      lead: t('verdict.lead', { score: verdict.score, count: verdict.gap ?? 0 }),
      strengths:
        verdict.strengths.length > 0
          ? t('verdict.strengths', {
              list: list(verdict.strengths.map((k) => t(`verdict.strength.${k}`))),
            })
          : null,
      economic: economic?.analysis
        ? t('verdict.economic', {
            name: nameOf(economic),
            profit: f.eur(economic.analysis.economics.profitAfter25YearsEur ?? 0),
            count: economic.flags.length,
          })
        : null,
      bestFlags:
        verdict.bestFlags.length > 0
          ? t('verdict.bestFlags', {
              list: list(verdict.bestFlags.map((fl) => flagText(fl, 'short'))),
            })
          : null,
      others: verdict.others.map((o) => ({
        index: o.index,
        text: t('verdict.other', {
          name: nameOf(columns[o.index]),
          list: list(o.flags.map((fl) => flagText(fl, 'short'))),
        }),
      })),
    };
  };
}
