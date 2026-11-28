/**
 * Zentrale Animations-Tokens (CLAUDE.md 5.2). Alle Komponenten nutzen diese Werte –
 * keine Einzelwerte im Code. Dieselben Werte stehen als CSS-Variablen in `src/index.css`
 * (`--duration-*`, `--ease-*`); ein Test stellt sicher, dass beide übereinstimmen.
 *
 * Regeln: nur `transform` und `opacity` animieren, alles unterbrechbar,
 * `prefers-reduced-motion` bzw. der Schalter „Animationen reduzieren“ werden respektiert.
 */
import type { TargetAndTransition, Transition, Variants } from 'motion/react';

/** Dauern in Millisekunden. */
export const DURATION_MS = {
  fast: 150,
  base: 250,
  slow: 400,
  /** Gesamtdauer der Start-Animation (Vorgabe 1.200–1.800 ms). */
  intro: 1650,
  /** Start-Animation bei reduzierter Bewegung: nur Überblenden zum Logo. */
  introReduced: 700,
} as const;

/** Dauern in Sekunden (Motion erwartet Sekunden). */
export const DURATION = {
  fast: DURATION_MS.fast / 1000,
  base: DURATION_MS.base / 1000,
  slow: DURATION_MS.slow / 1000,
} as const;

/** iOS-ähnliche Kurve: schneller Start, sehr weiches Auslaufen. */
export const EASE_IOS: [number, number, number, number] = [0.32, 0.72, 0, 1];
export const EASE_IOS_CSS = 'cubic-bezier(0.32, 0.72, 0, 1)';

/**
 * Leichtes Überschwingen für CSS-Effekte, die „wie eine Feder“ zurückspringen sollen
 * (z. B. Button nach dem Drücken). Für Motion-Komponenten immer `SPRING_UI` verwenden.
 */
export const EASE_SPRING_CSS = 'cubic-bezier(0.34, 1.4, 0.64, 1)';

/** Feder für UI-Elemente (Markierungen, Schalter, Panels). */
export const SPRING_UI = {
  type: 'spring',
  stiffness: 400,
  damping: 32,
} as const satisfies Transition;

/** Verzögerung zwischen gestaffelt erscheinenden Elementen (Vorgabe 30–50 ms). */
export const STAGGER_S = 0.04;

/** Skalierung beim Drücken von Buttons und Karten. */
export const PRESS_SCALE = 0.97;

/** Seitenwechsel: horizontale Bewegung in px (Vorgabe 8–16 px). */
export const PAGE_SHIFT_PX = { phone: 16, tablet: 12 } as const;

/** Assistent: Schritte gleiten seitlich um diese Strecke (px). */
export const WIZARD_SHIFT_PX = 24;

/** Count-up von Kennzahlen: Dauer in Sekunden. */
export const COUNT_UP_S = 0.9;

/** Bewertungsring: Füllen in Sekunden. */
export const RING_FILL_S = 1.1;

/** Warnhinweise: ein einziger sanfter Pulse (Sekunden, Verzögerung je Hinweis). */
export const PULSE_S = 1.2;
export const PULSE_STAGGER_S = 0.12;

/** Leichte Aufwärtsbewegung beim Einblenden von Karten in px. */
export const ITEM_RISE_PX = 8;

// ---------------------------------------------------------------------------
// Fertige Varianten
// ---------------------------------------------------------------------------

/**
 * Baut ein Animationsziel mit eigener Transition.
 * Hintergrund: Motions Typ `TargetAndTransition` kollidiert unter TypeScript 6 mit der
 * CSS-Eigenschaft `transition` aus der DOM-Bibliothek. Zur Laufzeit ist alles korrekt;
 * die Typumwandlung passiert deshalb nur hier an einer Stelle.
 */
function target(values: Record<string, number>, transition?: Transition): TargetAndTransition {
  return { ...values, transition } as unknown as TargetAndTransition;
}

/**
 * Seitenübergang. `custom` = Richtung (+1 vorwärts, −1 zurück) × Verschiebung in px.
 * Die neue Seite gleitet aus der Richtung herein, die alte blendet schnell aus.
 */
export const pageVariants: Variants = {
  enter: (shift: number) => target({ opacity: 0, x: shift }),
  center: target({ opacity: 1, x: 0 }, { duration: DURATION.base, ease: EASE_IOS }),
  exit: (shift: number) =>
    target({ opacity: 0, x: -shift / 2 }, { duration: DURATION.fast, ease: EASE_IOS }),
};

/** Container, dessen Kinder gestaffelt erscheinen. */
export const staggerContainer: Variants = {
  hidden: {},
  show: target({}, { staggerChildren: STAGGER_S }),
};

/** Kind-Element für `staggerContainer`. */
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: ITEM_RISE_PX },
  show: target({ opacity: 1, y: 0 }, { duration: DURATION.slow, ease: EASE_IOS }),
};

/** Assistent: Schritt gleitet aus der Richtung herein (`custom` = +1 weiter, −1 zurück). */
export const stepVariants: Variants = {
  enter: (direction: number) => target({ opacity: 0, x: direction * WIZARD_SHIFT_PX }),
  center: target({ opacity: 1, x: 0 }, { duration: DURATION.slow, ease: EASE_IOS }),
  exit: (direction: number) =>
    target(
      { opacity: 0, x: -direction * WIZARD_SHIFT_PX },
      { duration: DURATION.fast, ease: EASE_IOS },
    ),
};
