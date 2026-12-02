# SolarCheck Algarve – Projekt-Brief für Claude Code

> Diese Datei liest Claude Code automatisch zu Beginn jeder Sitzung.
> Übergabe-Zusammenfassung auf Englisch (für andere KIs/Entwickler): `HANDOVER.md`.
> Fachwissen (Preise, Regeln, Anbieter, Quellen) steht in `docs/fachwissen-algarve.md`. **Lies diese Datei, bevor du Berechnungen, Texte oder Anbieterdaten anfasst.**

## 1. Ziel

Eine App, mit der Hausbesitzer in der **Algarve (Portugal)** Angebote für Photovoltaik-Anlagen (mit/ohne Batteriespeicher) **fair und nachvollziehbar vergleichen** können.

Das Kernproblem: Angebote sind unterschiedlich aufgebaut (mit/ohne IVA, verschiedene Größen, Speicher, Marken, Garantien, Leistungsumfang). Ein Gesamtpreis wie 17.000 € vs. 14.800 € sagt allein nichts. Die App macht Angebote vergleichbar, rechnet Wirtschaftlichkeit für den konkreten Haushalt aus und zeigt Warnsignale.

**Zwei Zielgruppen in einer App:**
- **Laie:** Erfasst Angebote schnell, bekommt eine klare Ampel-Bewertung und eine verständliche Empfehlung in einfachen Worten.
- **Profi:** Schaltet den „Experten-Modus“ ein und sieht alle Kennzahlen, Annahmen und Formeln – alles editierbar und transparent.

## 2. Plattform-Strategie (wichtig, nicht ändern ohne Rückfrage)

1. **Web-App (PWA)** ist die Basis: React + Vite + TypeScript. Läuft im Browser, installierbar auf iPad/iPhone über „Zum Home-Bildschirm“, funktioniert offline.
2. **Vorschau:** Jeder Push auf `main` deployt automatisch auf **GitHub Pages**. Der Nutzer testet dort auf iPad/Handy. Es gibt keinen lokalen Rechner im Workflow.
3. **iOS-App:** Dieselbe Web-App wird mit **Capacitor** in eine native iOS-Hülle verpackt. Ein GitHub-Actions-Workflow auf einem **macOS-Runner** baut daraus eine **unsignierte `.ipa`**, die als Workflow-Artefakt heruntergeladen und per Sideloadly/SideStore (mit Apple-ID) auf das iPad geladen wird.
4. **Android zuerst (seit v0.12.0, Wunsch des Auftraggebers):** Dieselbe Web-App in einer Capacitor-8-Hülle (`android/`, eingecheckt). Workflow `android.yml` (von Hand) baut `SolarCheck-play.aab` für Google Play und `SolarCheck.apk` zum Testen; signiert mit dem Upload-Schlüssel aus den Secrets `ANDROID_KEYSTORE_BASE64`/`ANDROID_KEYSTORE_PASSWORD` (einmalig erzeugt über `android-key.yml`). Ziel-API 36. Store-Texte, Bilder und Play-Console-Antworten in `store/`, Anleitung `docs/ANDROID-VEROEFFENTLICHEN.md`. Was die Android-WebView nicht kann (Drucken, Teilen, Anhänge öffnen, Zurück-Taste), läuft über `src/lib/native.ts` + `SolarCheckNativePlugin.java` – neue Funktionen mit Download/Teilen/Drucken immer darüber. iOS folgt danach.

## 3. Tech-Stack

- React 18+ mit TypeScript (strict), Vite
- Tailwind CSS; Komponenten selbst gebaut oder shadcn/ui-Stil (Radix-Primitives) – keine schweren UI-Frameworks
- Diagramme: Recharts
- State: Zustand (oder React Context, wenn ausreichend)
- Speicherung: lokal im Gerät (IndexedDB via `idb-keyval` oder Dexie). **Kein Backend, keine Konten, keine Cloud** in Phase 1–3. Daten verlassen das Gerät nur durch Export.
- PWA: `vite-plugin-pwa` (Offline-Cache, Manifest, Icons)
- Mehrsprachigkeit: `i18next` / `react-i18next` mit **Englisch (Standard), Deutsch, Portugiesisch**. Keine fest im Code stehenden UI-Texte.
- Tests: Vitest für die gesamte Rechen-Logik (Pflicht), React Testing Library für kritische Formulare
- Linting/Format: ESLint + Prettier
- iOS: Capacitor (aktuelle stabile Version), `@capacitor/ios`

Die Rechen-Logik liegt komplett in `src/engine/` als **reine Funktionen ohne UI-Abhängigkeit**, damit sie testbar und später wiederverwendbar ist.

## 4. Funktionen

### 4.1 Haushaltsprofil (einmal ausfüllen, für alle Angebote gültig)
- Jahresverbrauch in kWh (Hilfe: „steht auf der Stromrechnung“; alternativ aus Monatsbetrag schätzen)
- Strompreis €/kWh inkl. Steuern, Tariftyp (simples / bi-horário / tri-horário)
- Anteil Tagverbrauch (Schieberegler mit Voreinstellungen: „tagsüber meist weg“, „Homeoffice“, „Pool/Klimaanlage“)
- Dach: Ausrichtung (S, SO/SW, O/W, flach), Neigung, Verschattung (keine/leicht/stark), Küstennähe (< 1 km zum Meer ja/nein)
- Pläne: E-Auto, Wärmepumpe, Pool, Klimaanlage (beeinflusst Empfehlung zur Speichergröße)
- Einspeisevergütung €/kWh (Voreinstellung aus Fachwissen, editierbar)

### 4.2 Angebot erfassen
Schnell-Erfassung (Pflichtfelder) und Detail-Erfassung (aufklappbar):
- Anbieter (Auswahl aus Anbieterliste `src/data/installers.ts` oder frei), Angebotsdatum, gültig bis
- **Preis + Schalter „inkl. IVA / zzgl. IVA“** und IVA-Satz (Standard 23 %, editierbar). Die App rechnet intern immer mit **Brutto**.
- Anzahlung in % und Zahlungsplan
- Module: Marke, Modell, Leistung pro Modul (W), Anzahl → kWp automatisch berechnen; Typ (mono, bifazial, Glas-Glas)
- Wechselrichter: Marke, Modell, kW, Hybrid ja/nein, ein-/dreiphasig, Optimierer/Mikrowechselrichter
- Speicher: Marke, Modell, **nutzbare** Kapazität kWh, Notstrom/Backup ja/nein
- Leistungsumfang als Checkliste: Montage/Unterkonstruktion, Gerüst/Sicherheit, Verkabelung, Zählerschrank-Anpassung, DGEG-Anmeldung (comunicação prévia), Telecontagem/Zähler, Monitoring-App, Entsorgung/Transport, Reinigung/Wartung, Wallbox
- Garantien: Modul-Produktgarantie (Jahre), Leistungsgarantie (Jahre + % am Ende), Wechselrichter (Jahre), Speicher (Jahre und/oder Zyklen/Restkapazität), **Montagegarantie des Installateurs** (Jahre)
- Vom Anbieter angegebene Jahresproduktion (kWh) – wird gegen Realismus geprüft
- Installationszeitraum, Notizen, Foto/PDF des Angebots anhängen (lokal gespeichert)

### 4.3 Kennzahlen pro Angebot (Engine)
- €/kWp brutto (gesamt und abzüglich Speicheranteil, wenn Speicherpreis bekannt oder geschätzt)
- €/kWh nutzbarer Speicher
- Erwartete Jahresproduktion = kWp × spezifischer Ertrag × Ausrichtungs-/Verschattungsfaktor (Werte aus Fachwissen)
- Eigenverbrauch direkt, Eigenverbrauch über Speicher, Einspeisung, Autarkiegrad
- Jährliche Ersparnis, Einspeiseerlös, Amortisationszeit, Gewinn/Verlust über 20 und 25 Jahre, Stromgestehungskosten (LCOE)
- Annahmen (alle editierbar, mit Standardwerten aus dem Fachwissen): Modul-Degradation/Jahr, Strompreissteigerung/Jahr, Speicher-Wirkungsgrad, Wartungskosten/Jahr, Wechselrichter-Tausch nach X Jahren, Diskontsatz

**Eigenverbrauchsmodell (bewusst einfach und transparent, im Experten-Modus erklärt):**
- Direkt: `min(Produktion × Gleichzeitigkeitsfaktor, Verbrauch × Tagesanteil)`
- Speicher: `min(nutzbare_kWh × Wirkungsgrad × Vollzyklen_pro_Jahr, Überschuss, Nachtverbrauch)`
- Rest = Einspeisung. Alle Faktoren als benannte Konstanten in `src/engine/assumptions.ts` mit Quellenkommentar.

### 4.4 Vergleich
- Nebeneinander-Ansicht (2–5 Angebote), auf dem iPad als Tabelle, auf dem Handy als wischbare Karten
- Bester Wert pro Zeile hervorgehoben
- Diagramme: kumulierter Cashflow über 25 Jahre (Linie pro Angebot), Kosten pro kWp (Balken)
- **Gesamtbewertung 0–100** aus gewichteten Kategorien: Preis/Leistung, Wirtschaftlichkeit, Komponentenqualität, Garantien, Leistungsumfang, Passung zum Haushalt. Gewichte im Experten-Modus einstellbar.
- Klartext-Fazit: „Angebot B ist am wirtschaftlichsten, weil … Achtung bei Angebot A: …“
- **Kurz zuerst (seit v0.10.0):** Gewinner-Fläche mit drei Zahlen (Preis inkl. IVA, Amortisation, Gewinn nach 25 Jahren) und einem Satz; Begründung und Hinweise zu anderen Angeboten unter „Begründung und N Hinweise“. Tabelle/Karten zeigen erst `KEY_ROWS` (`compareModel.ts`), „Alle Kennzahlen“ auf Wunsch; Diagramme zugeklappt (werden erst beim Öffnen geladen). Handy: Reiter mit Firmenkürzel und Name über den Wischkarten statt Punkten.
- Kurze Bestätigungen („Angebot gespeichert/gelöscht“) über `useToast` (`src/store/toast.ts`), angezeigt von `ToastHost` in der App-Hülle.

### 4.5 Warnsignale (Red Flags) – Regeln in `src/engine/redFlags.ts`
Beispiele (Schwellen aus dem Fachwissen, editierbar):
- Preis ohne Angabe, ob IVA enthalten ist
- €/kWp deutlich über/unter dem Marktkorridor
- Angegebene Produktion > realistischer Ertrag (z. B. > 1.850 kWh/kWp)
- Speicher zu groß für den Überschuss bzw. Nachtverbrauch (bezahlte, ungenutzte Kapazität)
- Anzahlung > 30 %
- DGEG-Anmeldung bzw. Zähler/Telecontagem nicht im Leistungsumfang
- Keine oder kurze Montagegarantie (< 2 Jahre), Wechselrichter-Garantie < 10 Jahre
- Küstennähe, aber keine Salznebel-Zertifizierung der Module (IEC 61701) angegeben
- Angebot abgelaufen

### 4.6 Wissen & Hilfe
- Kurze, verständliche Infoseiten: IVA, Anmeldung (DGEG), Einspeisung/Verkauf von Überschuss, Förderungen, Speicher ja/nein, Algarve-Besonderheiten (Saharastaub, Salzluft)
- Jede Seite mit **„Stand: <Datum>“** und Quellenlinks aus dem Fachwissen. Niemals Rechts- oder Steuerberatung versprechen – Hinweis „Bitte beim Anbieter/Steuerberater bestätigen“.
- Fragenliste „Was sollte ich den Anbieter fragen?“ (exportierbar)

### 4.7 Daten & Export
- Alles lokal; Export/Import als JSON (Backup, Übertragung auf anderes Gerät)
- Vergleichsbericht als PDF bzw. druckoptimierte Seite (Teilen-Menü von iOS nutzen)
- **Keine erfundenen Beispiel-Angebote in der App** (seit v0.7.0, Wunsch des Nutzers): Es zählen nur echte Firmenpreise (4.8) und Angebote, die der Nutzer selbst bekommen hat. `src/data/demoOffers.ts` dient nur noch als Testdaten; beim Laden werden alte Beispiele aus dem Gerätespeicher entfernt.

### 4.9 Rechtliches (seit v0.8.0)
- Unter „Mehr → Rechtliches“ (`#/legal/imprint|privacy|terms|licenses`): Impressum, Datenschutz, Nutzungsbedingungen mit Haftungsausschluss und Neutralitätshinweis, Open-Source-Lizenzen – Texte in `legal.*` (EN/DE/PT).
- Betreiberangaben nur in **`src/data/betreiber.json`** (deutsche Feldnamen, von Hand pflegbar, Anleitung `docs/RECHTLICHES.md`), geprüft in `src/data/operator.ts`. Bei eigener Domain (`BASE_PATH` gesetzt) blockiert `pages.yml` die Veröffentlichung, solange Pflichtangaben fehlen.
- Lizenzliste `src/data/licenses.json` mit `npm run licenses` erzeugen, wenn sich Abhängigkeiten ändern (Test prüft das).
- Die Texte gehen von einem kostenlosen Angebot ohne Werbung und ohne Datenerhebung aus. Ändert sich das (Konten, Analyse, Werbung, Bezahlfunktionen), müssen Datenschutz und Bedingungen angepasst und neu geprüft werden.
- Markenname: „SOLARCHECK“ ist bereits als Marke eingetragen (Phoenix Contact, Klassen 9/37/42). Vor dem Start klären (siehe `docs/RECHTLICHES.md`).

### 4.8 Marktpreise (seit v0.6.0)
- **Startansicht von „Angebote“** ist „Firmenpreise“ (`#/offers`, alter Link `#/offers/market` geht weiter): **öffentlich veröffentlichte** Richtpreise von Anbietern, die in der Algarve installieren, für den eigenen Haushalt durchgerechnet (Amortisation, €/kWp, Gewinn über 25 Jahre). Pakete mit genauer Größe kommen mit einem Tipp auf „Vergleichen“ in den Vergleich (feste Id `market-<paket-id>`, zweiter Tipp nimmt sie heraus); eine Leiste unten führt zum Vergleich. Eigene Angebote liegen unter „Meine Angebote“ (`#/offers/mine`).
- Daten in **`src/data/marktpreise.json`** (von Hand im Browser bearbeitbar, Anleitung `docs/MARKTPREISE-BEARBEITEN.md`), eingelesen und geprüft in `src/data/marketOffers.ts`. Fehler in der Datei lassen den Test „enthält keine Fehler“ scheitern – dann wird nicht veröffentlicht. Feldnamen und Fehlermeldungen bleiben deutsch und verständlich. Quellen und Regeln in `docs/fachwissen-algarve.md` Abschnitt 14. **Nur Preise aufnehmen, die der Anbieter selbst veröffentlicht hat** (Website, Preisliste, Beispielangebot) – mit Quelle, Stand-Datum, Preisbasis (bar / Raten / „ab“) und Angabe, ob IVA enthalten ist. Nichts schätzen, keine Vergleichsportale als einzige Quelle, keine Preise aus der Zeit mit 6 % IVA (vor 1.7.2025).
- Darstellung (seit v0.9.0): Bedarf als kurze Zeile mit „Mehr dazu“; jede Paketzeile beginnt mit dem **Firmennamen** und einem runden **Kürzel** (`ProviderMark`, Farbe je Firma aus den Marken-Tokens, **keine echten Logos** wegen Markenrechten); sichtbar sind nur Preis, Größe, Amortisation, Details beim Antippen. Darüber Filter (Firma, „Passt zu meinem Haus“, „Mit Speicher“ nur wenn es solche Pakete gibt) und Sortierung (Gewinn, Preis, Amortisation) – Logik rein und getestet in `src/features/offers/marketView.ts`.
- Anbieter ohne veröffentlichte Preise erscheinen unter „Preis auf Anfrage“.
- Hinweis für landwirtschaftliche Betriebe (Förderungen, größere Anlagen, Solarpumpen) mit Link zum Wissens-Thema „Solar für Landwirtschaft“ (Fachwissen Abschnitt 15).
- Monatlich aktualisieren (Prompt „Marktpreise aktualisieren“ in `docs/ANLEITUNG-UND-PROMPTS.md`).

## 5. Design & UX

- Ruhig, hochwertig, „Apple-like“: viel Weißraum, klare Typografie, große Touch-Ziele (min. 44 px), sanfte Animationen
- **Markenidentität „Algarve“ (verbindlich, seit v0.3.0):**
  - **Logo:** Die Sonne geht über dem Atlantik auf; die obere Hälfte ist die volle Scheibe, die Spiegelung im Wasser ist in Solarzellen (3 × 4) geteilt. Eine Quelle für Icon, Logo und Intro: `src/brand/`. Im UI als `<BrandMark />` bzw. `<AppIcon />` (`src/components/Logo.tsx`).
  - **Farben** (Tokens in `src/index.css`): Atlantik-Navy `navy` #0a1f38 als Markenfläche (Seitenleiste, Tab-Leiste, dunkle Balken), Sonne `sun` #ffb347 als Akzent (primäre Buttons, aktive Navigation), `accent-strong` #a8460c für Text in Akzentfarbe, `sea` #1f5f9a als zweite Datenfarbe, `coral` #e8455a sparsam. Hintergrund kühl-hell #f1f4f8, Text Navy-Schwarz #0b1b2f. Dark Mode: Atlantik bei Nacht (#06111d / #0d1d2f).
  - **Schrift:** Überschriften in **Bricolage Grotesque** (selbst gehostet über `@fontsource-variable`, Klasse `headline`), Fließtext und Zahlen in der System-Schrift (SF Pro auf Apple-Geräten).
  - **Flächen:** Inhaltsflächen mit Radius 22–24 px und dem Schatten `--shadow-card`; große Bühnen (Hero) 30 px mit `--shadow-lift`. Keine Kachel-Wüste: zusammengehörende Inhalte in einer Fläche mit Trennlinien statt vieler gleicher Karten.
  - **Signatur-Element:** der Live-Sonnenbogen über Lagos auf der Startseite (`SkyHero`). Mutige Gestaltung nur dort – drumherum ruhig bleiben.
- Ampelfarben nur für Bewertungen; Dark Mode
- iPad-first-Layout mit Seitenleiste, auf dem Handy Tab-Leiste unten
- **So einfach wie möglich (Kundenwunsch seit v0.8.0):** Navigation mit nur vier Punkten (Start, Angebote, Vergleich, Mehr). Haushalt zeigt nur das Wichtigste (Verbrauch, Tagesanteil, Dachrichtung, Meeresnähe), alles andere aufklappbar. Neue Angebote über **ein** kurzes Formular (Firma, Preis, IVA, Module, Speicher), Details aufklappbar – kein mehrstufiger Assistent. Lange Listen zeigen erst das Wichtigste (z. B. drei Firmenpakete) und den Rest auf Wunsch. Neue Funktionen dürfen den ersten Blick nicht voller machen.
- **Kurze Einführung (seit v0.11.0):** Beim ersten Start nach dem Intro ein Dialog mit drei Schritten (Haushalt beschreiben, Angebote auswählen, Ergebnis lesen) – `src/features/onboarding/Onboarding.tsx`, Merker `onboardingSeen` in den Einstellungen, über „Mehr → Kurze Einführung“ wieder aufrufbar. Kurz halten: höchstens drei Schritte, je ein Satz.
- Jede Fachzahl hat ein ⓘ mit Erklärung in einfacher Sprache
- Barrierefreiheit: Kontraste WCAG AA, Labels für Screenreader, Safe Areas (Notch) beachten
- Zahlenformat nach Sprache (z. B. `17.000 €` auf Deutsch, `€17,000` auf Englisch)

### 5.1 iPad-Display & Seitenverhältnis (Pflicht)
Der Nutzer arbeitet hauptsächlich auf dem iPad. Die App muss auf **allen iPad-Seitenverhältnissen** sauber aussehen, ohne Ränder, Verzerrung oder abgeschnittene Inhalte:
- **Hoch- und Querformat** voll unterstützen, Drehen ohne Neuladen und ohne Layout-Sprünge
- Seitenverhältnisse von ca. **4:3 (1,33)** bis ca. **1,43** (iPad mini bis iPad Pro) abdecken. Das Layout richtet sich nach der verfügbaren **Breite**, nicht nach dem Gerätenamen.
- **Split View, Slide Over und Stage Manager:** Das Fenster kann sehr schmal (ca. 320 pt) oder frei skalierbar sein. Dann automatisch auf das Handy-Layout umschalten.
- Breakpoints über die Fensterbreite: `< 700 px` Handy-Layout (Tab-Leiste) · `700–1100 px` iPad-Layout mit einklappbarer Seitenleiste · `> 1100 px` iPad-Querformat mit fester Seitenleiste und breiter Vergleichstabelle
- Typische Testbreiten in pt (Hoch-/Querformat): iPad mini 744×1133 · iPad 10./11. Gen. 820×1180 · iPad Pro 11" 834×1210 · iPad Pro/Air 13" ca. 1024–1032×1366–1376 · Split View ca. 320–700 breit
- Keine festen Höhen in `vh`, stattdessen `dvh`/`svh` bzw. Flexbox, damit Safari-Leisten und die Bildschirmtastatur nichts verdecken
- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` und `env(safe-area-inset-*)` für Home-Indikator und abgerundete Ecken
- Lange Tabellen im Vergleich: erste Spalte fixiert, horizontal scrollbar; Diagramme passen sich der Containerbreite an (`ResponsiveContainer`)
- Eingaben: Die Bildschirmtastatur darf das aktive Feld nicht verdecken. Passende Tastaturtypen verwenden (`inputmode="decimal"` für Zahlen).
- Unterstützung für Hardware-Tastatur und Trackpad (Fokus-Ringe, Hover-Zustände, Tab-Reihenfolge)

### 5.2 Motion-Design & Start-Animation (Pflicht – „Premium-Gefühl“)
Ziel: Die App soll sich anfühlen wie ein hochwertiges Apple-Produkt. Animationen sollen erklären und Freude machen, aber nie bremsen oder ablenken.

**Bibliothek:** `motion` (Motion for React, früher Framer Motion) für Seitenübergänge, Layout-Animationen und Gesten. Begründung: Spring-Physik, `AnimatePresence`, Shared-Layout-Animationen und Gesten wären mit reinem CSS sehr aufwendig. Einfache Effekte (Hover, Press, Ladeschimmer) bleiben in CSS/Tailwind. Diagramme nutzen die eingebauten Recharts-Animationen.

**Start-Animation (Intro):**
- Kurze, elegante Sonnen-Animation beim **Kaltstart** (einmal pro Sitzung, nicht bei jedem Seitenwechsel): Die Sonne steigt aus dem Atlantik, ihre Spiegelung ist in Solarzellen geteilt, die Strahlen drehen sich sanft ein und die Zellen leuchten Reihe für Reihe warm auf. Danach erscheint die App-Kachel um das Zeichen herum und blendet in den Startbildschirm. (Umgesetzt in `src/brand/intro.ts` – nicht neu erfinden.)
- Komplett als **inline SVG + Motion/CSS**, keine Videos, kein Lottie und keine großen Assets. Ziel unter 15 KB.
- Dauer insgesamt **1,2–1,8 s**. Antippen überspringt sofort. Die App lädt im Hintergrund weiter; das Intro darf den Start nie verzögern.
- **Nahtloser Übergang:** Das statische Startbild (PWA `apple-touch-startup-image` bzw. das native Launch-Storyboard in iOS) zeigt **exakt die erste Szene** der Animation, also gleicher Hintergrund, gleiche Sonnenposition. In Capacitor `@capacitor/splash-screen` mit `launchAutoHide: false` verwenden und erst nach dem ersten Render ausblenden, damit kein Blitzen oder Springen entsteht.
- Hell und dunkel: Im Dark Mode wird daraus ein Sonnenaufgang in der Morgendämmerung (tiefes Blau → warmes Orange).

**Übergänge & Mikro-Interaktionen:**
- Seitenwechsel: sanftes Überblenden mit leichter Bewegung (8–16 px), auf dem iPad horizontal und auf dem Handy wie iOS-Navigation
- Navigation: Die Markierung des aktiven Tabs bzw. Seitenleisten-Eintrags gleitet mit einer Spring-Animation (`layoutId`)
- Karten und Listen erscheinen gestaffelt (Stagger 30–50 ms)
- Buttons: Beim Drücken skalieren sie leicht (0,97) mit Spring zurück. Hover und Fokus sind dezent.
- Kennzahlen zählen beim ersten Erscheinen hoch (Count-up), z. B. €/kWp und Amortisation
- Die Gesamtbewertung 0–100 ist ein Ring, der sich füllt; die Farbe wandert dabei von grau zur Ampelfarbe
- Diagramme zeichnen sich beim Erscheinen ein: Linien wachsen von links, Balken von unten
- Sheets und Modals kommen mit Spring von unten (Handy) bzw. als skalierendes Panel (iPad); Hintergrund weichzeichnen
- Red Flags erscheinen mit einem einzelnen sanften „Pulse“, nicht dauerhaft blinkend
- Abschluss-Moment: Wenn der Vergleich fertig ist, einmal ein kurzer, warmer Lichtschein („Sun-Burst“) hinter dem besten Angebot. Kein Konfetti-Kitsch.
- Leere Zustände: kleine animierte Solar-Illustrationen (SVG) statt leerer Flächen
- Ladezustände: Skeleton mit warmem Schimmer statt Spinner
- iOS-App: dezente Haptik (`@capacitor/haptics`) bei wichtigen Aktionen (Angebot gespeichert, Schritt fertig, Fehler)

**Animations-Tokens (zentral in `src/lib/motion.ts`):**
- Dauern: `fast 150 ms` · `base 250 ms` · `slow 400 ms` · `intro 1200–1800 ms`
- Easing: iOS-ähnlich `cubic-bezier(0.32, 0.72, 0, 1)`; Springs mit `stiffness ≈ 400, damping ≈ 32` für UI-Elemente
- Alle Komponenten nutzen diese Tokens, keine Einzelwerte im Code

**Qualitätsregeln:**
- Nur `transform` und `opacity` animieren, damit es auf dem iPad mit 60–120 fps (ProMotion) flüssig läuft. Kein Animieren von `width`, `height` oder `top`.
- `prefers-reduced-motion` respektieren: Dann gibt es kein Intro (direkt das Logo), nur Überblendungen, kein Count-up und keine Bewegungen. Zusätzlich gibt es in den Einstellungen einen Schalter „Animationen reduzieren“.
- Keine Animation darf eine Eingabe blockieren oder Inhalte verdecken
- Schnelles Wiederholen (Tab hin und her) darf nicht ruckeln oder sich stauen (Animationen unterbrechbar)

### 5.3 Premium-Qualität – Checkliste
- Eigenes, konsistentes Icon-Set (SVG 24 × 24, Strichstärke 1,8, runde Enden – wie in `src/components/icons.tsx`), App-Icon = Markenzeichen aus `src/brand/`
- Klare Typo-Skala (z. B. Large Title / Title / Headline / Body / Caption wie iOS), tabellarische Ziffern (`font-variant-numeric: tabular-nums`) für alle Zahlen
- Jeder Bildschirm hat einen durchdachten leeren Zustand, Lade- und Fehlerzustand
- Texte freundlich, kurz und ohne Fachchinesisch; Fachbegriffe immer mit ⓘ erklärt
- Keine „Lorem ipsum“- oder Platzhalter-Texte in der Vorschau
- Pixel-Details: einheitliche Abstände (4-px-Raster), Radien, Schatten; keine abgeschnittenen Texte in DE/PT (längere Wörter)
- Vor jedem Pull Request: Screenshots in hell/dunkel und in den Testbreiten aus 5.1 prüfen

### 5.4 Design-Muster für neue Bildschirme (Pflicht für alle Phasen)
Referenz für Qualität und Stil ist die **Startseite** (`src/features/home/`). Jeder neue Bildschirm muss sich anfühlen, als käme er aus demselben Designstudio.

**Bausteine wiederverwenden, nicht neu erfinden:** `PageHeader`, `Card`, `Narrow` (`src/components/Page.tsx`), `BrandMark`, `AppIcon` (`Logo.tsx`), `SegmentedControl`, `Switch`, Icons aus `icons.tsx`, Animations-Varianten aus `src/lib/motion.ts`. Neue wiederverwendbare Bausteine (Eingabefeld, Stepper, Sheet, Kennzahl, Ring, Tooltip …) kommen nach `src/components/` und folgen denselben Tokens.

**Seitenaufbau**
- Formular- und Textseiten in `Narrow` (max. 760 px); Vergleich und Dashboards nutzen die volle Breite (max. 1080 px).
- Seitentitel immer über `PageHeader` (Bricolage, `headline`). Abschnittstitel `headline` 22–26 px, Fließtext System-Schrift 15–17 px.
- Zusammengehörendes in **einer** Fläche mit Trennlinien (`divide-line`), wie die Schrittfolge auf der Startseite – im Stil gruppierter iOS-Listen. Keine Raster aus vielen gleich aussehenden Karten.
- Pro Hauptseite höchstens **ein** auffälliges Signatur-Element (z. B. im Vergleich die Gewinner-Fläche mit Sonnenschein). Der Live-Sonnenbogen bleibt der Startseite vorbehalten.

**Buttons & Links**
- Primär: `bg-sun`, Text Navy `#0b1b2f`, `rounded-full`, min. 48 px hoch, leichter warmer Schatten (wie „Haushalt beschreiben“).
- Sekundär auf hellen Flächen: Navy gefüllt, weißer Text (wie „Zur Übersicht“). Auf dunklen/farbigen Flächen: Glas-Stil `bg-white/12` + `ring-white/30`.
- Tertiär: Text in `accent-strong` mit `ChevronRightIcon`, kein „→“ im Text.
- Alle mit `press`-Effekt; Beschriftung sagt genau, was passiert („Angebot speichern“, nicht „Absenden“) – derselbe Begriff im ganzen Ablauf.

**Formulare**
- Gruppierte Felder in einer `Card` mit Trennlinien; Label oben, Hilfetext darunter in `ink-muted`; Einheiten (€, kWh, kWp, %) rechts im Feld in `ink-muted`.
- Felder: 48 px hoch, Radius 14 px, Hintergrund `surface-muted`, Fokus-Ring in `accent`. Zahlenfelder mit `inputmode="decimal"` und Formatierung nach Sprache.
- Auswahl mit wenigen Optionen als `SegmentedControl`, Ja/Nein als `Switch`, Checklisten als Liste mit großen Zeilen und Häkchen in `sun`.
- Keine mehrstufigen Assistenten (Kundenwunsch „so einfach wie möglich“): ein Formular, Wichtiges oben, Optionales in aufklappbaren Zeilen (`Disclosure`), die schon zugeklappt den aktuellen Wert zeigen.

**Zahlen & Kennzahlen**
- Große Zahlen in `headline` mit `tabular-nums`, Einheit kleiner in `ink-muted` daneben; Erklärung per ⓘ (Popover im `Card`-Stil).
- Bester Wert in Tabellen: dezente `accent-soft`-Fläche + Text `accent-ink`, keine knalligen Farben.

**Diagramme (Recharts)**
- Farben nur aus den Tokens: Hauptreihe `navy` (Dark Mode `sea`), zweite Reihe `sea`, Ersparnis/Positives/IVA-Anteil `sun`, Warnungen `coral`. Keine Recharts-Standardfarben.
- Dünne Rasterlinien in `line`, Achsenbeschriftung 12–13 px `ink-muted`, Balken mit abgerundeten Enden, Tooltip im `Card`-Stil.
- Reihen im Vergleich (bis 5 Angebote): Navy, Sea, Sonne, Koralle, Grau – Reihenfolge fest, Legende immer sichtbar.

**Ampel/Bewertung**
- Eigene Tokens anlegen (`--sc-good`, `--sc-warn`, `--sc-bad`, jeweils hell/dunkel, Kontrast WCAG AA geprüft). Bewertungsring 0–100 im Stil des Logos: Ring füllt sich, Mitte große Zahl in `headline`.

**Leere Zustände, Laden, Fehler**
- Leer: `BrandMark` bzw. kleine Solar-Illustration + ein Satz + ein klarer Button (Muster: `ComingSoon`).
- Laden: Skeleton mit warmem Schimmer. Fehler: sagt, was passiert ist und wie man es behebt – ohne Entschuldigung.

**Texte**
- Satzanfang groß, keine GROSSBUCHSTABEN-Labels, keine „A · B · C“-Ketten, keine Füllwörter. Du-Form im Deutschen, Sie-Form im Portugiesischen (wie bisher).

**Prüfen vor jedem Pull Request**
- Playwright-Screenshots: iPad quer 1180×820, iPad hoch 820×1180, Split View 500 breit, Handy 393 breit – jeweils hell **und** dunkel. Neben die Startseite legen: Wirkt es wie aus einem Guss? Wenn nicht, nachbessern.

## 6. Projektstruktur (Ziel)

```
src/
  engine/        # reine Rechen-Logik + Tests (*.test.ts)
  data/          # installers.ts, components.ts (Marken-Stufen), defaults.ts
  features/      # home/, profile/, offers/, compare/, more/, knowledge/, settings/, legal/
  components/    # wiederverwendbare UI
  i18n/          # en.json, de.json, pt.json
  store/
docs/
  fachwissen-algarve.md
.github/workflows/
  pages.yml      # Web-Vorschau auf GitHub Pages
  android.yml    # AAB (Play) + APK bauen
  android-key.yml # Upload-Schlüssel einmalig erzeugen
  ios.yml        # unsignierte IPA bauen (später)
android/         # Capacitor-Android-Projekt
store/           # Play-Store-Texte und -Bilder
```

## 7. Build & Deploy

### GitHub Pages (Vorschau)
- Workflow `pages.yml`: bei Push auf `main` → `npm ci`, `npm test`, `npm run build` → Deploy via `actions/deploy-pages`.
- `vite.config.ts`: `base` kommt aus der Umgebungsvariable `BASE_PATH` (Standard `/PWE-Comparison-App/`; eigene Domain: Repository-Variable `BASE_PATH` = `/`, siehe `HANDOVER.md` Abschnitt 8).
- Hash-Routing oder 404-Fallback, damit Unterseiten auf Pages funktionieren.

### iOS (unsignierte IPA)
- Workflow `ios.yml`: nur manuell auslösbar (`workflow_dispatch`), weil macOS-Minuten teuer sind.
- Ablauf: `npm ci` → `npm run build` → `npx cap sync ios` → `xcodebuild` (Release, generic iOS device) mit `CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY=""` → `.app` in `Payload/` legen → zu `SolarCheck.ipa` zippen → `actions/upload-artifact`.
- Bundle-ID: `pt.solarcheck.algarve` (änderbar). App-Name: „SolarCheck“.
- **Universal-App für iPhone und iPad:** `TARGETED_DEVICE_FAMILY = "1,2"`. In der `Info.plist` alle vier Ausrichtungen für iPad freigeben (`UISupportedInterfaceOrientations~ipad`). `UIRequiresFullScreen` = `false`, damit Split View und Stage Manager funktionieren. Ein Launch-Storyboard verwenden (kein festes Splash-Bild pro Auflösung), damit die App auf jedem iPad die volle Bildschirmfläche nutzt und nicht im Kompatibilitätsmodus mit schwarzen Rändern startet.
- App-Icon und Splashscreen generieren (`@capacitor/assets`).
- Der Ordner `ios/` wird eingecheckt.

## 8. Arbeitsregeln für Claude

- Der Nutzer arbeitet **nur über Claude Code im Browser/iPad** und hat keinen lokalen Rechner im Workflow. Alles muss über GitHub (Actions, Pages) laufen.
- Arbeite in **kleinen, abgeschlossenen Schritten**. Nach jedem Schritt: Tests grün, Build grün, kurze Zusammenfassung in einfachem Deutsch, was der Nutzer jetzt in der Vorschau ausprobieren kann.
- Der Nutzer ist **kein Programmierer**: Erkläre Schritte ohne Fachjargon; wenn er etwas in GitHub klicken muss, beschreibe es Schritt für Schritt (iPad-Ansicht).
- Fachliche Zahlen **nie erfinden**: Nur Werte aus `docs/fachwissen-algarve.md` verwenden. Wenn etwas fehlt, als Annahme kennzeichnen und im Code mit `// TODO: Quelle prüfen` markieren.
- Rechen-Logik immer mit Tests absichern (Beispielrechnung aus dem Fachwissen als Test-Fall).
- Keine Tracking-Skripte, keine externen Schriftarten von Drittservern, keine Analyse-Tools.
- Abhängigkeiten sparsam halten; vor neuen großen Paketen kurz begründen.
- Wenn eine Anforderung unklar oder widersprüchlich ist: nachfragen statt raten.

## 9. Phasen

1. **Fundament:** Projekt-Setup, Engine mit Tests, Pages-Deploy, leere App mit Navigation und i18n.
2. **Kern:** Haushaltsprofil, Angebot erfassen, Kennzahlen, Vergleich, Demo-Daten.
3. **Profi & Vertrauen:** Bewertung, Red Flags, Experten-Modus, Wissen-Seiten, Export/Import, PDF-Bericht.
4. **iOS:** Capacitor, Icons, `ios.yml`, IPA-Artefakt, Installationsanleitung.
5. **Feinschliff:** Design-Politur, Barrierefreiheit, Performance, Tests auf iPad und iPhone.

## 10. Definition of Done (für jede Phase)

- `npm test` und `npm run build` laufen fehlerfrei, ESLint ohne Fehler
- Vorschau auf GitHub Pages aktualisiert und gemäß 5.1 auf iPad hoch/quer, Split View und Handy-Breite geprüft (z. B. per Playwright-Screenshots in den Testbreiten)
- Alle neuen UI-Texte in EN, DE, PT vorhanden
- Kurze Änderungsnotiz in `CHANGELOG.md`
