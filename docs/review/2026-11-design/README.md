# Design- und Fach-Durchsicht (November 2026, v0.7.3)

Durchsicht der ganzen App nach CLAUDE.md 5–5.4, wie ein Design-Studio und ein Solar-Fachmann aus
der Algarve. Leitlinie: **Die App ist gut so, wie sie ist.** Darum nur kleine, belegte
Verbesserungen und kein Umbau.

## So wurde geprüft

- 15 Bildschirme in 4 Testbreiten (iPad quer 1180×820, iPad hoch 820×1180, Split View 500,
  Handy 393), jeweils hell und dunkel. Das sind 120 Ansichten auf Deutsch, dazu Kurzläufe auf
  Portugiesisch und Englisch.
- Automatische Prüfung pro Ansicht:
  - axe-core (Barrierefreiheit, Kontrast);
  - Überlauf und abgeschnittene Texte;
  - Tippziele unter 44 px;
  - sehr kleine Schrift;
  - JavaScript-Fehler.
- Vorher (Stand `main`) und Nachher wurden gleich gebaut und mit denselben Schritten
  fotografiert.

## Ergebnis in Zahlen

| Prüfung                           | Vorher                                     | Nachher |
| --------------------------------- | ------------------------------------------ | ------- |
| axe: ernste Befunde               | 3 Regeln (Kontrast, Begriffsliste, Scroll) | 0       |
| Abgeschnittene Namen („…“)        | 4 Stellen                                  | 0       |
| Tippziele unter 44 px             | 19 ⓘ-Knöpfe (40 px), EN „Print“ (42 px)    | 0       |
| Überlauf / JS-Fehler              | 0 / 0                                      | 0 / 0   |
| Portugiesisch / Englisch          | –                                          | ohne Befund |
| Hauptpaket JavaScript             | 762 kB (gzip 240 kB)                       | 623 kB (gzip 206 kB) |

## Was geändert wurde

1. **Warntext in Koralle lesbar (WCAG AA).**
   - Neuer Textton `coral-ink`: hell #c0283e, dunkel #ff7a87, im Druck wie hell.
   - Die Koralle selbst (Punkte, Flächen) bleibt unverändert.
   - Ein Test prüft den Kontrast und dass die Druckfassung alle hellen Farbwerte übernimmt.
2. **ⓘ-Knöpfe 44 × 44 px** statt 40 px, kurze Textknöpfe (z. B. „Print“) mindestens 44 px breit.
   Das Aussehen bleibt gleich, nur die Tippfläche ist größer.
3. **Keine abgeschnittenen Paketnamen.**
   - Lange Namen brechen unter „Meine Angebote“ und in den Vergleichskarten sauber um.
   - Ortsnamen bei den Installateuren werden nicht mehr getrennt.
4. **Bericht auf dem Handy.** Der Kopf bricht ordentlich um. Vorher wurde „SolarCheck“
   buchstabenweise gestaucht.
5. **Vergleichsleiste der Firmenpreise.** „Auswahl leeren“ und „Vergleich ansehen“ bleiben auch auf
   dem Handy einzeilig.
6. **Screenreader und Tastatur.**
   - Der Fortschritt im Assistenten hat einen Namen.
   - Die Vergleichskarten sind als Abschnitte mit Überschrift und Begriffsliste aufgebaut.
   - Breite Tabellen (Vergleich, Bericht) lassen sich mit der Tastatur scrollen und zeigen einen
     Fokus-Ring.
7. **Ladezeit.**
   - Die Startseite lädt zuerst.
   - Die anderen Seiten lädt die App in einer ruhigen Sekunde im Hintergrund nach. Seitenwechsel
     bleiben sofort.
   - Falls eine Seite doch noch fehlt, erscheint der warme Schimmer statt eines Spinners.
8. **Animationen.** Zwei Farbwechsel-Übergänge wurden entfernt, damit nur `transform` und
   `opacity` animiert werden. Einer davon hatte den Druck-Effekt überschrieben.

## Bewusst nicht geändert

- **Tab-Leiste mit 10,5 px Schrift.** Sie entspricht iOS (10 pt), die Symbole tragen die
  Bedeutung, und mehr Platz gibt es in der Leiste nicht.
- **Sprachen nicht getrennt geladen.** Das brächte nur ca. 30 kB, kostet aber eine zusätzliche
  Anfrage beim Sprachwechsel und offline.
- **Diagramm-Paket (Recharts, 395 kB).** Es wird schon heute erst mit dem Vergleich geladen.
- **Bewertungsring.** Er zeichnet seine Linie über die SVG-Linienlänge statt über
  `transform`/`opacity`. Bei der kleinen Fläche ist das flüssig, auch auf älteren iPads.
- Layout, Farben, Typografie und Abläufe sind unverändert.

## Was gleich geblieben ist und passt

- **Bausteine:** Alle Bildschirme nutzen dieselben Bausteine (`PageHeader`, `Card`, `Narrow`,
  Icons, Motion-Tokens).
- **Formen und Raster:** Die Radien (22–24 px, Hero 30 px), Schatten und das 4-px-Raster stimmen
  mit der Startseite überein.
- **Zustände:**
  - Leere Zustände zeigen Markenzeichen, Satz und Knopf.
  - Laden zeigt einen warmen Schimmer.
  - Fehler sagen, was zu tun ist.
- **Reduzierte Bewegung:**
  - kein Intro;
  - kein Hochzählen;
  - nur Überblendungen.
  - Das gilt auch beim Schalter in den Einstellungen.

## Berechnungen gegen `docs/fachwissen-algarve.md`

**Ergebnis:** Alle Werte in `src/engine/assumptions.ts` stimmen mit dem Fachwissen überein.

Die Firmenpreise wurden einzeln nachgerechnet:

- **Goldenergy:** 1.800 / 2.484 / 2.880 / 3.969 / 4.860 / 5.760 €
- **EDP:**
  - 6 × 450 W = 2,70 kWp für 4.440 €
  - 8 × 420 W = 3,36 kWp für 5.460 €
- **SotySolar:** „IVA nicht angegeben“ ist richtig gekennzeichnet.

**Leistungsumfang:**

- Goldenergy: Anmeldung inklusive („Behördengänge inklusive“).
- EDP: mit Reinigung. Keine Montagegarantie genannt, daher „keine Angabe“.

### Werte, die noch Annahme sind (im Code mit `// TODO: Quelle prüfen` markiert)

Alle Werte sind im Experten-Modus änderbar.

| Wert                                        | Annahme                                         | Datei / Zeile               |
| ------------------------------------------- | ----------------------------------------------- | --------------------------- |
| Strompreissteigerung                        | 2 % pro Jahr                                    | assumptions.ts:70           |
| Grenze „Produktion unrealistisch“           | 1.850 kWh/kWp                                   | assumptions.ts:89           |
| Ausrichtung                                 | Süd 1,00 · SO/SW 0,95 · O/W 0,85 · flach 0,92   | assumptions.ts:96           |
| Verschattung                                | keine 1,0 · leicht 0,9 · stark 0,75             | assumptions.ts:105          |
| Modul-Degradation                           | 0,4 % pro Jahr                                  | assumptions.ts:112          |
| Tagesanteil-Voreinstellungen                | meist weg 30 % · Homeoffice 50 % · Pool/Klima 60 % | assumptions.ts:129       |
| Standard-Tagesanteil                        | 40 %                                            | assumptions.ts:136          |
| Gleichzeitigkeitsfaktor                     | 0,35                                            | assumptions.ts:142          |
| Marktkorridor                               | 1.300–2.000 €/kWp (unklar, ob mit IVA)          | assumptions.ts:153          |
| Speicher-Vollzyklen                         | 280 pro Jahr                                    | assumptions.ts:173          |
| Garantie-Richtwerte                         | Modul 12–25 J., Leistung 25–30 J./80–87 %, WR ≥ 10 J., Speicher ≥ 10 J., Montage ≥ 2 J. | assumptions.ts:181 |
| Anzahlung als Warnsignal                    | über 30 % (aus CLAUDE.md, nicht im Fachwissen)  | assumptions.ts:191          |
| Wartung                                     | 100 € pro Jahr                                  | assumptions.ts:198          |
| Wechselrichter-Tausch                       | nach 15 Jahren, 1.500 €                         | assumptions.ts:204, 207     |
| Diskontsatz                                 | 3 %                                             | assumptions.ts:210          |
| Spielraum „Speicher zu groß“                | 25 %                                            | assumptions.ts:285          |
| Bewertungsgewichte                          | Preis 20 · Wirtschaftlichkeit 30 · Komponenten 15 · Garantien 15 · Umfang 10 · Passung 10 | assumptions.ts:305 |
| Bewertungsskalen                            | Amortisation 6 J. voll / 20 J. null; Marke 100/60/30; Speicher zu groß × 0,8; Abzug 6/3 je Hinweis | assumptions.ts:319 |
| Ampelgrenzen                                | grün ab 75, gelb ab 50                          | assumptions.ts:336          |
| Speicherpreis-Schätzung                     | Stützpunkte aus einer einzigen Produktreihe     | system.ts:18                |

### Was die Rechnung noch nicht berücksichtigt (Hinweis vom Fachmann)

- **Tariftyp** (bi-/tri-horário): Er wird erfasst, gerechnet wird aber für alle Stunden mit dem eingegebenen
  Strompreis.
- **Dachneigung:** Sie wird erfasst, fließt aber nicht in den Ertrag ein (nur Ausrichtung und
  Verschattung).
- **Alterung des Speichers:** Die Kapazität bleibt über 25 Jahre gleich.

Die Punkte können das Ergebnis etwas verschieben. Vor allem die fehlende Speicher-Alterung lässt
Speicher etwas zu gut aussehen. Sie wurden nicht geändert, weil dafür belastbare Zahlen im Fachwissen
fehlen.

## Belege (Vorher | Nachher, hell und dunkel)

Bericht auf dem Handy: ![Bericht](01-bericht-handy.jpg)

Meine Angebote: ![Meine Angebote](02-meine-angebote-handy.jpg)

Vergleichskarten: ![Kartenkopf](03-vergleich-kartenkopf-handy.jpg)

Vergleichsleiste: ![Leiste](04-vergleichsleiste-handy.jpg)

Warntext-Kontrast: ![Kontrast](05-warntext-kontrast.jpg)

Alle vier Testbreiten:

- ![Bericht](10-bericht-alle-breiten.jpg)
- ![Meine Angebote](11-meine-angebote-alle-breiten.jpg)
- ![Vergleich](12-vergleich-alle-breiten.jpg)
- ![Firmenpreise](13-firmenpreise-alle-breiten.jpg)
- ![Angebot](14-angebot-detail-alle-breiten.jpg)
