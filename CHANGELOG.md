# Changelog

Alle wichtigen Änderungen an SolarCheck Algarve. Format angelehnt an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/).

## [0.12.0] – 2026-12-02 · Android-App

### Neu

- **Android-App:** Dieselbe App als installierbare Android-App (Capacitor 8, Android 16 / API 36).
  GitHub baut sie über „Android-App bauen“: `SolarCheck-play.aab` für Google Play und
  `SolarCheck.apk` zum Ausprobieren. Den Upload-Schlüssel erzeugt einmalig „Android-Schlüssel
  erstellen“. Schritt-für-Schritt-Anleitung in `docs/ANDROID-VEROEFFENTLICHEN.md`.
- **Store-Eintrag vorbereitet:** App-Symbol, Titelbild, vier Handy-Screenshots sowie Texte und
  Antworten für die Play Console auf Englisch, Deutsch und Portugiesisch (`store/`).
- **In der Android-App funktionieren:** Bericht drucken bzw. als PDF sichern, Datensicherung über
  das Teilen-Menü, Anhänge mit einer passenden App öffnen, die Zurück-Taste führt innerhalb der
  App zurück. Startbild und Icon im Sonnen-Design (auch als einfarbiges Icon für Android 13+).

### Geändert

- **Datenschutz:** Hinweis zur Android-App aus Google Play ergänzt (EN/DE/PT).

## [0.11.0] – 2026-12-02 · Kurze Einführung

### Neu

- **Kurze Einführung beim ersten Start:** Nach der Sonnen-Animation erklären drei kurze Schritte,
  wie man vergleicht: Haushalt beschreiben, Angebote auswählen („Vergleichen“ antippen), Ergebnis
  lesen. Am Ende führt „Haushalt beschreiben“ direkt los; „Überspringen“ oder Escape schließt.
  Erscheint nur einmal und lässt sich unter „Mehr → Kurze Einführung“ jederzeit wieder öffnen.

## [0.10.0] – 2026-12-02 · Vergleich fürs Handy

### Geändert

- **Vergleich kürzer:** Oben steht der Gewinner mit drei Zahlen (Preis inkl. IVA, Amortisation,
  Gewinn nach 25 Jahren) und einem Satz. Begründung und Hinweise zu den anderen Angeboten öffnet
  „Begründung und N Hinweise“.
- **Nur das Wichtigste nebeneinander:** Bewertung, Hinweise, Preis, Größe, Amortisation und Gewinn;
  alle weiteren Kennzahlen mit „Alle Kennzahlen“. Diagramme sind zugeklappt und laden erst beim
  Öffnen.
- **Handy:** Über den Wischkarten stehen Reiter mit Firmenkürzel und Namen (z. B. „EDP, 2,7 kWp“)
  statt kleiner Punkte; Antippen springt zur Karte, beim Wischen wandert der Reiter mit. Die
  Auswahl „Im Vergleich“ scrollt seitlich statt drei Zeilen zu belegen.
- **Bestätigungen:** „Angebot gespeichert“ bzw. „Angebot gelöscht“ erscheint kurz über der
  Tab-Leiste.
- Kürzere Beschreibung bei den Firmenpreisen; der Hinweis zur Besichtigung steht im Kleingedruckten.

## [0.9.0] – 2026-12-02 · Firmen und Preise auf einen Blick

### Geändert

- **Firmenname zuerst:** Jede Paketzeile beginnt mit dem Namen der Firma und einem runden
  Kürzel in eigener Farbe (keine echten Logos). Sichtbar sind nur Preis, Größe und
  Amortisation; Module, Wechselrichter, Garantie, Preis pro kWp und Website unter „Details“.
- **Filter und Sortierung:** Über der Liste „Alle“, je Firma, „Passt zu meinem Haus“ (und „Mit
  Speicher“, sobald es solche Pakete gibt); sortieren nach Gewinn, Preis oder Amortisation.
  „Am besten für deinen Haushalt“ bleibt immer beim Paket mit dem höchsten Gewinn.
- **Bedarf kompakt:** „Was dein Haus braucht“ ist jetzt eine Zeile (etwa 4,4 kWp, üblicher
  Preis); Erklärung und Preisskala unter „Mehr dazu“. Die Pakete stehen dadurch auf dem Handy
  deutlich weiter oben.
- Firmen mit „Preis auf Anfrage“ zeigen ebenfalls ein Kürzel.

## [0.8.0] – 2026-11-30 · Einfacher und rechtlich vorbereitet

### Geändert (einfacher)

- **Nur noch vier Menüpunkte:** Start, Angebote, Vergleich, Mehr. Haushalt erreicht man über
  Start, Wissen, Einstellungen und Rechtliches über „Mehr“. Das Zahnrad oben auf dem Handy entfällt.
- **Haushalt:** Nur noch vier Fragen offen (Verbrauch, wann du Strom brauchst, Dachrichtung,
  Meeresnähe). Strompreis, Tarif, Schatten, Dachneigung und Pläne sind aufklappbar und zeigen
  den aktuellen Wert schon zugeklappt.
- **Neues Angebot:** Ein kurzes Formular statt Assistent mit fünf Schritten. Oben das Wichtigste
  (Firma, Preis, IVA, Module, Speicher), Datum, Zahlung, Garantien usw. aufklappbar.
- **Firmenpreise:** Erst die drei besten Pakete, „Alle 11 Pakete zeigen“ auf Wunsch. Quellen und
  Firmen mit „Preis auf Anfrage“ sind zugeklappt.

### Neu (rechtlich)

- **Rechtliches** unter „Mehr“: Impressum, Datenschutz, Nutzungsbedingungen mit
  Haftungsausschluss und Neutralitätshinweis, Open-Source-Lizenzen – in EN, DE und PT.
- Betreiberangaben in `src/data/betreiber.json` (Anleitung `docs/RECHTLICHES.md`). Bei eigener
  Domain wird ohne vollständige Angaben nicht veröffentlicht.
- Hinweis bei den Firmenpreisen: Niemand kann für eine bessere Platzierung bezahlen; Link zu den
  Nutzungsbedingungen.

## [0.7.4] – 2026-11-30 · Übergabe

### Neu

- **`HANDOVER.md`** (Englisch): Zusammenfassung des ganzen Projekts für eine andere KI oder einen
  Entwickler – Zweck, Code-Übersicht, Rechenlogik, Design-Regeln, Veröffentlichung auf eigener
  Domain, offene Punkte. Dazu `AGENTS.md` als Einstieg für andere KI-Werkzeuge.
- **Eigene Domain:** Der Pfad der App ist jetzt einstellbar (`BASE_PATH`). Für eine Subdomain wie
  `solar.example.pt` reicht die Repository-Variable `BASE_PATH` = `/`; ohne sie bleibt alles wie
  bisher.

## [0.7.3] – 2026-11-29 · Design- und Fach-Durchsicht

### Geändert

- **Lesbarkeit:** Warnungen in Koralle (Hinweise, „abgelaufen“, „IVA unklar“, Fehlermeldungen)
  haben jetzt einen eigenen, dunkleren Textton mit ausreichendem Kontrast (WCAG AA) in hell,
  dunkel und im Druck. Die Kreisfläche der Koralle bleibt unverändert.
- **Tippziele:** Die ⓘ-Knöpfe sind jetzt 44 × 44 px groß (vorher 40 px), kurze Textknöpfe wie
  „Print“ mindestens 44 px breit.
- **Keine abgeschnittenen Namen mehr:** Lange Paketnamen unter „Meine Angebote“ und im Vergleich
  brechen jetzt sauber um, statt mit „…“ zu enden. Ortsnamen bei den Installateuren werden nicht
  mehr getrennt.
- **Handy:** Kopf des Vergleichsberichts bricht ordentlich um („SolarCheck“ wird nicht mehr
  gestaucht), die Knöpfe in der Vergleichsleiste der Firmenpreise bleiben einzeilig.
- **Screenreader und Tastatur:** Der Fortschritt im Assistenten hat einen Namen, die Vergleichs-
  karten auf dem Handy sind als Abschnitte mit Überschrift und Begriffsliste aufgebaut, breite
  Tabellen (Vergleich, Bericht) lassen sich mit der Tastatur scrollen.
- **Schneller Start:** Die Startseite lädt zuerst, die übrigen Seiten im Hintergrund. Das
  Hauptpaket ist dadurch 137 kB kleiner (gzip 240 → 206 kB).
- Farbwechsel-Übergänge an zwei Stellen entfernt (nur `transform`/`opacity` werden animiert).

## [0.7.2] – 2026-11-29 · Ruhiges Scrollen auf dem iPad

### Geändert

- Ab iPad-Breite ist die App ein fester Rahmen: Die Seitenleiste steht still, nur der Inhalt
  scrollt. Vorher bewegte sich beim Scrollen das ganze Bild mit (Safari-Leisten blendeten ein und
  aus, die Seite federte nach, die Seitenleiste ruckelte). Auf dem Handy bleibt alles wie gewohnt.
- Beim Seitenwechsel beginnt der Inhalt wieder oben.

## [0.7.1] – 2026-11-29 · Nichts geht mehr verloren

### Geändert

- **Angefangene Angebote bleiben erhalten:** Neuladen, App-Update oder Schließen der App löschen
  das Eingetippte nicht mehr. Beim nächsten Öffnen steht „Dein angefangener Entwurf ist wieder
  da.“ mit „Neu beginnen“. Gilt für neue Angebote (samt Schritt im Assistenten) und fürs Bearbeiten.
- **Gespeicherte Daten sind besser geschützt:** Die App speichert erst, wenn die alten Daten
  geladen sind (vorher konnte ein schneller Tipp direkt nach dem Neuladen die Auswahl
  überschreiben), und bittet den Browser, die Daten nicht von selbst zu löschen.
- Haushalt und Firmenpreise warten kurz, bis die gespeicherten Werte da sind, statt kurz die
  Standardwerte zu zeigen.
- Vergleichsleiste bei den Firmenpreisen: neuer Knopf „Auswahl leeren“.

## [0.7.0] – 2026-11-29 · Echte Firmenpreise statt Beispiele

### Geändert

- **Keine Beispiel-Angebote mehr.** Die App zeigt nur echte, veröffentlichte Firmenpreise und
  Angebote, die du selbst bekommen hast. Alte Beispiele werden beim Start automatisch entfernt.
- **„Angebote“ öffnet jetzt die Firmenpreise.** Eigene Angebote liegen unter „Meine Angebote“.
- **Firmenpakete direkt vergleichen:** Ein Tipp auf „Vergleichen“ nimmt ein Paket in den Vergleich
  auf, ein zweiter nimmt es wieder heraus. Eine Leiste unten zeigt, wie viele ausgewählt sind, und
  führt zum Vergleich. Übernommene Pakete tragen den Namen des Pakets und die Marke „Firmenpreis“.
- Startseite, Haushalt und leere Zustände führen zu den Firmenpreisen.
- Die installierte App holt sich neue Versionen selbst: beim Start, beim Zurückwechseln in die
  App und stündlich. Vorher blieb auf dem iPad oft die alte Version stehen.

## [0.6.0] – 2026-11-29 · Marktpreise & Landwirtschaft

### Neu

- **Marktpreise** (Angebote → Marktpreise): veröffentlichte Richtpreise von Goldenergy (6 Pakete),
  EDP (2 Beispielangebote) und SotySolar (3 „ab“-Preise), jeweils mit Quelle, Stand-Datum,
  Preisbasis und IVA-Angabe. Für den eigenen Haushalt durchgerechnet (€/kWp, Amortisation),
  sortiert nach dem Gewinn über 25 Jahre; das beste Paket ist markiert.
- **„Was dein Haus braucht“:** Anlagengröße für den Jahresverbrauch, üblicher Preisrahmen, Speicher-
  Aufpreis und eine €/kWp-Skala, auf der jedes Paket im Marktrahmen liegt.
- **Übernehmen:** Pakete mit genauer Größe mit einem Tipp in die eigenen Angebote übernehmen
  (mit Quellenhinweis) – danach wie jedes Angebot bewerten und vergleichen.
- **Preis auf Anfrage:** Installateure in der Algarve sowie Galp und Iberdrola mit Link.
- **Wissen: „Solar für Landwirtschaft“** – IFAP-Zuschuss AAC 04/2026, LEADER-Aufrufe der Algarve,
  größere Anlagen, Solarpumpen.
- Umschalter „Meine Angebote / Marktpreise“ mit gleitender Markierung.
- Fachwissen Abschnitte 14 (Richtpreise) und 15 (Landwirtschaft); Prompt für die monatliche
  Aktualisierung.
- **Marktpreise ohne Programmieren pflegen:** alle Pakete in `src/data/marktpreise.json` mit
  deutschen Feldnamen; jede Änderung wird automatisch geprüft (verständliche Fehlermeldungen, bei
  Fehlern bleibt die alte Version online). Anleitung: `docs/MARKTPREISE-BEARBEITEN.md`.

## [0.5.0] – 2026-11-28 · Phase 3: Profi-Funktionen & Vertrauen

### Neu

- **Gesamtbewertung 0–100 (4.4):** sechs Kategorien (Preis/Leistung, Wirtschaftlichkeit,
  Komponenten, Garantien, Leistungsumfang, Passung), gewichteter Durchschnitt, Abzug je
  Warnsignal. Als Ring, der sich füllt; die Farbe wandert von Grau zur Ampel. Ampel-Tokens
  `--sc-good/-warn/-bad` für hell und dunkel, Kontrast WCAG AA per Test geprüft.
- **Warnsignale (4.5):** 13 Regeln in `src/engine/redFlags.ts` mit Tests (IVA unklar, abgelaufen,
  Ertragsangabe zu hoch, Preis außerhalb des Marktkorridors, hohe Anzahlung, DGEG/Telecontagem
  fehlen, kurze Garantien, Salzluft ohne IEC 61701, zu großer Speicher). Ruhige Hinweise in
  Koralle mit einem einzigen sanften Pulse.
- **Vergleich:** Gewinner-Fläche mit einmaligem Sun-Burst und Klartext-Fazit – warum ein Angebot
  vorne liegt, ob ein anderes rein rechnerisch mehr bringt und worauf man bei den anderen achten
  muss. Bewertung und Hinweise auch in Tabelle, Karten und Angebotsliste.
- **Experten-Modus:** alle Annahmen, Schwellen und Gewichte sichtbar und editierbar (mit
  Standardwert, Herkunft „Fachwissen“/„Annahme“ und Zurücksetzen) sowie alle Formeln in einfacher
  Sprache; zusätzliche Kennzahlen (Kapitalwert, Eigenverbrauchsquote …).
- **Wissen & Hilfe (4.6):** sechs Themen mit Stand-Datum und Quellenlinks, Fragenliste für
  Anbieter (teilen, kopieren, drucken), Anbieter in der Algarve („Orientierung, keine Empfehlung“).
- **Daten (4.7):** JSON-Export und -Import inklusive Anhängen; druckoptimierter Vergleichsbericht
  (A4, Logo, Navy/Sonne, saubere Tabellen, gedruckt immer hell).
- Vollständige Anbieterliste in `src/data/installers.ts`, bekannte Marken in `src/data/components.ts`.

### Behoben

- Der Schalter „Animationen reduzieren“ wurde nach einem Neustart nicht mehr gespeichert.

## [0.4.0] – 2026-11-28 · Phase 2: Kernfunktionen

### Neu

- **Haushaltsprofil (4.1):** Verbrauch (auch aus dem Monatsbetrag schätzbar), Tagesanteil mit
  Voreinstellungen, Strompreis und Tarif, Preis für Überschuss, Dach (Ausrichtung, Neigung,
  Schatten, Küstennähe) und Pläne. Speichert automatisch; Zusammenfassung der Stromkosten.
- **Angebote erfassen (4.2):** Assistent für das erste Angebot (Sonnen-Punkt-Fortschritt,
  seitlich gleitende Schritte) und danach ein Formular mit Schnell-Erfassung und aufklappbaren
  Details: Zahlung, Module, Wechselrichter, Speicher, Leistungsumfang als Checkliste, Garantien,
  Ertragsangabe, Notizen, Foto/PDF als Anhang (bleibt im Gerät).
- **Angebotsliste:** eine Fläche mit Trennlinien, Endpreis inkl. IVA, kWp, Speicher und €/kWp;
  leerer Zustand und Ladeschimmer.
- **Kennzahlen pro Angebot (4.3):** Endpreis, €/kWp, Amortisation, Gewinn nach 20/25 Jahren,
  Produktion, Eigenverbrauch, Einspeisung, Eigenversorgung, Kosten pro kWh Solarstrom – mit
  Count-up und ⓘ-Erklärungen in einfacher Sprache.
- **Vergleich (4.4):** Gewinner-Fläche, Tabelle mit fixierter erster Spalte und hervorgehobenem
  Bestwert (iPad), wischbare Karten (Handy), Gewinn über 25 Jahre als Liniendiagramm und
  Preis pro kWp als Balken in den Markenfarben; Auswahl von 2–5 Angeboten.
- **Drei Beispiel-Angebote** (erfunden, deutlich markiert); eines netto, damit der IVA-Effekt
  sichtbar wird.
- **Lokale Speicherung** in IndexedDB; nichts verlässt das Gerät.
- Startseite: Schritte zeigen den Fortschritt und führen direkt zur passenden Seite.
- Neue Bausteine: Button, Formularfelder mit Einheit, ⓘ-Erklärung, Schieberegler,
  Checkliste, aufklappbare Abschnitte, Kennzahl mit Count-up, Sonnen-Fortschritt, Skeleton.

## [0.3.0] – 2026-11-28 · Design-Upgrade: Markenidentität „Algarve“

### Neu

- **Neues Logo und App-Icon:** Die Sonne geht über dem Atlantik auf, ihre Spiegelung im Wasser ist
  in Solarzellen geteilt – auf einer Kachel in Atlantik-Blau. Icon, Logo und Startbilder neu erzeugt.
- **Neue Start-Animation:** Die Sonne steigt aus dem Meer, Strahlen drehen sich ein, die Zellen der
  Spiegelung leuchten Reihe für Reihe auf, dann erscheint die App-Kachel um das Zeichen herum.
- **Live-Sonnenbogen auf der Startseite:** Der heutige Lauf der Sonne über Lagos, berechnet aus dem
  echten Sonnenstand (`src/lib/sun.ts`, mit Tests). Himmel je nach Tageszeit (Nacht mit Sternen,
  Dämmerung, tiefe Sonne, Tag), Klippen von Ponta da Piedade, Spiegelung als Zellen, Auf- und
  Untergangszeiten. Beim Öffnen wandert die Sonne vom Aufgang bis zu ihrem aktuellen Stand.
- **IVA-Vergleich als Grafik:** Zwei Balken zeigen, warum 14.800 € zzgl. IVA teurer sind als
  17.000 € inkl. IVA.
- **Display-Schrift** Bricolage Grotesque für Überschriften (selbst gehostet, offline verfügbar).

### Geändert

- Seitenleiste in Atlantik-Navy mit leuchtender Sonnen-Markierung; Tab-Leiste auf dem Handy als
  schwebende Navy-Leiste.
- Farbwelt, Flächen, Schatten und Abstände überarbeitet (hell und dunkel).
- „So funktioniert’s“ als zusammenhängende Schrittfolge statt drei gleicher Karten.
- Platzhalter-Seiten mit Logo-Illustration und „Zur Übersicht“.
- Einstellungen und Platzhalter in einer schmaleren, ruhigeren Spalte.

## [0.2.0] – 2026-11-28 · Phase 1.5: Animationen, Start-Animation & Premium-Look

### Neu

- **Start-Animation:** Eine Sonne geht hinter einem Solarmodul auf, die Strahlen drehen sich sanft
  ein, die Zellen leuchten nacheinander warm auf, dann wird die Szene zum App-Icon und blendet in
  die App über (1,65 s). Hell als Morgenlicht, dunkel als Dämmerung. Einmal pro Sitzung; Antippen
  oder eine Taste überspringt sie. Komplett inline SVG + CSS (ca. 7 KB), nur `transform`/`opacity`.
- **Nahtloser Start:** Die erste Szene steht schon im HTML, bevor JavaScript lädt. Passende
  Startbilder (`apple-touch-startup-image`) für 20 iPad-/iPhone-Größen, hoch/quer, hell/dunkel –
  pixelgleich mit der ersten Szene.
- **Neues App-Icon** (Sonne + Modulraster, flach). Icon, Intro und Startbilder entstehen aus einer
  gemeinsamen Quelle (`src/brand/`, `npm run brand`).
- **Animations-Tokens** in `src/lib/motion.ts` (Dauern, iOS-Easing, Feder, Stagger), dieselben Werte
  als CSS-Variablen; ein Test hält beide synchron.
- **Seitenübergänge:** sanftes Überblenden mit 12 px (iPad) bzw. 16 px (Handy) Bewegung in
  Navigationsrichtung, jederzeit unterbrechbar.
- **Gleitende Markierung** in Seitenleiste, Tab-Leiste und Auswahlschaltern (Feder).
- **Press-Effekt** (0,97) auf allen Buttons, Links und Karten; federt beim Loslassen zurück.
- **Startseite:** Karten erscheinen gestaffelt – beim Kaltstart genau dann, wenn das Intro ausblendet.
- **Einstellungen:** Schalter „Animationen reduzieren“. Mit Schalter oder Systemeinstellung
  „Bewegung reduzieren“: kein Sonnenaufgang (nur kurzes Überblenden zum Logo), keine Bewegungen,
  nur Überblendungen.
- Tabellarische Ziffern für alle Zahlen.

### Geändert

- Die Seitenleiste klappt ohne Breiten-Animation ein (nur `transform`/`opacity` werden animiert).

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
