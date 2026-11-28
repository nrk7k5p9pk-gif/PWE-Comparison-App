import { del, get, set } from 'idb-keyval';
import type { StateStorage } from 'zustand/middleware';

/**
 * Speicher für Fachdaten (Haushalt, Angebote): IndexedDB im Gerät (CLAUDE.md 3).
 * Ohne IndexedDB (z. B. Tests, sehr alte Browser) wird nur im Arbeitsspeicher gehalten.
 */
export function createIdbStorage(): StateStorage {
  if (typeof indexedDB === 'undefined') {
    const memory = new Map<string, string>();
    return {
      getItem: (name) => memory.get(name) ?? null,
      setItem: (name, value) => void memory.set(name, value),
      removeItem: (name) => void memory.delete(name),
    };
  }
  return {
    getItem: async (name) => (await get<string>(name)) ?? null,
    setItem: (name, value) => set(name, value),
    removeItem: (name) => del(name),
  };
}
