import { useEffect, useMemo } from 'react';
import { normalizeOffer } from '../../data/defaults';
import type { Offer } from '../../data/types';

/**
 * Entwürfe für Angebote, die gerade eingetragen oder bearbeitet werden.
 * Sie überstehen Neuladen, App-Updates und das Schließen der App, bis gespeichert oder
 * abgebrochen wird. Liegen nur auf diesem Gerät (localStorage), wie alle anderen Daten.
 */
export interface OfferDraft {
  offer: Offer;
  /** Schritt im Assistenten (nur bei neuen Angeboten). */
  step: number;
  /** Beim Bearbeiten: Stand des Angebots, auf dem der Entwurf beruht. */
  baseUpdatedAt: string | null;
}

const PREFIX = 'solarcheck-draft:';

/** `new` für ein neues Angebot, sonst die Id des bearbeiteten Angebots. */
export type DraftKey = 'new' | (string & {});

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadDraft(key: DraftKey): OfferDraft | null {
  try {
    const raw = storage()?.getItem(PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OfferDraft>;
    if (!parsed.offer || typeof parsed.offer.id !== 'string') return null;
    return {
      offer: normalizeOffer(parsed.offer),
      step: typeof parsed.step === 'number' ? parsed.step : 0,
      baseUpdatedAt: parsed.baseUpdatedAt ?? null,
    };
  } catch {
    return null;
  }
}

export function saveDraft(key: DraftKey, draft: OfferDraft): void {
  try {
    storage()?.setItem(PREFIX + key, JSON.stringify(draft));
  } catch {
    // Speicher voll oder gesperrt (z. B. privates Surfen) – dann eben ohne Entwurf.
  }
}

export function clearDraft(key: DraftKey): void {
  try {
    storage()?.removeItem(PREFIX + key);
  } catch {
    // siehe oben
  }
}

/** Entwurf zum Bearbeiten nur nehmen, wenn das Angebot seitdem nicht anderswo geändert wurde. */
export function editDraftFor(offer: Offer): OfferDraft | null {
  const draft = loadDraft(offer.id);
  if (!draft) return null;
  if (draft.baseUpdatedAt !== offer.updatedAt) {
    clearDraft(offer.id);
    return null;
  }
  return draft;
}

/**
 * Speichert den Entwurf bei jeder Änderung; ist alles wieder wie am Anfang, wird er gelöscht.
 */
export function useDraftAutosave(
  key: DraftKey,
  pristine: Offer,
  offer: Offer,
  step: number,
  baseUpdatedAt: string | null,
): void {
  const pristineJson = useMemo(() => JSON.stringify(pristine), [pristine]);
  useEffect(() => {
    if (JSON.stringify(offer) === pristineJson && step === 0) clearDraft(key);
    else saveDraft(key, { offer, step, baseUpdatedAt });
  }, [key, offer, step, baseUpdatedAt, pristineJson]);
}
