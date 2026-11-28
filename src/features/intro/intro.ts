import { useSyncExternalStore } from 'react';
import { INTRO_REVEAL_AT_MS, SPLASH_ID, SPLASH_SKIP_CLASS } from '../../brand/intro';
import { DURATION_MS } from '../../lib/motion';

/** sessionStorage-Schlüssel: Intro lief in dieser Sitzung schon (auch vom Inline-Skript in index.html gelesen). */
export const INTRO_SESSION_KEY = 'solarcheck-intro-played';

// --- kleiner Zustand: „Intro verdeckt gerade die App“ ---------------------------------------
let active = false;
const listeners = new Set<() => void>();

function setActive(value: boolean) {
  if (active === value) return;
  active = value;
  for (const l of listeners) l();
}

export function isIntroActive(): boolean {
  return active;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** true, solange das Intro die App verdeckt (z. B. um Einblend-Animationen danach zu starten). */
export function useIntroActive(): boolean {
  return useSyncExternalStore(subscribe, isIntroActive, () => false);
}

// --- Steuerung ----------------------------------------------------------------------------------

export interface StartIntroOptions {
  reduced: boolean;
  doc?: Document;
  storage?: Pick<Storage, 'setItem'>;
}

/**
 * Startet das Intro, das als erste Szene bereits im HTML steht (siehe src/brand/intro.ts).
 * - Lief es in dieser Sitzung schon, wird es sofort entfernt.
 * - Antippen, Klicken oder eine Taste überspringen es.
 * - Die App rendert währenddessen darunter weiter; das Intro verzögert nichts.
 * Gibt eine Funktion zurück, die das Intro sofort beendet (für Tests).
 */
export function startIntro({
  reduced,
  doc = document,
  storage = sessionStorage,
}: StartIntroOptions): () => void {
  const el = doc.getElementById(SPLASH_ID);
  if (!el) return () => undefined;

  if (doc.documentElement.classList.contains(SPLASH_SKIP_CLASS)) {
    el.remove();
    return () => undefined;
  }

  try {
    storage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // privater Modus o. Ä. – dann läuft das Intro eben beim nächsten Start erneut
  }

  const win = doc.defaultView ?? window;
  const timers: number[] = [];
  let finished = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    for (const t of timers) win.clearTimeout(t);
    el.removeEventListener('pointerdown', skip);
    win.removeEventListener('keydown', skip);
    el.remove();
    setActive(false);
  };

  function skip() {
    if (finished) return;
    for (const t of timers) win.clearTimeout(t);
    el?.classList.add('is-skipping');
    setActive(false);
    timers.push(win.setTimeout(finish, DURATION_MS.fast + 30));
  }

  setActive(true);
  el.classList.add(reduced ? 'is-reduced' : 'is-playing');
  el.addEventListener('pointerdown', skip);
  win.addEventListener('keydown', skip);

  const total = reduced ? DURATION_MS.introReduced : DURATION_MS.intro;
  const revealAt = reduced ? INTRO_REVEAL_AT_MS.reduced : INTRO_REVEAL_AT_MS.full;
  timers.push(win.setTimeout(() => setActive(false), revealAt));
  timers.push(win.setTimeout(finish, total + 50));

  return finish;
}
