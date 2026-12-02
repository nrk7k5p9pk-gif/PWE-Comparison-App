# Google Play – Texte, Bilder und Antworten

Alles, was die Play Console für den Store-Eintrag fragt. Zum Kopieren und Einfügen.
Bilder in diesem Ordner neu erzeugen: `npm run android:assets` (Icon, Titelbild),
Screenshots siehe `docs/ANDROID-VEROEFFENTLICHEN.md`.

> **Name:** „SolarCheck“ ist als Marke eingetragen (Phoenix Contact, siehe `docs/RECHTLICHES.md`).
> Vor dem ersten Upload den endgültigen Namen festlegen und hier sowie in `capacitor.config.ts`
> (`appName`) und `android/app/src/main/res/values/strings.xml` anpassen.

## Bilder

| Was Play verlangt                    | Datei                                          |
| ------------------------------------ | ---------------------------------------------- |
| App-Symbol 512 × 512                 | `play-icon-512.png`                            |
| Titelbild (Feature Graphic) 1024×500 | `play-feature-graphic-1024x500.png`            |
| Handy-Screenshots (mind. 2)          | `screenshots/1-home.png` … `4-household.png`   |

Die Screenshots zeigen echte, veröffentlichte Firmenpreise. Falls Google wegen fremder Firmennamen
nachfragt: Sie stammen aus öffentlich veröffentlichten Preislisten, die Quelle steht in der App.

## Kategorie und Kontakt

- **App oder Spiel:** App · **Kategorie:** Haus & Wohnen (House & Home)
- **Kostenlos** · **Keine Werbung** · **Keine In-App-Käufe**
- **E-Mail:** die Kontakt-E-Mail aus `src/data/betreiber.json`
- **Datenschutzerklärung (URL):**
  `https://nrk7k5p9pk-gif.github.io/PWE-Comparison-App/#/legal/privacy`
  (bei eigener Domain entsprechend `https://<domain>/#/legal/privacy`)

## Store-Texte

### Englisch (Standard)

**App-Name (max. 30):** SolarCheck Algarve

**Kurzbeschreibung (max. 80):**
Compare solar offers in the Algarve: price per kWp, payback and warning signs.

**Vollständige Beschreibung:**

Got several quotes for solar panels and can’t tell which one is really better? SolarCheck makes
them comparable – worked out for your own home in the Algarve.

• Installer prices: published prices of installers in the Algarve, calculated for your household.
• Your own quotes: enter the price, VAT, panels and battery in one short form.
• Fair comparison: price incl. VAT, price per kWp, payback time and profit after 25 years.
• Warning signs: missing VAT, unrealistic yield, high deposit, short warranties and more.
• Clear result: a score from 0 to 100 and one plain sentence on which offer fits best.
• Knowledge pages: VAT, registration with DGEG, selling surplus power, batteries, salt air.

Private by design: everything stays on your device. No account, no ads, no tracking.
Works offline. In English, German and Portuguese.

SolarCheck is independent. Installers cannot pay for a better position. The results are
estimates – please confirm details with the installer or a tax adviser.

### Deutsch

**App-Name:** SolarCheck Algarve

**Kurzbeschreibung:**
Solarangebote in der Algarve fair vergleichen: Preis, Amortisation, Warnsignale.

**Vollständige Beschreibung:**

Mehrere Angebote für eine Solaranlage und keine Ahnung, welches wirklich besser ist? SolarCheck
macht sie vergleichbar – gerechnet für dein eigenes Haus in der Algarve.

• Firmenpreise: veröffentlichte Preise von Installateuren in der Algarve, für deinen Haushalt
durchgerechnet.
• Eigene Angebote: Preis, IVA, Module und Speicher in einem kurzen Formular eintragen.
• Fairer Vergleich: Preis inkl. IVA, Preis pro kWp, Amortisation und Gewinn nach 25 Jahren.
• Warnsignale: fehlende IVA-Angabe, unrealistischer Ertrag, hohe Anzahlung, kurze Garantien u. a.
• Klares Ergebnis: Bewertung von 0 bis 100 und ein verständlicher Satz, welches Angebot passt.
• Wissen: IVA, Anmeldung bei der DGEG, Verkauf von Überschuss, Speicher, Salzluft.

Deine Daten bleiben auf deinem Gerät. Kein Konto, keine Werbung, kein Tracking. Funktioniert
offline. Auf Deutsch, Englisch und Portugiesisch.

SolarCheck ist unabhängig. Firmen können keine bessere Platzierung kaufen. Die Ergebnisse sind
Schätzungen – bitte Details beim Anbieter oder Steuerberater bestätigen.

### Portugiesisch

**Nome da aplicação:** SolarCheck Algarve

**Descrição breve:**
Compare propostas solares no Algarve: preço por kWp, retorno e sinais de alerta.

**Descrição completa:**

Recebeu várias propostas para painéis solares e não sabe qual é realmente melhor? O SolarCheck
torna-as comparáveis – calculadas para a sua casa no Algarve.

• Preços das empresas: preços publicados por instaladores no Algarve, calculados para a sua casa.
• As suas propostas: introduza preço, IVA, painéis e bateria num formulário curto.
• Comparação justa: preço com IVA, preço por kWp, prazo de retorno e lucro após 25 anos.
• Sinais de alerta: IVA não indicado, produção irrealista, sinal elevado, garantias curtas e mais.
• Resultado claro: pontuação de 0 a 100 e uma frase simples sobre a proposta mais adequada.
• Informação: IVA, registo na DGEG, venda do excedente, baterias, ar salino.

Os seus dados ficam no seu dispositivo. Sem conta, sem publicidade, sem rastreio. Funciona sem
internet. Em português, inglês e alemão.

O SolarCheck é independente. As empresas não podem pagar por uma posição melhor. Os resultados
são estimativas – confirme os detalhes com o instalador ou um contabilista.

## Antworten für die Play Console („App-Inhalte“)

| Frage                                   | Antwort                                                            |
| --------------------------------------- | ------------------------------------------------------------------ |
| Datenschutzerklärung                    | URL oben                                                           |
| App-Zugriff                             | Alle Funktionen ohne Anmeldung nutzbar                             |
| Werbung                                 | Nein, enthält keine Werbung                                        |
| Einstufung (Fragebogen)                 | Kategorie „Alle anderen App-Typen“; alle Fragen mit Nein → ab 0/3  |
| Zielgruppe                              | 18 Jahre und älter (Hausbesitzer)                                  |
| Datensicherheit: Daten erhoben/geteilt? | **Nein** – alle Eingaben bleiben auf dem Gerät, nichts wird gesendet |
| Behörden-App                            | Nein                                                               |
| Finanzfunktionen                        | „Meine App bietet keine Finanzfunktionen“ (nur Berechnungen)       |
| Gesundheit                              | Nein                                                               |
| Nachrichten-App                         | Nein                                                               |
