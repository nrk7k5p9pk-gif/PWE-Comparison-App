# Changelog

Alle wichtigen Änderungen an SolarCheck Algarve. Format angelehnt an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/).

## [0.1.0] – 2026-11-28 · Phase 1: Fundament

### Neu

- Projekt-Setup: Vite, React 19, TypeScript (strict), Tailwind CSS 4, ESLint, Prettier, Vitest.
- Rechen-Engine in `src/engine/` (reine Funktionen, ohne UI):
  - IVA: Netto/Brutto-Umrechnung (intern immer brutto).
  - Anlagengröße (kWp), €/kWp gesamt und ohne Speicheranteil, €/kWh nutzbarer Speicher,
    Schätzung des Speicherpreises aus Listenpreisen.
  - Erwartete Jahresproduktion (Ausrichtung, Verschattung, Degradation).
  - Eigenverbrauchsmodell: direkt, über Speicher, Einspeisung, Autarkie.
  - Wirtschaftlichkeit: Ersparnis, Einspeiseerlös, Amortisation, Gewinn nach 20/25 Jahren,
    Kapitalwert, Stromgestehungskosten (LCOE).
  - `assumptions.ts` mit allen Standardwerten aus `docs/fachwissen-algarve.md` und Quellenangaben;
    Annahmen ohne Quelle sind mit `TODO: Quelle prüfen` markiert.
- Unit-Tests für die gesamte Rechen-Logik, u. a. der IVA-Fall aus dem Fachwissen
  (14.800 € zzgl. 23 % = 18.204 €).
- App-Hülle mit Navigation: Seitenleiste auf dem iPad (ab 700 px, im Hochformat einklappbar,
  ab 1100 px fest), Tab-Leiste auf dem Handy und in schmalem Split View.
- Mehrsprachig: Englisch (Standard), Deutsch, Portugiesisch; Zahlen- und Datumsformat je Sprache.
- Hell-/Dunkelmodus (automatisch oder fest wählbar).
- PWA: installierbar über „Zum Home-Bildschirm“, funktioniert offline; App-Icon.
- GitHub-Actions-Workflow `pages.yml`: prüft jeden Pull Request und veröffentlicht `main`
  auf GitHub Pages.
