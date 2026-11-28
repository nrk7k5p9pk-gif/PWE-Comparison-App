/**
 * Standardwerte und Annahmen für alle Berechnungen.
 *
 * Grundlage: docs/fachwissen-algarve.md (Stand der Recherche: 28.11.2026).
 * Jede Zahl hat einen Quellenkommentar. Werte, die im Fachwissen als [Annahme]
 * markiert sind oder dort ganz fehlen, tragen `// TODO: Quelle prüfen`.
 * Alle Werte sind Standardwerte – der Nutzer kann sie in der App ändern.
 */

/** Datum, auf das sich das Fachwissen bezieht (für die Anzeige „Stand“). */
export const KNOWLEDGE_AS_OF = '2026-11-28';

// ---------------------------------------------------------------------------
// 1. Steuern (IVA)
// ---------------------------------------------------------------------------

/**
 * IVA-Satz für Lieferung + Installation von PV-Anlagen auf dem Festland (Algarve)
 * seit 01.07.2025. Quelle: ECO/Lusa 11.06.2025; Portal das Finanças, U-Tax Parecer 1/2025.
 * Vor Release prüfen, ob der Haushalt 2027 (OE2027) den Satz ändert.
 */
export const DEFAULT_VAT_RATE = 0.23;

/** Historie der IVA-Sätze für PV (Festland). Quelle: Fachwissen Abschnitt 1. */
export const VAT_RATE_HISTORY = [
  { until: '2022-06-30', rate: 0.23 },
  { from: '2022-07-01', until: '2025-06-30', rate: 0.06 },
  { from: '2025-07-01', rate: 0.23 },
] as const;

// ---------------------------------------------------------------------------
// 2. Anmeldung (UPAC) – DL 15/2022 i. d. F. DL 130/2026
// ---------------------------------------------------------------------------

/** Bis zu dieser Leistung ohne Einspeisung keine Anmeldung (seit 28.08.2026). Quelle: Doutor Finanças, Okt. 2026. */
export const REGISTRATION_FREE_LIMIT_W = 800;
/** Bis zu dieser Leistung genügt die Comunicação prévia (DGEG-Portal). Quelle: Doutor Finanças, Okt. 2026. */
export const COMUNICACAO_PREVIA_LIMIT_KW = 30;
/** Bis zu dieser Leistung Registo prévio + Certificado de exploração. Quelle: Doutor Finanças, Okt. 2026. */
export const REGISTO_PREVIO_LIMIT_KW = 1000;

// ---------------------------------------------------------------------------
// 3. Einspeisung
// ---------------------------------------------------------------------------

/**
 * Vergütung für eingespeisten Überschuss. Kein Net-Metering in Portugal; Preis frei verhandelt.
 * Quelle: Goldenergy, standardisiertes Datenblatt (fix 0,03 €/kWh für UPAC bis 10 kW).
 * Vergleichswerte: DECO-Community 0,035–0,039 € (fix), 0,005–0,009 € (indexiert).
 */
export const DEFAULT_FEED_IN_TARIFF_EUR_PER_KWH = 0.03;

/** Ab dieser Leistung ist Telecontagem Pflicht (Kosten trägt der Eigentümer). Quelle: Doutor Finanças, Okt. 2026. */
export const TELECONTAGEM_REQUIRED_FROM_KW = 4;

/** Einkünfte aus Überschussverkauf bis zu diesem Betrag pro Jahr sind IRS-frei. Quelle: Doutor Finanças, Okt. 2026. */
export const IRS_EXEMPT_SURPLUS_INCOME_EUR_PER_YEAR = 1000;

// ---------------------------------------------------------------------------
// 5. Strompreise
// ---------------------------------------------------------------------------

/**
 * Strompreis inkl. Steuern und Netzentgelten. Quellen: 4gnews 2026 (ERSE-Referenz ca. 0,1979 €,
 * freier Markt 0,22–0,24 €), simula.pt 2026 (ca. 0,20 €). App-Standardwert laut Fachwissen.
 */
export const DEFAULT_ELECTRICITY_PRICE_EUR_PER_KWH = 0.21;

/** Strompreissteigerung pro Jahr. [Annahme] laut Fachwissen. */
export const DEFAULT_ELECTRICITY_PRICE_INCREASE_PER_YEAR = 0.02; // TODO: Quelle prüfen

// ---------------------------------------------------------------------------
// 6. Ertrag
// ---------------------------------------------------------------------------

/**
 * Spezifischer Ertrag bei Südausrichtung ohne Verschattung (App-Standardwert laut Fachwissen).
 * Quellen: simula.pt (ca. 1.700 kWh/kWp), The Portugal News (ca. 1.400 kWh/kWp).
 */
export const DEFAULT_SPECIFIC_YIELD_KWH_PER_KWP = 1600;

/** Realistischer Korridor des spezifischen Ertrags. Quellen: simula.pt, The Portugal News. */
export const SPECIFIC_YIELD_CORRIDOR_KWH_PER_KWP = { min: 1400, max: 1700 } as const;

/**
 * Obergrenze für vom Anbieter angegebenen Ertrag – darüber Red Flag.
 * [Annahme] laut Fachwissen: Obergrenze über dem besten Quellwert.
 */
export const CLAIMED_YIELD_RED_FLAG_KWH_PER_KWP = 1850; // TODO: Quelle prüfen

export type RoofOrientation = 'south' | 'southeastSouthwest' | 'eastWest' | 'flat';
export type Shading = 'none' | 'light' | 'heavy';

/** Ausrichtungsfaktoren. [Annahme] laut Fachwissen. Flach = Flachdach mit Aufständerung. */
export const ORIENTATION_FACTORS: Readonly<Record<RoofOrientation, number>> = {
  // TODO: Quelle prüfen
  south: 1.0,
  southeastSouthwest: 0.95,
  eastWest: 0.85,
  flat: 0.92,
};

/** Verschattungsfaktoren. [Annahme] laut Fachwissen. */
export const SHADING_FACTORS: Readonly<Record<Shading, number>> = {
  // TODO: Quelle prüfen
  none: 1.0,
  light: 0.9,
  heavy: 0.75,
};

/** Moduldegradation pro Jahr. [Annahme] laut Fachwissen (Herstellerangaben üblich 0,4–0,55 %). */
export const DEFAULT_MODULE_DEGRADATION_PER_YEAR = 0.004; // TODO: Quelle prüfen

// ---------------------------------------------------------------------------
// 7. Verbrauch
// ---------------------------------------------------------------------------

/** Typischer Jahresverbrauch eines Algarve-Haushalts. Quelle: The Portugal News. */
export const TYPICAL_CONSUMPTION_CORRIDOR_KWH = { min: 6000, max: 8000 } as const;

/** Vorbelegung des Jahresverbrauchs: Mitte des Korridors aus The Portugal News. */
export const DEFAULT_ANNUAL_CONSUMPTION_KWH = 7000;

/**
 * Anteil des Verbrauchs, der tagsüber anfällt (Voreinstellungen für den Schieberegler).
 * Im Fachwissen nicht enthalten → reine Annahme.
 */
export const DAYTIME_SHARE_PRESETS = {
  // TODO: Quelle prüfen
  mostlyAway: 0.3,
  homeOffice: 0.5,
  poolOrAirCon: 0.6,
} as const;

/** Standard-Tagesanteil, wenn der Nutzer nichts angibt. Im Fachwissen nicht enthalten. */
export const DEFAULT_DAYTIME_SHARE = 0.4; // TODO: Quelle prüfen

/**
 * Gleichzeitigkeitsfaktor: Anteil der Produktion, der höchstens direkt verbraucht werden kann,
 * weil Produktion und Verbrauch zeitlich nicht deckungsgleich sind. Im Fachwissen nicht enthalten.
 */
export const DEFAULT_SIMULTANEITY_FACTOR = 0.35; // TODO: Quelle prüfen

// ---------------------------------------------------------------------------
// 8. Marktpreise und Speicher
// ---------------------------------------------------------------------------

/**
 * Plausibilitätskorridor für schlüsselfertige Anlagen ohne Speicher, als Bruttopreis behandelt.
 * Quellen: simula.pt 2026, 4gnews 2026, The Portugal News 2025. Ob die Quellen IVA enthalten,
 * ist nicht eindeutig.
 */
export const MARKET_PRICE_CORRIDOR_EUR_PER_KWP = { min: 1300, max: 2000 } as const; // TODO: Quelle prüfen (IVA enthalten?)

/** Typischer Aufpreis für einen Speicher. Quelle: 4gnews 2026. */
export const BATTERY_ADDON_PRICE_CORRIDOR_EUR = { min: 2000, max: 4000 } as const;

/**
 * Listenpreise einer Speicher-Produktreihe (nutzbare kWh → Preis €). Quelle: SotySolar.
 * Ergibt ca. 590–840 €/kWh; kleine Speicher sind pro kWh teurer.
 * Wird zur Schätzung des Speicheranteils genutzt, wenn das Angebot ihn nicht ausweist.
 */
export const BATTERY_LIST_PRICES: readonly { kwh: number; priceEur: number }[] = [
  { kwh: 5, priceEur: 4180 },
  { kwh: 10, priceEur: 6410 },
  { kwh: 15, priceEur: 8828 },
];

/** Speicher-Wirkungsgrad (Lade-/Entladeverluste). Quelle: 4gnews, Beispielrechnung. */
export const DEFAULT_BATTERY_EFFICIENCY = 0.9;

/** Vollzyklen pro Jahr. [Annahme] laut Fachwissen: 250–300, Standardwert 280. */
export const DEFAULT_BATTERY_FULL_CYCLES_PER_YEAR = 280; // TODO: Quelle prüfen

// ---------------------------------------------------------------------------
// 9. Garantien (Richtwerte für Bewertung und Red Flags)
// ---------------------------------------------------------------------------

/** Richtwerte für Garantien. [Annahme] laut Fachwissen. */
export const WARRANTY_GUIDE = {
  // TODO: Quelle prüfen
  moduleProductYears: { min: 12, max: 25 },
  modulePerformanceYears: { min: 25, max: 30 },
  modulePerformanceEndPercent: { min: 80, max: 87 },
  inverterYearsMin: 10,
  batteryYearsMin: 10,
  installerYearsMin: 2,
} as const;

/** Anzahlung über diesem Anteil → Red Flag. Quelle: CLAUDE.md Abschnitt 4.5 (nicht im Fachwissen). */
export const DOWN_PAYMENT_RED_FLAG_SHARE = 0.3; // TODO: Quelle prüfen

// ---------------------------------------------------------------------------
// 10. Betrieb und Wirtschaftlichkeit
// ---------------------------------------------------------------------------

/** Wartung/Reinigung pro Jahr (Saharastaub). [Annahme] laut Fachwissen. */
export const DEFAULT_MAINTENANCE_COST_EUR_PER_YEAR = 100; // TODO: Quelle prüfen

/**
 * Jahr, in dem der Wechselrichter getauscht wird. Im Fachwissen nicht enthalten;
 * gewählt nach Ablauf einer typischen Garantie (10+ Jahre).
 */
export const DEFAULT_INVERTER_REPLACEMENT_YEAR = 15; // TODO: Quelle prüfen

/** Kosten für den Wechselrichter-Tausch (brutto). Im Fachwissen nicht enthalten. */
export const DEFAULT_INVERTER_REPLACEMENT_COST_EUR = 1500; // TODO: Quelle prüfen

/** Diskontsatz für Barwert und Stromgestehungskosten (LCOE). Im Fachwissen nicht enthalten. */
export const DEFAULT_DISCOUNT_RATE = 0.03; // TODO: Quelle prüfen

/** Betrachtungszeitraum in Jahren (CLAUDE.md 4.3: Gewinn über 20 und 25 Jahre). */
export const DEFAULT_ANALYSIS_YEARS = 25;

// ---------------------------------------------------------------------------
// Gebündelte, editierbare Annahmen
// ---------------------------------------------------------------------------

/** Alle Annahmen, die der Nutzer im Experten-Modus ändern kann. */
export interface Assumptions {
  specificYieldKwhPerKwp: number;
  orientationFactors: Readonly<Record<RoofOrientation, number>>;
  shadingFactors: Readonly<Record<Shading, number>>;
  moduleDegradationPerYear: number;
  electricityPriceIncreasePerYear: number;
  simultaneityFactor: number;
  batteryEfficiency: number;
  batteryFullCyclesPerYear: number;
  maintenanceCostEurPerYear: number;
  inverterReplacementYear: number;
  inverterReplacementCostEur: number;
  discountRate: number;
  analysisYears: number;
}

export const DEFAULT_ASSUMPTIONS: Readonly<Assumptions> = {
  specificYieldKwhPerKwp: DEFAULT_SPECIFIC_YIELD_KWH_PER_KWP,
  orientationFactors: ORIENTATION_FACTORS,
  shadingFactors: SHADING_FACTORS,
  moduleDegradationPerYear: DEFAULT_MODULE_DEGRADATION_PER_YEAR,
  electricityPriceIncreasePerYear: DEFAULT_ELECTRICITY_PRICE_INCREASE_PER_YEAR,
  simultaneityFactor: DEFAULT_SIMULTANEITY_FACTOR,
  batteryEfficiency: DEFAULT_BATTERY_EFFICIENCY,
  batteryFullCyclesPerYear: DEFAULT_BATTERY_FULL_CYCLES_PER_YEAR,
  maintenanceCostEurPerYear: DEFAULT_MAINTENANCE_COST_EUR_PER_YEAR,
  inverterReplacementYear: DEFAULT_INVERTER_REPLACEMENT_YEAR,
  inverterReplacementCostEur: DEFAULT_INVERTER_REPLACEMENT_COST_EUR,
  discountRate: DEFAULT_DISCOUNT_RATE,
  analysisYears: DEFAULT_ANALYSIS_YEARS,
};

// ---------------------------------------------------------------------------
// Warnsignale (CLAUDE.md 4.5) – Schwellen editierbar im Experten-Modus
// ---------------------------------------------------------------------------

export interface RedFlagThresholds {
  /** Marktkorridor €/kWp (ohne Speicher). Quelle: Fachwissen Abschnitt 8. */
  marketPriceMinEurPerKwp: number;
  marketPriceMaxEurPerKwp: number;
  /** Obergrenze für die Ertragsangabe des Anbieters. Fachwissen Abschnitt 6 [Annahme]. */
  claimedYieldMaxKwhPerKwp: number;
  /** Höchste unauffällige Anzahlung (Anteil). CLAUDE.md 4.5. */
  downPaymentMaxShare: number;
  /** Mindest-Montagegarantie des Installateurs in Jahren. Fachwissen Abschnitt 9 [Annahme]. */
  installerWarrantyMinYears: number;
  /** Mindest-Garantie Wechselrichter in Jahren. Fachwissen Abschnitt 9 [Annahme]. */
  inverterWarrantyMinYears: number;
  /** Ab dieser Leistung ist Telecontagem Pflicht. Fachwissen Abschnitt 3. */
  telecontagemFromKw: number;
  /**
   * Speicher gilt als zu groß, wenn er die sinnvolle Größe (typischer täglicher Überschuss bzw.
   * Nachtverbrauch, Fachwissen Abschnitt 8) um mehr als diesen Anteil überschreitet.
   */
  batteryOversizeTolerance: number;
}

export const DEFAULT_RED_FLAG_THRESHOLDS: Readonly<RedFlagThresholds> = {
  marketPriceMinEurPerKwp: MARKET_PRICE_CORRIDOR_EUR_PER_KWP.min,
  marketPriceMaxEurPerKwp: MARKET_PRICE_CORRIDOR_EUR_PER_KWP.max,
  claimedYieldMaxKwhPerKwp: CLAIMED_YIELD_RED_FLAG_KWH_PER_KWP,
  downPaymentMaxShare: DOWN_PAYMENT_RED_FLAG_SHARE,
  installerWarrantyMinYears: WARRANTY_GUIDE.installerYearsMin,
  inverterWarrantyMinYears: WARRANTY_GUIDE.inverterYearsMin,
  telecontagemFromKw: TELECONTAGEM_REQUIRED_FROM_KW,
  batteryOversizeTolerance: 0.25, // TODO: Quelle prüfen – Toleranz ist eine Annahme
};

// ---------------------------------------------------------------------------
// Gesamtbewertung 0–100 (CLAUDE.md 4.4) – Gewichte editierbar im Experten-Modus
// ---------------------------------------------------------------------------

export const SCORE_CATEGORIES = [
  'price',
  'economics',
  'components',
  'warranties',
  'scope',
  'fit',
] as const;
export type ScoreCategory = (typeof SCORE_CATEGORIES)[number];
export type ScoreWeights = Readonly<Record<ScoreCategory, number>>;

/** Gewichte der Kategorien (Summe beliebig, wird normiert). Im Fachwissen nicht enthalten. */
export const DEFAULT_SCORE_WEIGHTS: ScoreWeights = {
  // TODO: Quelle prüfen – Gewichtung ist eine Annahme
  price: 20,
  economics: 30,
  components: 15,
  warranties: 15,
  scope: 10,
  fit: 10,
};

/**
 * Skalen der Bewertung. Im Fachwissen nicht enthalten – bewusst einfach und im Experten-Modus
 * erklärt. Preis: Korridorgrenzen aus dem Fachwissen.
 */
export const SCORE_SCALES = {
  // TODO: Quelle prüfen – alle Skalen sind Annahmen
  /** Amortisation: bis zu so vielen Jahren volle Punkte … */
  paybackBestYears: 6,
  /** … ab so vielen Jahren keine Punkte. */
  paybackWorstYears: 20,
  /** Punkte für eine Komponente: bekannte Marke / andere Marke / nicht angegeben. */
  componentKnown: 100,
  componentOther: 60,
  componentMissing: 30,
  /** Abschlag auf „Passung“, wenn der Speicher zu groß ist. */
  oversizedBatteryFactor: 0.8,
  /** Punktabzug von der Gesamtbewertung je Warnsignal (wichtig / weiteres). */
  redFlagPenaltyHigh: 6,
  redFlagPenaltyMedium: 3,
} as const;

/** Grenzen der Ampel: ab „good“ grün, ab „warn“ gelb, darunter rot. Annahme. */
export const SCORE_BANDS = { good: 75, warn: 50 } as const; // TODO: Quelle prüfen
