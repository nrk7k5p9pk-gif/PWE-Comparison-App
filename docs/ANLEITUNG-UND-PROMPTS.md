# SolarCheck Algarve – Anleitung & Prompts

Für dich, Etienne. Alles geht vom iPad aus. Den Laptop brauchst du nur am Ende, um die iOS-App aufs iPad zu laden. Willst du ganz ohne Laptop arbeiten, nimm die Web-App über „Zum Home-Bildschirm“ (siehe Teil D).

---

## Teil A – Einrichtung (einmalig, ca. 5 Minuten)

### 1.–3. Erledigt ✅
Repo `PWE-Comparison-App` existiert, und `CLAUDE.md`, `docs/fachwissen-algarve.md` sowie diese Anleitung liegen schon darin.

### 4. GitHub Pages einschalten
Im Repo: **Settings → Pages → Source: GitHub Actions**.

### 5. Claude Code verbinden
1. Öffne **claude.ai/code** in Safari oder den Tab **Code** in der Claude-App.
2. Verbinde GitHub und installiere die **Claude GitHub App** für das Repo `PWE-Comparison-App`.
3. Umgebung: **Default** mit Netzwerkzugang **Trusted** (der wird für npm-Pakete gebraucht).
4. Neue Sitzung starten, Repo `PWE-Comparison-App` auswählen.

---

## Teil B – Prompts (der Reihe nach, jeweils in eine neue Sitzung kopieren)

> **Tipp:** Starte für jede Phase eine neue Sitzung. Das spart Usage, und Claude liest `CLAUDE.md` jedes Mal automatisch.
> Nach jeder Phase erstellt Claude einen **Pull Request**. Öffne ihn auf GitHub und tippe auf **Merge pull request**. 1–3 Minuten später ist die Vorschau aktualisiert unter:
> `https://nrk7k5p9pk-gif.github.io/PWE-Comparison-App/`

### Phase 1 – Fundament
```
Lies CLAUDE.md vollständig und danach docs/fachwissen-algarve.md.

Setze dann Phase 1 aus CLAUDE.md um:
- Projekt-Setup (Vite, React, TypeScript strict, Tailwind, ESLint, Prettier, Vitest, i18n EN/DE/PT, PWA)
- src/engine/ mit den Rechenfunktionen aus Abschnitt 4.3 und src/engine/assumptions.ts mit allen Standardwerten aus dem Fachwissen (mit Quellenkommentar, Annahmen als TODO markiert)
- Unit-Tests, darunter der IVA-Testfall aus dem Fachwissen (14.800 € zzgl. 23 % = 18.204 €)
- GitHub-Actions-Workflow pages.yml für GitHub Pages (Repo-Name als base)
- leere App-Hülle mit Navigation (iPad: Seitenleiste, Handy: Tab-Leiste) und Dark Mode

Arbeite in kleinen Schritten, halte Tests und Build grün und erstelle am Ende einen Pull Request.
Erkläre mir zum Schluss in einfachem Deutsch, was ich jetzt in der Vorschau sehen kann und was ich auf GitHub tun muss.
```

### Phase 1.5 – Animationen, Start-Animation & Premium-Look
```
Lies CLAUDE.md, besonders die Abschnitte 5.2 und 5.3.
Setze das Motion-Design für alles um, was es schon gibt:
- src/lib/motion.ts mit den Animations-Tokens
- die Sonnen-Start-Animation (Intro) als inline SVG, mit nahtlosem Übergang vom statischen Startbild, Antippen zum Überspringen, hell/dunkel und prefers-reduced-motion
- passendes apple-touch-startup-image für die PWA, das exakt der ersten Szene entspricht
- Seitenübergänge, gleitende Markierung in Seitenleiste/Tab-Leiste, Press-Effekt auf Buttons, gestaffeltes Einblenden der Karten auf dem Startbildschirm
- Schalter „Animationen reduzieren“ in den Einstellungen
- neues App-Icon (Sonne + Modulraster) für PWA
Prüfe die Animationen per Playwright-Screenshots bzw. Frames in den iPad-Testbreiten (hoch/quer) und am Handy, in hell und dunkel.
Halte Tests und Build grün, erstelle einen Pull Request und erkläre mir, worauf ich in der Vorschau achten soll.
```

### Phase 2 – Kernfunktionen
```
Lies CLAUDE.md und docs/fachwissen-algarve.md.
Setze Phase 2 um: Haushaltsprofil (4.1), Angebot erfassen (4.2) mit Schnell- und Detail-Erfassung, Kennzahlen pro Angebot (4.3) und Vergleichsansicht (4.4) mit Tabelle (iPad) und wischbaren Karten (Handy) sowie Cashflow-Diagramm.
Lege drei realistische Demo-Angebote an, die klar als Beispiel markiert sind. Eines davon soll ohne IVA angegeben sein, damit der IVA-Effekt sichtbar wird.
Achte besonders auf eine einfache, schöne Bedienung: ein Schritt-für-Schritt-Assistent beim ersten Angebot und große Touch-Flächen.
Tests und Build grün halten, am Ende Pull Request erstellen und mir erklären, was ich testen soll.
```

### Phase 3 – Profi-Funktionen & Vertrauen
```
Lies CLAUDE.md und docs/fachwissen-algarve.md.
Setze Phase 3 um: Gesamtbewertung 0–100 mit einstellbaren Gewichten, Red Flags (4.5) als eigene Regeln mit Tests, Experten-Modus (alle Annahmen und Formeln sichtbar und editierbar), Wissen-Seiten (4.6) mit „Stand“-Datum und Quellenlinks, Fragenliste für Anbieter, Anbieterliste aus Abschnitt 11 in src/data/installers.ts mit dem Hinweis „Orientierung, keine Empfehlung“, JSON-Export und -Import sowie eine druckoptimierte Berichtsseite.
Das Klartext-Fazit im Vergleich soll konkret begründen, welches Angebot vorne liegt und warum.
Tests und Build grün halten, Pull Request erstellen, Zusammenfassung in einfachem Deutsch.
```

### Phase 4 – iOS-App
```
Lies CLAUDE.md.
Setze Phase 4 um: Capacitor für iOS einrichten (Bundle-ID pt.solarcheck.algarve, Name SolarCheck), App-Icon und Splashscreen erzeugen, Safe Areas prüfen und einen GitHub-Actions-Workflow ios.yml anlegen (nur manuell auslösbar, macOS-Runner), der eine unsignierte SolarCheck.ipa baut und als Artefakt hochlädt, genau wie in Abschnitt 7 beschrieben.
Ich habe keinen Mac und arbeite nur vom iPad aus. Erkläre mir danach Schritt für Schritt, wie ich den Workflow auf GitHub starte und die IPA herunterlade.
Pull Request erstellen.
```

### Phase 5 – Feinschliff
```
Lies CLAUDE.md.
Phase 5: Geh die ganze App kritisch durch wie ein erfahrener UX-Designer und ein Solar-Fachmann.
Verbessere Design, Texte (EN/DE/PT), Barrierefreiheit und Performance.
Prüfe alle Berechnungen noch einmal gegen docs/fachwissen-algarve.md und liste mir alle Werte auf, die noch als Annahme oder TODO markiert sind.
Pull Request erstellen.
```

### Wenn etwas schiefgeht
```
Der GitHub-Actions-Workflow „<Name>“ ist fehlgeschlagen. Hier ist die Fehlermeldung aus dem Log:
<Fehlertext hier einfügen>
Finde die Ursache, behebe sie und erstelle einen Pull Request.
```
(Den Fehlertext findest du auf GitHub unter **Actions**: fehlgeschlagenen Lauf antippen, roten Schritt antippen, Text kopieren. Ein Screenshot geht auch.)

### Wenn du echte Angebote von deinem Freund bekommst
```
Ich habe echte Angebote bekommen (Daten unten). Prüfe, ob die App alle Felder abbilden kann, die in diesen Angeboten vorkommen, und ergänze fehlende Felder.
Speichere die Angebote NICHT im Code, sondern erkläre mir, wie ich sie in der App eingebe.
<Eckdaten der Angebote hier einfügen>
```

---

## Teil C – iOS-App aufs iPad laden (Sideloading)

1. Auf GitHub: **Actions → iOS Build → Run workflow**. Ein Lauf dauert ein paar Minuten.
2. Wenn er fertig ist (grüner Haken), lade unten unter **Artifacts** die Datei `SolarCheck` herunter und entpacke sie. Darin liegt `SolarCheck.ipa`.
3. **Am Laptop (Windows oder Mac):** Installiere **Sideloadly** (kostenlos). Verbinde das iPad per USB, ziehe die IPA ins Fenster, gib deine Apple-ID ein und tippe auf **Start**.
4. Auf dem iPad: **Einstellungen → Allgemein → VPN & Geräteverwaltung → deine Apple-ID → Vertrauen**.

Wichtige Einschränkungen mit einer kostenlosen Apple-ID:
- Die App läuft **7 Tage** und muss dann neu signiert werden. Wiederhole dafür einfach Schritt 3 mit derselben IPA. Deine Daten bleiben erhalten, solange du die App nicht löschst.
- Es sind höchstens **3 selbst installierte Apps** gleichzeitig möglich.
- **Alternative SideStore:** Nach einer einmaligen Einrichtung mit dem Computer kannst du die 7 Tage direkt auf dem iPad verlängern.
- Mit einem bezahlten Apple-Entwicklerkonto (ca. 99 $/Jahr) gilt die Signatur ein Jahr, und du kannst die App auch über TestFlight an deinen Freund geben.

## Teil D – Ohne Laptop: Web-App als „App“

1. Öffne die Vorschau-Adresse in **Safari**.
2. Teilen-Symbol → **Zum Home-Bildschirm**.
3. Die App liegt jetzt wie eine normale App auf dem Home-Bildschirm und funktioniert auch offline.

Das ist für deinen Freund der einfachste Weg: Du schickst ihm nur den Link.

---

## Usage-Spartipps
- Pro Phase eine neue Sitzung, und die Phasen-Prompts oben komplett verwenden statt vieler kleiner Nachrichten.
- Sammle Änderungswünsche und schicke sie gebündelt in einer Nachricht.
- Wenn Claude in einer Sitzung lange arbeitet: nicht unterbrechen, sondern das Ergebnis abwarten und dann gesammelt Feedback geben.
