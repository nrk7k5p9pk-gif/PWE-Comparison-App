import { create } from 'zustand';
import type { StateStorage } from 'zustand/middleware';
import { createJSONStorage, persist } from 'zustand/middleware';
import { defaultProfile, newId, normalizeOffer } from '../data/defaults';
import { DEMO_IDS, demoOffers } from '../data/demoOffers';
import type { CalcOverrides } from '../data/evaluate';
import { EMPTY_OVERRIDES, mergeCalc } from '../data/evaluate';
import type { HouseholdProfile, Offer } from '../data/types';
import { useMemo } from 'react';
import { createIdbStorage } from './idbStorage';

/** Höchstens so viele Angebote stehen im Vergleich nebeneinander (CLAUDE.md 4.4). */
export const MAX_COMPARE = 5;

interface DataState {
  profile: HouseholdProfile;
  offers: Offer[];
  /** IDs der Angebote im Vergleich; `null` = automatisch die ersten fünf. */
  compareIds: string[] | null;
  /** Eigene Annahmen, Schwellen und Gewichte aus dem Experten-Modus. */
  calc: CalcOverrides;
  /** true, sobald die Daten aus IndexedDB geladen sind. */
  hydrated: boolean;

  updateProfile: (patch: Partial<HouseholdProfile>) => void;
  saveOffer: (offer: Offer) => void;
  deleteOffer: (id: string) => void;
  /** Kopie eines Angebots (z. B. eines Beispiels zum Bearbeiten); gibt die neue ID zurück. */
  duplicateOffer: (id: string) => string | null;
  loadDemoOffers: () => void;
  removeDemoOffers: () => void;
  setCompareIds: (ids: string[] | null) => void;
  /** Setzt einen eigenen Wert (`undefined` = zurück zum Standard). */
  setCalc: <G extends keyof CalcOverrides>(
    group: G,
    key: keyof CalcOverrides[G],
    value: number | undefined,
  ) => void;
  resetCalc: () => void;
  /** Ersetzt alle Daten (Import). */
  replaceAll: (data: {
    profile: HouseholdProfile;
    offers: Offer[];
    compareIds: string[] | null;
    calc: CalcOverrides;
  }) => void;
}

export const DATA_STORAGE_KEY = 'solarcheck-data';

/** true, sobald die gespeicherten Daten geladen sind. */
let loaded = false;

/**
 * Schreibt erst, wenn die gespeicherten Daten geladen sind. Sonst könnte ein Tipp in den ersten
 * Millisekunden nach dem Neuladen den leeren Anfangszustand über die echten Daten speichern.
 */
function guardedStorage(): StateStorage {
  const base = createIdbStorage();
  return {
    getItem: (name) => base.getItem(name),
    setItem: (name, value) => (loaded ? base.setItem(name, value) : undefined),
    removeItem: (name) => base.removeItem(name),
  };
}

export const useData = create<DataState>()(
  persist(
    (set, get) => ({
      profile: defaultProfile(),
      offers: [],
      compareIds: null,
      calc: EMPTY_OVERRIDES,
      hydrated: false,

      updateProfile: (patch) =>
        set((s) => ({
          profile: { ...s.profile, ...patch, updatedAt: new Date().toISOString() },
        })),

      saveOffer: (offer) =>
        set((s) => {
          const stamped = { ...offer, updatedAt: new Date().toISOString() };
          const exists = s.offers.some((o) => o.id === offer.id);
          return {
            offers: exists
              ? s.offers.map((o) => (o.id === offer.id ? stamped : o))
              : [...s.offers, stamped],
          };
        }),

      deleteOffer: (id) =>
        set((s) => ({
          offers: s.offers.filter((o) => o.id !== id),
          compareIds: s.compareIds?.filter((c) => c !== id) ?? null,
        })),

      duplicateOffer: (id) => {
        const source = get().offers.find((o) => o.id === id);
        if (!source) return null;
        const now = new Date().toISOString();
        const copy = {
          ...structuredClone(source),
          id: newId(),
          isDemo: false,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ offers: [...s.offers, copy] }));
        return copy.id;
      },

      // Nur noch für Tests: die App selbst bietet keine Beispiel-Angebote mehr an.
      loadDemoOffers: () =>
        set((s) => {
          const existing = new Set(s.offers.map((o) => o.id));
          return { offers: [...s.offers, ...demoOffers().filter((d) => !existing.has(d.id))] };
        }),

      removeDemoOffers: () =>
        set((s) => {
          const demo = new Set<string>(DEMO_IDS);
          return {
            offers: s.offers.filter((o) => !o.isDemo),
            compareIds: s.compareIds?.filter((c) => !demo.has(c)) ?? null,
          };
        }),

      setCompareIds: (compareIds) => set({ compareIds }),

      setCalc: (group, key, value) =>
        set((s) => ({ calc: { ...s.calc, [group]: { ...s.calc[group], [key]: value } } })),

      resetCalc: () => set({ calc: EMPTY_OVERRIDES }),

      replaceAll: ({ profile, offers, compareIds, calc }) =>
        set({
          profile: { ...defaultProfile(), ...profile },
          offers: offers.map(normalizeOffer),
          compareIds,
          calc: { ...EMPTY_OVERRIDES, ...calc },
        }),
    }),
    {
      name: DATA_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(guardedStorage),
      partialize: ({ profile, offers, compareIds, calc }) => ({
        profile,
        offers,
        compareIds,
        calc,
      }),
      // Fehlende Felder (neuere App-Version) mit Standardwerten auffüllen.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<DataState>;
        return {
          ...current,
          ...p,
          profile: { ...defaultProfile(), ...p.profile },
          // Beispiel-Angebote aus älteren Versionen entfernen – die App zeigt nur echte Preise.
          offers: (p.offers ?? []).filter((o) => !o.isDemo).map(normalizeOffer),
          compareIds:
            p.compareIds?.filter((id) => !(DEMO_IDS as readonly string[]).includes(id)) ?? null,
          calc: { ...EMPTY_OVERRIDES, ...p.calc },
        };
      },
      // Mikrotask: beim synchronen Laden (Speicher im Arbeitsspeicher) existiert useData sonst noch nicht.
      onRehydrateStorage: () => () => {
        loaded = true;
        queueMicrotask(() => useData.setState({ hydrated: true }));
      },
    },
  ),
);

/** Ausgewählte Angebote für den Vergleich (max. 5, in Listenreihenfolge). */
export function selectCompareOffers(offers: Offer[], compareIds: string[] | null): Offer[] {
  if (compareIds === null) return offers.slice(0, MAX_COMPARE);
  const chosen = new Set(compareIds);
  return offers.filter((o) => chosen.has(o.id)).slice(0, MAX_COMPARE);
}

/** Aktuelle Rechengrundlagen (Standard + eigene Werte). */
export function useCalcSettings() {
  const calc = useData((s) => s.calc);
  return useMemo(() => mergeCalc(calc), [calc]);
}
