# Rechtliches: was vor der Veröffentlichung fehlt

Die App hat jetzt unter **Mehr → Rechtliches** vier Seiten:

- Impressum
- Datenschutz
- Nutzungsbedingungen (mit Haftungsausschluss und Neutralitätshinweis)
- Open-Source-Lizenzen

Die Texte sind auf Englisch, Deutsch und Portugiesisch fertig. Es fehlen nur die **Angaben zum Betreiber**. Sie kommen in eine einzige Datei: **`src/data/betreiber.json`**.

> Kein Ersatz für eine Rechtsberatung. Lasst die fertigen Seiten vor dem Start einmal von einer Anwältin oder einem Anwalt in Portugal prüfen.

---

## 1. Diese Angaben braucht ihr vom Betreiber

| Feld in `betreiber.json` | Was hinein kommt | Beispiel |
|---|---|---|
| `name` | Firmenname oder voller Name | `"Sol Consult Lda."` |
| `rechtsform` | Rechtsform (optional) | `"Sociedade por quotas"` |
| `nif` | Steuernummer (NIF/NIPC), 9 Ziffern | `"512345678"` |
| `adresse` | Postanschrift | `"Rua do Sol 1, 8600-000 Lagos"` |
| `email` | Kontakt-E-Mail | `"info@beispiel.pt"` |
| `telefon` | Telefon (optional) | `"+351 282 000 000"` |
| `website` | Website (optional), mit `https://` | `"https://beispiel.pt"` |
| `verkauftSelbstSolaranlagen` | Verkauft oder installiert der Betreiber selbst Solaranlagen? | `true` oder `false` |
| `erhaeltProvisionen` | Bekommt er Provisionen oder Vermittlungsgebühren von Firmen in der App? | `true` oder `false` |
| `verbindungZuAnbietern` | Nur wenn eine der beiden Fragen `true` ist: Die Verbindung in einem Satz pro Sprache | `"de": "Sol Consult erhält eine Vermittlungsgebühr von …"` |
| `livroDeReclamacoes` | Link zum elektronischen Beschwerdebuch, falls die Firma registriert ist | `"https://www.livroreclamacoes.pt/…"` |
| `hosting` | Wer die App ausliefert. Bei GitHub Pages so lassen, sonst Name des Hosters und Link zu dessen Datenschutzerklärung. | `"name": "Netlify, Inc."` |
| `stand` | Datum der letzten Änderung | `"2026-12-05"` |

Fertig formuliert in Englisch, zum Weiterschicken:

```
For the legal pages of the app I need:
1. Company/person name, legal form, NIF/NIPC, address, contact email (phone and website optional).
2. Do you sell or install solar systems yourself? (yes/no)
3. Do you get any commission or referral fee from any installer in the app? (yes/no)
   If yes: one sentence describing the relationship.
4. Is your business registered with the Livro de Reclamações Eletrónico? If yes, the link.
5. Where will the app be hosted (GitHub Pages, Netlify, your own web host …)?
```

## 2. So tragt ihr sie ein (iPad, im Browser)

Das geht genauso wie bei den Marktpreisen (`docs/MARKTPREISE-BEARBEITEN.md`):

1. Auf github.com im Repo `src`, dann `data`, dann `betreiber.json` öffnen.
2. Auf den **Stift** tippen.
3. Die Werte zwischen die Anführungszeichen schreiben. `true`, `false` und `null` schreibt ihr **ohne** Anführungszeichen.
4. **Commit changes** tippen.
5. Unter **Actions** prüfen: Ein grüner Haken heißt alles gut. Ein rotes X zeigt eine deutsche Fehlermeldung, z. B. „„nif“ muss aus 9 Ziffern bestehen“.

Sobald alles eingetragen ist, verschwindet im Impressum der Hinweis „Die Angaben zum Betreiber werden vor der Veröffentlichung ergänzt“. Unter den Nutzungsbedingungen erscheint dann automatisch der passende Neutralitätshinweis.

## 3. Sicherung: keine Veröffentlichung ohne Pflichtangaben

Wird die App unter einer **eigenen Domain** veröffentlicht (Repository-Variable `BASE_PATH`, siehe `HANDOVER.md` Abschnitt 8), prüft GitHub vor jeder Veröffentlichung, ob alle Pflichtangaben in `betreiber.json` stehen. Fehlt etwas, wird nicht veröffentlicht. Die Fehlermeldung nennt die fehlenden Felder.

Die Vorschau unter `github.io` funktioniert weiter wie bisher, auch ohne die Angaben.

## 4. Checkliste vor dem Start

- [ ] `betreiber.json` vollständig ausgefüllt
- [ ] **Markenname geprüft.** „SOLARCHECK“ ist bereits als Marke eingetragen: Phoenix Contact GmbH & Co. KG hält eine internationale Registrierung in den Klassen 9, 37 und 42, darunter Installation und Reparatur von Photovoltaikanlagen (gefunden am 30.11.2026 im US-Register, Reg.-Nr. 4204105). Ob sie auch in der EU oder in Portugal gilt, muss im EUIPO- und INPI-Register geprüft werden. **Vor dem Start klären oder einen anderen Namen wählen.**
- [ ] Livro de Reclamações: Link eingetragen, falls die Firma dazu verpflichtet ist
- [ ] Anwältin oder Anwalt hat Impressum, Datenschutz und Nutzungsbedingungen geprüft
- [ ] Bei kostenpflichtigen Funktionen oder Werbung: Texte neu prüfen lassen. Die jetzigen Texte gehen von einem kostenlosen Angebot ohne Werbung aus.
