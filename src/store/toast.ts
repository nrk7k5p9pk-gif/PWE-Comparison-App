import { create } from 'zustand';

interface ToastState {
  message: string | null;
  /** Zählt hoch, damit dieselbe Meldung zweimal hintereinander neu erscheint. */
  key: number;
  show: (message: string) => void;
  hide: () => void;
}

/** Kurze Bestätigung („Angebot gespeichert“) – von überall aufrufbar. */
export const useToast = create<ToastState>((set) => ({
  message: null,
  key: 0,
  show: (message) => set((s) => ({ message, key: s.key + 1 })),
  hide: () => set({ message: null }),
}));
