# Marktpreise bearbeiten – ohne Programmieren

Die Preise auf der Seite **Angebote → Firmenpreise** stehen in einer einzigen Datei:

**`src/data/marktpreise.json`**

Du kannst sie direkt im Browser auf GitHub ändern, auch auf dem iPad. Claude brauchst du dafür nicht.

---

## So änderst du die Datei (5 Schritte)

1. Öffne das Repo auf **github.com** und tippe nacheinander auf `src`, dann `data`, dann `marktpreise.json`.
2. Tippe oben rechts auf den **Stift** („Edit this file“).
3. Ändere, was du ändern willst (Beispiele unten). Setze ganz oben `"stand"` auf das heutige Datum, z. B. `"stand": "2026-12-15"`.
4. Tippe auf **„Commit changes…“**, schreib kurz dazu, was du geändert hast (z. B. „EDP-Preis aktualisiert“), lass **„Commit directly to the main branch“** ausgewählt und tippe noch einmal auf **„Commit changes“**.
5. Nach **2–3 Minuten** ist die App aktualisiert. Wenn die alte Version noch erscheint, lade die Seite neu.

**Prüfen, ob alles geklappt hat:** Tippe im Repo auf **Actions**. Ein grüner Haken heißt, dass die neue Version online ist. Ein rotes X heißt, dass in der Datei ein Fehler steckt. Dann bleibt die **alte Version online** und nichts geht kaputt. Wie du den Fehler findest, steht weiter unten.

---

## Was in der Datei steht

Ganz oben steht `"stand"`, das Datum der letzten Prüfung. Die App zeigt es an.

Darunter folgt `"pakete"`, eine Liste. Jedes Paket steht zwischen `{` und `}`, und **zwischen zwei Paketen steht ein Komma**.

| Feld | Bedeutung | Beispiel |
|---|---|---|
| `anbieter` | Name des Anbieters | `"Goldenergy"` |
| `paket` | Name des Pakets, wie der Anbieter ihn nennt | `"Kit 6 painéis"` |
| `moduleAnzahl` | Anzahl der Module als Zahl, bei „ab“-Preisen als Spanne in Anführungszeichen | `6` oder `"4-6"` |
| `wattProModul` | Leistung eines Moduls in Watt; `null`, wenn unbekannt | `450` oder `null` |
| `speicherKwh` | nutzbare Speicherkapazität; `0` = kein Speicher | `0` oder `7` |
| `wechselrichter` | Marke des Wechselrichters; `""`, wenn unbekannt | `"GoodWe"` |
| `mikrowechselrichter` | Mikrowechselrichter? | `true` oder `false` |
| `preis` | Preis in Euro, **ohne Punkt oder Komma** bei Tausendern | `3969` |
| `preisart` | `"bar"` = Barpreis, `"60-raten"` = Summe bei 60 Monatsraten, `"ab"` = Einstiegspreis | `"bar"` |
| `ivaEnthalten` | IVA im Preis enthalten? `null` = Quelle sagt es nicht | `true`, `false` oder `null` |
| `fuerVerbrauchKwh` | nur bei „ab“-Preisen: für welchen Jahresverbrauch | `"2000-4000"` |
| `garantie` | Jahre: `moduleJahre`, `leistungJahre`, `leistungProzent`, `wechselrichterJahre`, `speicherJahre`, `montageJahre` (nur angeben, was bekannt ist) | `{ "wechselrichterJahre": 5 }` |
| `enthalten` | Leistungsumfang, erlaubte Wörter: `montage`, `geruest`, `verkabelung`, `zaehlerschrank`, `dgeg`, `telecontagem`, `monitoring`, `entsorgung`, `reinigung`, `wallbox` | `["montage", "dgeg"]` |
| `quelle` | Name der Quelle mit Datum | `"EDP – Exemplo de proposta (24.03.2026)"` |
| `quelleLink` | Link zur Quelle, beginnt mit `https://` | `"https://www.edp.pt/…"` |
| `quelleDatum` | Datum der Quelle, Format JJJJ-MM-TT | `"2026-03-24"` |
| `anfrageLink` | Seite, auf der man beim Anbieter anfragen kann | `"https://www.edp.pt"` |

Unter `"hinweise"` steht pro Anbieter ein kurzer Hinweis in Deutsch, Englisch und Portugiesisch (`"de"`, `"en"`, `"pt"`). Unter `"onlineRechner"` stehen Anbieter, die Preise nur über einen Online-Rechner nennen.

---

## Beispiele

**Einen Preis ändern:** Nur die Zahl austauschen.

```json
"preis": 4290,
```

**Ein Paket hinzufügen:** Einen vorhandenen Block von `{` bis `}` kopieren, nach dem letzten Paket einfügen, **ein Komma vor den neuen Block setzen** und die Werte ändern. Für einen neuen Anbieter auch einen Hinweis unter `"hinweise"` ergänzen.

```json
    },
    {
      "anbieter": "Neuer Anbieter",
      "paket": "Kit 8 painéis",
      "moduleAnzahl": 8,
      "wattProModul": 450,
      "speicherKwh": 0,
      "wechselrichter": "Huawei",
      "mikrowechselrichter": false,
      "preis": 4900,
      "preisart": "bar",
      "ivaEnthalten": true,
      "garantie": { "wechselrichterJahre": 10 },
      "enthalten": ["montage", "verkabelung", "dgeg"],
      "quelle": "Neuer Anbieter – Preisliste (01.12.2026)",
      "quelleLink": "https://www.beispiel.pt/precos",
      "quelleDatum": "2026-12-01",
      "anfrageLink": "https://www.beispiel.pt"
    }
  ],
```

**Ein Paket entfernen:** Den Block von `{` bis `}` löschen, dazu das Komma davor bzw. danach. Am Ende der Liste darf **kein** Komma vor `]` stehen.

---

## Regeln

- **Nur Preise, die der Anbieter selbst veröffentlicht** (Website, Preisliste, Beispielangebot). Nichts schätzen und nichts aus Foren übernehmen.
- **Immer Quelle, Link und Datum** angeben.
- **Keine Preise von vor dem 1. Juli 2025.** Damals galten 6 % IVA statt 23 %.
- Ist unklar, ob IVA enthalten ist: `"ivaEnthalten": null`. Die App zeigt dann einen Hinweis.

---

## Wenn Actions ein rotes X zeigt

1. Tippe auf den roten Lauf und dann auf den Schritt **„Tests“**.
2. Such nach **`marktpreise`**. Die Meldung sagt dir genau, was falsch ist, zum Beispiel:
   - `Paket 7 (EDP – Kit …): „preis“ fehlt oder ist keine Zahl …` → du hast wahrscheinlich `"4.440"` statt `4440` geschrieben.
   - `„enthalten“: „Gerüst“ ist unbekannt` → nimm das erlaubte Wort `geruest`.
   - `Preis pro kWp wäre 148 € …` → vermutlich fehlt eine Ziffer im Preis.
3. Wenn da etwas wie **`Unexpected token`** oder **`JSON`** steht, stimmt die Schreibweise nicht. Typische Ursachen:
   - zwischen zwei Paketen fehlt ein Komma, oder vor `]` bzw. `}` steht eins zu viel
   - ein Anführungszeichen fehlt, z. B. `"preisart": "bar`
   - es wurden typografische Anführungszeichen „ “ statt `"` verwendet (passiert beim Kopieren aus Texten)
   - `true`, `false` und `null` stehen in Anführungszeichen (sie dürfen keine haben)
4. Korrigiere die Datei mit dem Stift und speichere erneut.
