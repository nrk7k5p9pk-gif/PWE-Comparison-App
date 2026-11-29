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

### Erledigt ✅
- **Phase 1 – Fundament** (Projekt, Rechen-Engine, Vorschau auf GitHub Pages)
- **Phase 1.5 – Animationen** (Seitenübergänge, Start-Animation, Animations-Tokens)
- **Design-Upgrade v0.3.0** (Logo, Farbwelt „Algarve“, Live-Sonnenbogen, neue Oberfläche)

Das Design ist jetzt in `CLAUDE.md` festgeschrieben (Abschnitte 5 bis 5.4). Die Prompts unten verweisen darauf, damit jede neue Funktion genauso hochwertig aussieht wie die Startseite.

### Phase 2 – Kernfunktionen
```
Lies CLAUDE.md vollständig (besonders 4.1–4.4 und das Design in 5 bis 5.4) und docs/fachwissen-algarve.md.
Sieh dir vorher die Startseite an (src/features/home/, src/components/) – das ist die Qualitäts- und Stil-Referenz.

Setze Phase 2 um:
- Haushaltsprofil (4.1) als ruhiges, gruppiertes Formular im Stil von 5.4 (Narrow-Spalte, gruppierte Felder mit Trennlinien, Einheiten im Feld, SegmentedControl/Switch statt Dropdowns wo möglich)
- Angebot erfassen (4.2): Schnell-Erfassung und aufklappbare Detail-Erfassung. Beim ersten Angebot ein Schritt-für-Schritt-Assistent mit Sonnen-Punkt-Fortschritt, seitlich gleitenden Schritten und klaren Buttons
- Angebotsliste: eine Fläche mit Trennlinien, je Zeile Anbieter, Bruttopreis groß, kWp, Speicher und €/kWp; leerer Zustand mit BrandMark und Button „Angebot hinzufügen“
- Kennzahlen pro Angebot (4.3) mit großen Zahlen in der Display-Schrift, Count-up beim Erscheinen und ⓘ-Erklärungen
- Vergleich (4.4): auf dem iPad Tabelle mit fixierter erster Spalte und hervorgehobenem Bestwert, auf dem Handy wischbare Karten; Cashflow-Diagramm (Linien wachsen von links) und €/kWp-Balken in den Markenfarben aus 5.4
- Daten lokal speichern (IndexedDB)
- drei realistische Demo-Angebote, klar als Beispiel markiert; eines ohne IVA, damit der IVA-Effekt sichtbar wird
- die Schritte 1–3 auf der Startseite verlinken auf die echten Seiten; die „Kommt bald“-Platzhalter dieser Bereiche verschwinden

Alle Texte in EN/DE/PT. Arbeite in kleinen Schritten, halte Tests, Lint und Build grün.
Prüfe vor dem Pull Request mit Playwright-Screenshots (iPad quer/hoch, Split View, Handy – hell und dunkel) und vergleiche mit der Startseite; bessere nach, bis es aus einem Guss wirkt.
Erstelle einen Pull Request und erkläre mir in einfachem Deutsch, was ich in der Vorschau ausprobieren soll.
```

### Phase 3 – Profi-Funktionen & Vertrauen
```
Lies CLAUDE.md vollständig (besonders 4.4–4.7 und das Design in 5 bis 5.4) und docs/fachwissen-algarve.md.
Referenz für Stil und Qualität: Startseite und die Seiten aus Phase 2.

Setze Phase 3 um:
- Gesamtbewertung 0–100 als Ring, der sich füllt (Farbe wandert von grau zur Ampelfarbe), Gewichte im Experten-Modus einstellbar; Ampel-Tokens --sc-good/--sc-warn/--sc-bad für hell und dunkel anlegen (Kontrast WCAG AA)
- Gewinner-Fläche im Vergleich als Signatur-Element dieser Seite: bestes Angebot mit einmaligem warmem Sonnenschein („Sun-Burst“) und Klartext-Fazit, das konkret begründet, warum es vorne liegt und worauf man bei den anderen achten muss
- Red Flags (4.5) als eigene Regeln mit Tests; Anzeige als ruhige Hinweise in Koralle mit einem einzigen sanften Pulse, kein Dauerblinken
- Experten-Modus: alle Annahmen und Formeln sichtbar und editierbar, als gruppierte Liste im Stil der Einstellungen
- Wissen-Seiten (4.6) mit „Stand“-Datum und Quellenlinks, gut lesbar (Narrow-Spalte, Zwischenüberschriften in der Display-Schrift), plus Fragenliste für Anbieter
- Anbieterliste aus docs/fachwissen-algarve.md Abschnitt 11 in src/data/installers.ts mit dem Hinweis „Orientierung, keine Empfehlung“
- JSON-Export und -Import sowie eine druckoptimierte Berichtsseite (sieht gedruckt/als PDF genauso hochwertig aus: Logo, Navy/Sonne, saubere Tabellen)

Alle Texte in EN/DE/PT. Tests, Lint und Build grün halten.
Vor dem Pull Request Playwright-Screenshots in allen Testbreiten, hell und dunkel, und mit der Startseite vergleichen.
Pull Request erstellen und mir in einfachem Deutsch erklären, was neu ist.
```

### Phase 4 – iOS-App
```
Lies CLAUDE.md (besonders Abschnitt 5.1, 5.2 und 7).
Setze Phase 4 um:
- Capacitor für iOS (Bundle-ID pt.solarcheck.algarve, Name SolarCheck), Universal-App für iPhone und iPad wie in Abschnitt 7
- App-Icon aus src/brand/ (dasselbe Markenzeichen, keine neue Grafik)
- natives Launch-Storyboard, das exakt die erste Szene der Start-Animation zeigt (Atlantik, aufgehende Sonne, hell/dunkel), danach nahtloser Übergang in die Web-Animation (@capacitor/splash-screen mit launchAutoHide: false)
- Statusleiste passend zur Navy-Seitenleiste bzw. zum Hintergrund, Safe Areas geprüft
- dezente Haptik (@capacitor/haptics) bei „Angebot gespeichert“, Schritt fertig und Fehlern
- GitHub-Actions-Workflow ios.yml (nur manuell auslösbar, macOS-Runner), der eine unsignierte SolarCheck.ipa baut und als Artefakt hochlädt

Ich habe keinen Mac und arbeite nur vom iPad aus. Erkläre mir danach Schritt für Schritt, wie ich den Workflow auf GitHub starte und die IPA herunterlade.
Pull Request erstellen.
```

### Phase 5 – Feinschliff
```
Lies CLAUDE.md vollständig, besonders 5 bis 5.4.
Geh die ganze App kritisch durch wie das Lead-Designteam eines Studios, das für diese App 20.000 € bekommen hat, und zusätzlich wie ein Solar-Fachmann aus der Algarve:
- Wirkt jeder Bildschirm wie aus einem Guss mit der Startseite? Abstände (4-px-Raster), Radien, Schatten, Typo-Skala, Farben, leere/Lade-/Fehlerzustände
- Animationen: flüssig, unterbrechbar, nur transform/opacity, reduzierte Bewegung korrekt
- Texte in EN/DE/PT: kurz, freundlich, keine abgeschnittenen Wörter
- Barrierefreiheit (Kontraste, Screenreader-Labels, Tastatur/Trackpad) und Performance (Ladezeit, Bundle-Größe)
- Berechnungen noch einmal gegen docs/fachwissen-algarve.md prüfen und mir alle Werte auflisten, die noch als Annahme oder TODO markiert sind
Belege die Verbesserungen mit Vorher/Nachher-Screenshots in allen Testbreiten, hell und dunkel.
Pull Request erstellen.
```

### Design-Check (jederzeit, wenn dir etwas nicht gefällt)
```
Lies CLAUDE.md, Abschnitte 5 bis 5.4.
Mir gefällt <Seite/Bereich> optisch noch nicht: <was dich stört, gern mit Screenshot>.
Mach es auf das Niveau der Startseite: gleiche Bausteine, Farben, Schrift und Flächen, ein klarer Blickfang, sonst ruhig.
Prüfe mit Playwright-Screenshots (iPad quer/hoch, Split View, Handy – hell und dunkel) und erstelle einen Pull Request.
```

### Marktpreise aktualisieren (einmal im Monat)

Ohne Claude geht es auch von Hand: siehe `docs/MARKTPREISE-BEARBEITEN.md`.

```
Lies CLAUDE.md (Abschnitt 4.8) und docs/fachwissen-algarve.md (Abschnitte 4, 14 und 15).
Recherchiere im Web den aktuellen Stand:
- öffentlich veröffentlichte Paketpreise von Solaranbietern, die in der Algarve installieren (Goldenergy, EDP, SotySolar, Galp, Iberdrola, Endesa, Repsol und die Installateure aus Abschnitt 11) – nur Preise, die der Anbieter selbst veröffentlicht, mit Quelle, Datum, Preisbasis und IVA-Angabe
- IVA-Satz, Einspeisepreise, Förderungen (Fundo Ambiental, IFAP, LEADER Vicentina/In Loco)
Aktualisiere src/data/marktpreise.json („stand“ auf heute, Feldbedeutungen in docs/MARKTPREISE-BEARBEITEN.md), die Abschnitte 4, 14 und 15 im Fachwissen und die Wissen-Texte, wenn sich etwas geändert hat. Entferne Preise, die nicht mehr gelten.
Tests, Lint und Build grün halten. Erstelle einen Pull Request mit einer kurzen Liste, was sich geändert hat (alt → neu, mit Quelle).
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
