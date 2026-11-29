# Fachwissen: Photovoltaik in der Algarve

**Stand der Recherche: 28. November 2026 (Abschnitte 14–15: 29. November 2026).** Regeln, Steuern und Preise ändern sich. Vor jeder Veröffentlichung prüfen und das Datum in der App („Stand“) anpassen.
Zahlen ohne Quelle sind als **[Annahme]** markiert und müssen im Code als editierbare Annahme mit `// TODO: Quelle prüfen` umgesetzt werden.

---

## 1. Steuern (IVA = Mehrwertsteuer)

| Zeitraum | IVA auf Lieferung + Installation von PV-Modulen (Festland/Algarve) |
|---|---|
| bis 30.06.2022 | 23 % |
| 01.07.2022 – 30.06.2025 | **6 %** (ermäßigter Satz, Liste I, Posten 2.37 CIVA) |
| seit 01.07.2025 | **23 %** |

- Seit 1. Juli 2025 gelten für Klimaanlagen, Solarthermie, PV-Module und Windturbinen wieder 23 % statt 6 %. (ECO/Lusa, Juni 2025)
- In den Haushaltsverhandlungen 2026 wurden alle Anträge der Parteien zur Senkung der IVA auf Solarpanels abgelehnt. (Observador)
- Der Haushaltsentwurf 2027 (OE2027) liegt dem Parlament vor. **Vor dem Release prüfen, ob sich der Satz ändert.**
- Madeira und Azoren haben eigene Sätze. Die App ist nur für das Festland (Algarve) gedacht: Standard **23 %**, editierbar.
- **Für die App wichtig:** Viele Angebote nennen Nettopreise. Beispiel: 14.800 € zzgl. 23 % IVA = **18.204 €** brutto und damit teurer als 17.000 € inkl. IVA. → Diese Beispielrechnung als Unit-Test verwenden.

## 2. Anmeldung / Genehmigung (Autoconsumo, UPAC)

Rechtsgrundlage: Decreto-Lei 15/2022 in der Fassung von Decreto-Lei 130/2026.

| Installierte Leistung | Verfahren |
|---|---|
| bis 800 W **ohne** Einspeisung | keine Anmeldung |
| bis 800 W **mit** Einspeisung | Comunicação prévia (Voranmeldung, DGEG-Portal) |
| > 800 W bis 30 kW | Comunicação prévia (DGEG-Portal) |
| > 30 kW bis 1 MW | Registo prévio + Certificado de exploração |
| > 1 MW | Produktions- und Betriebslizenz |

- Die 800-W-Grenze gilt seit 28.08.2026 (vorher 700 W). (Doutor Finanças, Okt. 2026)
- Typische Hausanlagen (3–15 kWp) → **Comunicação prévia**. Ein gutes Angebot enthält diese Anmeldung. Wenn nicht → Red Flag.
- Netzbetreiber auf dem Festland: E-REDES.

## 3. Überschuss verkaufen (Einspeisung)

- In Portugal gibt es **kein Net-Metering**. Überschuss wird zu einem niedrigen Preis verkauft. Eigenverbrauch ist daher viel wertvoller als Einspeisung.
- Es gibt keinen gesetzlich festgelegten Preis. Er wird frei verhandelt, fix oder an den Großhandelspreis (OMIE) gekoppelt. (Doutor Finanças)
- Beispiele:
  - Goldenergy: fix **0,03 €/kWh** für UPAC bis 10 kW, nur für eigene Stromkunden. (Goldenergy, standardisiertes Datenblatt)
  - DECO-Community: Festpreise ca. **0,035–0,039 €/kWh**, indexiert ca. **0,005–0,009 €/kWh**.
  - Medienbeispiel: 0,05–0,06 €/kWh (4gnews, 2026), eher optimistisch.
  - **App-Standardwert: 0,03 €/kWh**, editierbar.
- Voraussetzungen und Pflichten:
  - Zähler muss in beide Richtungen messen; die Kosten trägt der Netzbetreiber.
  - **Telecontagem** (Messung der Gesamtproduktion) ist ab **4 kW** Pflicht; die Kosten trägt der Eigentümer.
  - Beim Finanzamt muss eine **Tätigkeit angemeldet** werden (Início de atividade).
  - Einkünfte aus Überschuss bis **1.000 €/Jahr** sind von der IRS befreit (Anlagen bis 1 MW). Pflichten zu IVA und Tätigkeitsanmeldung bleiben bestehen.
  - Laut Lei 29/2026 muss die ERSE ein **kostenloses Vergleichstool** für Aufkäufer (agregadores) bereitstellen. Man kann seinen Stromanbieter behalten und den Überschuss an einen anderen verkaufen.
  - (Alle Punkte: Doutor Finanças, Okt. 2026)

## 4. Förderungen (Stand Nov. 2026)

- **Programa Edifícios + Sustentáveis** (förderte früher PV): beendet, keine neue Phase angekündigt.
- **E-Lar 2. Phase:** für neue Anträge geschlossen (Hinweis des Fundo Ambiental vom 24.03.2026).
- **Neues Gutschein-Programm für PV + Speicher:** im Januar 2026 angekündigt. Im Juli 2026 sagte die Ministerin, ein Start 2026 sei unwahrscheinlich.
- Steuerabzug bei der IRS für PV-Anlagen: **gibt es nicht**.
- → In der App: „Aktuell keine offene Förderung“ mit Stand-Datum und Link zum Fundo Ambiental. **Keine Förderung in die Berechnung einrechnen**, außer der Nutzer gibt sie manuell ein.

## 5. Strompreise

- Regulierter Referenztarif der ERSE 2026: ca. **0,1979 €/kWh**. Im freien Markt ca. **0,22–0,24 €/kWh**. (4gnews 2026)
- Andere Quelle: rund **0,20 €/kWh** inkl. Netzentgelte und Steuern. (simula.pt 2026)
- **App-Standardwert: 0,21 €/kWh**, mit Hinweis „Wert von deiner Stromrechnung eintragen“.
- Strompreissteigerung pro Jahr: **[Annahme] 2 %**, editierbar.

## 6. Ertrag (Produktion)

- Spezifischer Ertrag Alentejo/Algarve bei Südausrichtung: ca. **1.700 kWh/kWp/Jahr**. (simula.pt)
- The Portugal News nennt für die Algarve ca. 7.000 kWh/Jahr für 5 kWp, also ca. **1.400 kWh/kWp**.
- → Realistischer Korridor **1.400–1.700 kWh/kWp**. **App-Standardwert: 1.600 kWh/kWp** bei Süd und ohne Verschattung.
- **Red Flag:** Wenn der Anbieter mehr als **1.850 kWh/kWp** angibt (Annahme: Obergrenze über dem besten Quellwert).
- Ausrichtungsfaktoren **[Annahme]**: Süd 1,00 · SO/SW 0,95 · Ost/West 0,85 · Flachdach mit Aufständerung 0,92
- Verschattungsfaktoren **[Annahme]**: keine 1,00 · leicht 0,90 · stark 0,75
- Moduldegradation **[Annahme]**: 0,4 %/Jahr (übliche Herstellerangaben 0,4–0,55 %)
- Algarve: über 3.000 Sonnenstunden pro Jahr. (The Portugal News)

## 7. Verbrauch

- Ein durchschnittlicher Algarve-Haushalt verbraucht **6.000–8.000 kWh/Jahr**, je nach Heizung, Kühlung und Geräten. (The Portugal News)
- Pool, Klimaanlage und E-Auto erhöhen den Verbrauch stark. Abfragen und in der Empfehlung berücksichtigen.

## 8. Marktpreise (Plausibilitätskorridor)

Anlagen schlüsselfertig, ohne Speicher:

| Größe | Preis | Quelle |
|---|---|---|
| 3 kWp | 4.000–6.000 € (inkl. Legalisierung) | simula.pt 2026 |
| 3 kWp | 4.500–6.000 € | 4gnews 2026 (Lissabon/Porto/Coimbra) |
| 4 kWp | 5.500–7.500 € | 4gnews 2026 |
| 5 kWp | 6.500–9.000 € | 4gnews 2026 |
| 5 kWp | 6.000–8.000 € | The Portugal News (Algarve, 2025) |

→ **Korridor ohne Speicher ca. 1.300–2.000 €/kWp.** Größere Anlagen sind pro kWp günstiger.
Ob diese Preise IVA enthalten, sagen die Quellen nicht eindeutig. Als Bruttopreise behandeln, `// TODO: Quelle prüfen`.

Speicher:
- Ein Speicher erhöht den Preis um **2.000–4.000 €**. (4gnews 2026)
- Listenpreise SotySolar (eine Produktreihe): 5 kWh **4.180 €** · 10 kWh **6.410 €** · 15 kWh **8.828 €**. Das sind ca. **590–840 €/kWh**; kleine Speicher sind pro kWh teurer.
- Speicher-Wirkungsgrad: ca. **90 %**. (4gnews, Beispielrechnung)
- Vollzyklen pro Jahr **[Annahme]**: 250–300; Standardwert 280.
- **Wichtig für die Empfehlung:** Ein Speicher lohnt sich nur bis zur Größe des typischen täglichen Überschusses bzw. Nachtverbrauchs. Ein zu großer Speicher bedeutet bezahlte Kapazität, die nie geladen wird (4gnews).

Einordnung der Beispielangebote des Nutzers (14.800 € / 17.000 €): Das liegt deutlich über dem Korridor für reine PV-Anlagen. Wahrscheinlich enthalten die Angebote einen großen Speicher, eine große Anlage oder Extras wie Wallbox oder Backup. Genau das soll die App auseinandernehmen.

## 9. Komponenten – Orientierung

**[Annahme] Orientierung aus Marktkenntnis, keine offizielle Einstufung.** In der App als „bekannte Marke“ markieren, nicht als „gut“ oder „schlecht“. Unbekannte Marken sind nicht automatisch schlecht; dann Garantie und Händler in Europa prüfen.

- Module (große, etablierte Hersteller): Jinko, LONGi, Trina, JA Solar, Aiko, Canadian Solar
- Wechselrichter: Huawei, SMA, Fronius, SolarEdge, Sungrow, GoodWe, Growatt, Deye; Mikrowechselrichter: Enphase
- Speicher: Huawei LUNA2000, BYD (HVS/HVM), Pylontech, Fronius Reserva, Tesla Powerwall
- Garantien als Richtwerte **[Annahme]**: Modul-Produktgarantie 12–25 Jahre, Leistungsgarantie 25–30 Jahre (≥ 80–87 % am Ende), Wechselrichter 10+ Jahre, Speicher 10 Jahre, Montage durch den Installateur ≥ 2 Jahre

## 10. Algarve-Besonderheiten

- **Saharastaub:** Kann sich auf den Modulen ablagern; regelmäßiges Reinigen ist nötig. (The Portugal News) → Reinigung/Wartung im Leistungsumfang abfragen, Wartungskosten als Annahme (**[Annahme]** 100 €/Jahr).
- **Salzluft an der Küste:** **[Annahme]** Module mit Salznebel-Zertifizierung **IEC 61701** und korrosionsfeste Unterkonstruktion (Edelstahl oder eloxiertes Aluminium) bevorzugen. Red Flag bei Küstennähe ohne diese Angabe.
- **Hitze:** Hohe Modultemperaturen senken den Ertrag leicht; der Temperaturkoeffizient (%/°C) ist ein Qualitätsmerkmal im Experten-Modus.
- **Wind:** Statik und Befestigung bei exponierten Lagen abfragen.

## 11. Anbieter in der Algarve (Startliste für `src/data/installers.ts`)

**Hinweis für die App:** Die Liste ist eine Orientierung, keine Empfehlung und nicht vollständig. Angaben vor der Nutzung prüfen; der Nutzer kann Anbieter frei hinzufügen.

| Anbieter | Sitz / Gebiet | Hinweise | Web |
|---|---|---|---|
| 7 Skills Solar Systems | Praia da Luz (Lagos); Lagos, Burgau, Salema, Portimão, Lagoa, Aljezur, Vila do Bispo, Sagres, Monchique | Kostenlose Besichtigung und Angebot | solar.7skills.pt |
| Tecnisul | Lagos / Portimão, Barlavento | Wohnhäuser und Firmen, eigene Teams | tecnisul.pt |
| Voltaicos (Dínamo Radioso Lda) | Guia (Albufeira); ganze Algarve inkl. Lagos | Module, Speicher, Carports, Wallbox, Off-Grid; spricht DE/EN/NL/FR/PT | voltaicos.pt |
| Visky – Sistemas Ecológicos de Energia | Filialen in Lagos, Almancil, Aljezur | 33 Jahre in der Algarve; PV, Wärmepumpen, Klima | viskysolar.com |
| Solar Algarve (GdeG Renewable Energy Lda) | Monchique | Speicher im Angebot | solar-algarve.com |
| Solartec Algarve | Ferragudo (Lagoa) | Speicher im Angebot | solartecalgarve.com |
| Sunlift | Aljezur | kleinere Anlagen | sunlift.net |
| Algarve Seasons | Faro, Albufeira, Lagos, Portimão, Tavira | Installation und Service | algarveseasons.com |
| DS Climaservice | Lagos, Portimão, Lagoa, Aljezur, Burgau, Sagres | v. a. Klima/Wärmepumpen, auch PV | dsclimaservice.pt |

Landesweite Anbieter (meist mit eigenem Stromvertrag kombiniert): EDP, Galp, Goldenergy, Iberdrola, Endesa, Repsol. Vermittlungsplattform: SotySolar.

## 12. Fragenliste für Anbieter (in der App exportierbar)

1. Ist der Preis **inkl. 23 % IVA**?
2. Welche Module, welcher Wechselrichter, welcher Speicher (genaues Modell, **nutzbare** kWh)?
3. Erwartete Jahresproduktion in kWh, und wie wurde sie berechnet (Ausrichtung, Verschattung)?
4. Sind **DGEG-Anmeldung**, Zähler/Telecontagem und Zählerschrank-Anpassung enthalten?
5. Welche Garantien gibt es (Produkt, Leistung, Wechselrichter, Speicher), und wie lange garantiert ihr selbst auf die Montage?
6. Wer kümmert sich bei einem Defekt, und wie schnell?
7. Wie hoch ist die Anzahlung, und wann wird der Rest fällig?
8. Sind Reinigung oder Wartung enthalten, und was kosten sie?
9. Haben die Module eine Salznebel-Zertifizierung (IEC 61701), und woraus ist die Unterkonstruktion?
10. Hilft ihr beim Verkauf des Überschusses (Aufkäufer, Anmeldung beim Finanzamt)?
11. Funktioniert der Speicher als Notstrom bei Stromausfall?
12. Ist eine Monitoring-App enthalten?

## 14. Öffentliche Richtpreise von Anbietern (Stand 29.11.2026)

Echte Angebote sind immer individuell (Besichtigung, Dach, Verbrauch). Mir ist keine öffentliche Schnittstelle bekannt, über die Anbieter Preise bereitstellen. In die App kommen deshalb nur **Preise, die Anbieter selbst veröffentlichen**.

### 14.1 Goldenergy
- Preis pro Wp **inkl. 23 % IVA** je Modulanzahl, Module mit **450 Wp**, Wechselrichter **GoodWe**, Monitoring per App (SEMS+), Behördengänge inklusive. Garantien: 10 Jahre Modul (Fertigung), **5 Jahre Wechselrichter**, 85 % Leistung nach 25 Jahren. (Goldenergy-Blog, 22.10.2025)
- €/Wp: 2 Module 2,00 € · 3 Module 1,84 € · 4 Module 1,60 € · 6 Module 1,47 € · 8 Module 1,35 € · 10 Module 1,28 €
- Daraus Paketpreise (Module × 450 Wp × €/Wp): 1.800 € · 2.484 € · 2.880 € · 3.969 € · 4.860 € · 5.760 €
- Aktionsrabatt bei Barzahlung (100–500 €, als Gutschrift auf der Stromrechnung) ist **nicht** eingerechnet.

### 14.2 EDP
- Beispielangebote (PDF) der EDP, Preise inkl. IVA, **Gesamtbetrag bei 60 Monatsraten** (der Barpreis kann niedriger sein):
  - Kit Energia Solar EDP, 6 Module, 2,70 kWp, Mikrowechselrichter: **4.440 €** (96 Raten: 4.800 €). Beispielangebot vom 27.04.2026.
  - Kit Energia Solar EDP, 8 Module, 3,36 kWp: **5.460 €** (96 Raten: 5.856 €). Beispielangebot vom 24.03.2026.
- Enthalten: Check-up und Modulreinigung sowie verlängerte Installationsgarantie. Ab 8 Modulen oder mit Speicher macht EDP vorher eine Besichtigung.

### 14.3 SotySolar
- „Ab“-Preise für ein Haus mit ca. 100 m², Süddach 25–30° (Artikel vom 30.04.2026, geändert 04.05.2026):
  - 2.000–4.000 kWh/Jahr: 4–6 Module, **ab 2.350 €**
  - 4.000–6.000 kWh/Jahr: 7–10 Module, **ab 3.500 €**
  - 6.000–8.000 kWh/Jahr: 10–16 Module, **ab 4.600 €**
  - Mit Speicher ab 6.000 €.
- **Die Quelle sagt nicht, ob IVA enthalten ist**, und nennt keine Modulleistung → in der App nicht übernehmbar, Hinweis „IVA nicht angegeben“.

### 14.4 Ohne veröffentlichte Preise
- Galp und Iberdrola: Preise nur über Online-Rechner. Ältere Preise in Vergleichsportalen stammen teils aus der Zeit mit 6 % IVA → nicht übernehmen.
- Installateure in der Algarve (Abschnitt 11): Preis auf Anfrage.

### 14.5 Weitere Marktübersichten 2026 (nur zur Einordnung, nicht als Paket)
- 3 kW: 3.500–5.000 € · 4,5 kW: 4.500–6.500 € · 6 kW: 6.000–8.500 € · 8 kW + 10 kWh Speicher: 11.000–14.000 €; 10 kWh Speicher: +3.500–5.500 €. (energiasolarfotovoltaica.org, 2026)
- 8+ kWp: ca. 1.250 €/kWp. (casamaiseficiente.pt, 2026)

## 15. Landwirtschaft

- **IFAP, Aufruf AAC n.º 04/2026** (veröffentlicht 01.10.2026, offen seit 08.10.2026 bis das Budget von 7,3 Mio. € aufgebraucht ist, Reihenfolge des Eingangs): Zuschuss, nicht rückzahlbar, **80 % fester Referenzbeträge**: Module **360 €/kW**, Speicher **280 €/kWh**, Energieaudit 400 €, Frequenzumrichter 104 €/kW u. a.; max. **50.000 € pro Betrieb** (De-minimis). Berechtigt: Milchbetriebe (Budget seit 16.10.2026 aufgebraucht) und Erzeuger mit Verpflichtungen in „Uso Eficiente da Água“ für 2025. Nur Ausgaben **nach** dem Antrag zählen. Antrag online bei ifap.pt.
- **LEADER (PEPAC), „Pequenos investimentos na exploração agrícola“**: Investitionen 2.000–50.000 € je Betrieb; in der Algarve über die lokalen Aktionsgruppen **Vicentina** (Barlavento) und **In Loco** (Algarve Central). Aufrufe öffnen und schließen regelmäßig → vor dem Kauf prüfen.
- PEPAC national: Stand 29.09.2026 kein offener Aufruf für produktive Investitionen gefunden (JP Solar Solutions).
- Anlagen **über 30 kW bis 1 MW**: registo prévio und certificado de exploração statt comunicação prévia (Abschnitt 2).
- **Solarpumpen** für Brunnen und Bewässerung laufen tagsüber direkt mit dem Solarstrom, meist ohne Speicher (Goldenergy-Blog). Auslegung nach Förderhöhe und Wassermenge durch Fachbetrieb.

## 13. Quellen

- ECO / Lusa (11.06.2025): IVA steigt am 01.07.2025 von 6 % auf 23 % – https://eco.sapo.pt/2025/06/11/instaladores-querem-prolongamento-do-iva-a-6-para-ar-condicionado/
- Portal das Finanças, U-Tax Parecer técnico 1/2025 (Posten 2.37, Laufzeit bis 30.06.2025) – https://info.portaldasfinancas.gov.pt/pt/U-Tax/Publicacoes/pareceres1/U-Tax-Parecer-tecnico-1-2025.pdf
- Observador: OE2026, Anträge zur IVA-Senkung auf PV abgelehnt – https://observador.pt/especiais/nem-chocalhos-nem-presunto-iva-reduzido-so-para-a-caca-muitas-medidas-para-as-ilhas-em-novo-dia-de-vitorias-para-o-governo-no-oe/
- Doutor Finanças (Okt. 2026): Anmeldung, DL 130/2026, Überschussverkauf, Lei 29/2026 – https://www.doutorfinancas.pt/?p=213476
- Goldenergy, Datenblatt Überschussverkauf – https://goldenergy.pt/resources/data/website/documentos/ficha-normalizada-excedentes.pdf
- DECO Proteste Community, Preis für Überschuss – https://www.deco.proteste.pt/comunidades/energias-renovaveis/produzir-eletricidade/conversation/5185/preco-da-compensacao-por-excedente
- Goldenergy: Steuervorteile 2026 (keine IRS-Absetzung) – https://goldenergy.pt/blog/autoconsumo/beneficios-fiscais-paineis-solares/
- Repsol: Förderprogramme 2026 (E-Lar geschlossen) – https://www.repsol.pt/particulares/assessoramento/programa-de-apoio-a-edificios-mais-sustentaveis-2023/
- HR Portugal / Lusa (05.07.2026): Start des PV-Förderprogramms 2026 unwahrscheinlich – https://hrportugal.sapo.pt/?p=461849
- 4gnews (2026): Preise, Strompreis, Speicher – https://4gnews.pt/vais-instalar-paineis-solares-fizemos-as-contas-antes-de-gastares-dinheiro/ und https://4gnews.pt/isto-pode-baixar-a-tua-conta-da-luz-mas-sera-que-compensa/
- simula.pt: Ertrag nach Region, Preis 3 kWp – https://simula.pt/simuladores/simulador_paineis_solares
- The Portugal News: Verbrauch Algarve, Ertrag, Preise – https://theportugalnews.com/news/2025-04-03/is-solar-the-answer-to-high-energy-prices-in-portugal/96672
- The Portugal News: Saharastaub, Sonnenstunden – https://www.theportugalnews.com/br/noticias/2024-11-29/paineis-solares-no-algarve-investimento-inteligente-ou-desperdicio-de-dinheiro-descubra-os-fatos/230095
- Anbieter: jeweilige Webseiten (siehe Tabelle) sowie ENF-Solar-Verzeichnis – https://www.enfsolar.com/directory/installer/Portugal
- Goldenergy – Novos painéis solares (22.10.2025): https://goldenergy.pt/blog/?p=8530
- EDP – Exemplo de proposta (27.04.2026): https://www.edp.pt/media/boci4z0r/2026-04-27_43257_edp-simula%C3%A7%C3%A3o-energia-solar.pdf
- EDP – Exemplo de proposta (24.03.2026): https://www.edp.pt/media/shrnmpmc/2026-03-24_43088_edp-simula%C3%A7%C3%A3o-energia-solar.pdf
- SotySolar – Painéis solares: preços em 2026: https://sotysolar.pt/blog/quanto-custa-colocar-paineis-solares
- energiasolarfotovoltaica.org – Painéis solares para casa em 2026: https://energiasolarfotovoltaica.org/economia/paineis-solares-para-casa-2026/
- casamaiseficiente.pt – Autoconsumo 2026: https://www.casamaiseficiente.pt/artigos/paineis-solares-autoconsumo-2026
- IFAP – Aviso AAC n.º 04/2026: https://www.ifap.pt/portal/documents/d/guest/aac_4_2026_eficiencia_energetica_01102026_signed
- JP Solar Solutions – Apoios (Stand 28.11.2026): https://www.jpsolarsolutions.pt/apoios-e-financiamentos/
- Postal do Algarve – GAL Vicentina: https://postal.pt/algarve/vicentina-apresenta-edl-e-abre-aviso-para-pequenos-investimentos-agricolas/
- Agroportal – In Loco, GAL Algarve Central (02.10.2025): https://www.agroportal.pt/?p=1200947
- Goldenergy – bombeamento solar: https://goldenergy.pt/blog/?p=5865
