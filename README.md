# SolarCheck Algarve

App zum fairen Vergleich von Photovoltaik-Angeboten in der Algarve (Web-App/PWA + iOS über Capacitor).

- Projekt-Brief für Claude Code: [`CLAUDE.md`](CLAUDE.md)
- Fachwissen, Preise, Regeln, Anbieter: [`docs/fachwissen-algarve.md`](docs/fachwissen-algarve.md)
- Anleitung & Prompts: [`docs/ANLEITUNG-UND-PROMPTS.md`](docs/ANLEITUNG-UND-PROMPTS.md)
- Änderungen: [`CHANGELOG.md`](CHANGELOG.md)
- Vorschau: https://nrk7k5p9pk-gif.github.io/PWE-Comparison-App/

## Entwicklung

Voraussetzung: Node.js 22 (siehe `.nvmrc`).

| Befehl           | Zweck                          |
| ---------------- | ------------------------------ |
| `npm ci`         | Abhängigkeiten installieren    |
| `npm run dev`    | Entwicklungsserver             |
| `npm test`       | Unit-Tests (Vitest)            |
| `npm run lint`   | ESLint                         |
| `npm run format` | Prettier                       |
| `npm run build`  | Produktions-Build nach `dist/` |

## Struktur

```
src/
  brand/       App-Icon, Start-Animation, Startbilder (eine gemeinsame Quelle)
  data/        Datenmodell, Standardwerte, Beispiel-Angebote, Anbieter-Vorschläge
  engine/      reine Rechen-Logik + Tests (assumptions.ts = alle Standardwerte mit Quellen)
  features/    Seiten: home, profile, offers, compare, knowledge, settings
  components/  wiederverwendbare UI (AppShell mit Seitenleiste/Tab-Leiste)
  i18n/        en.json, de.json, pt.json
  store/       Einstellungen (localStorage) und Daten (IndexedDB)
  lib/         Formatierung, Animations-Tokens (motion.ts), Hilfsfunktionen
scripts/       generate-brand-assets.ts
```

- Marktpreise ohne Programmieren bearbeiten: [`docs/MARKTPREISE-BEARBEITEN.md`](docs/MARKTPREISE-BEARBEITEN.md)
- Übergabe an andere KI oder Entwickler (Englisch): [`HANDOVER.md`](HANDOVER.md)
