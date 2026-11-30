import type { Language } from '../i18n/languages';
import raw from './betreiber.json';

/**
 * Betreiber der App (Impressum, Datenschutz, Nutzungsbedingungen).
 * Die Daten stehen in `betreiber.json` und werden von Hand gepflegt – Anleitung: docs/RECHTLICHES.md.
 */
export interface Operator {
  asOf: string;
  name: string;
  legalForm: string;
  taxId: string;
  address: string;
  email: string;
  phone: string;
  website: string;
  /** Verkauft oder installiert der Betreiber selbst Solaranlagen? `null` = noch offen. */
  sellsSolar: boolean | null;
  /** Bekommt der Betreiber Provisionen oder Vermittlungsgebühren von Anbietern? */
  receivesCommissions: boolean | null;
  /** Beschreibung der Verbindung zu Anbietern (Pflicht, wenn eine der beiden Fragen „ja“ ist). */
  relationship: Record<Language, string>;
  complaintsBookUrl: string;
  hosting: { name: string; privacyUrl: string };
}

export interface OperatorData {
  operator: Operator;
  /** Formfehler in der Datei (falsche Schreibweise) – lassen die Tests scheitern. */
  errors: string[];
}

type Raw = Record<string, unknown>;

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const bool = (v: unknown) => (typeof v === 'boolean' ? v : null);

export function parseOperator(input: unknown): OperatorData {
  const r = (input && typeof input === 'object' ? input : {}) as Raw;
  const errors: string[] = [];
  const rel = (
    r.verbindungZuAnbietern && typeof r.verbindungZuAnbietern === 'object'
      ? r.verbindungZuAnbietern
      : {}
  ) as Raw;
  const hosting = (r.hosting && typeof r.hosting === 'object' ? r.hosting : {}) as Raw;

  for (const key of ['verkauftSelbstSolaranlagen', 'erhaeltProvisionen'] as const) {
    if (r[key] !== null && typeof r[key] !== 'boolean')
      errors.push(`„${key}“ muss true, false oder null sein (ohne Anführungszeichen).`);
  }
  const operator: Operator = {
    asOf: str(r.stand),
    name: str(r.name),
    legalForm: str(r.rechtsform),
    taxId: str(r.nif),
    address: str(r.adresse),
    email: str(r.email),
    phone: str(r.telefon),
    website: str(r.website),
    sellsSolar: bool(r.verkauftSelbstSolaranlagen),
    receivesCommissions: bool(r.erhaeltProvisionen),
    relationship: { de: str(rel.de), en: str(rel.en), pt: str(rel.pt) },
    complaintsBookUrl: str(r.livroDeReclamacoes),
    hosting: { name: str(hosting.name), privacyUrl: str(hosting.datenschutz) },
  };

  if (!/^\d{4}-\d{2}-\d{2}$/.test(operator.asOf))
    errors.push('„stand“ fehlt oder ist kein Datum im Format JJJJ-MM-TT.');
  if (operator.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(operator.email))
    errors.push(`„email“ sieht nicht wie eine E-Mail-Adresse aus: ${operator.email}`);
  for (const [key, url] of [
    ['website', operator.website],
    ['livroDeReclamacoes', operator.complaintsBookUrl],
    ['hosting.datenschutz', operator.hosting.privacyUrl],
  ] as const) {
    if (url && !url.startsWith('https://')) errors.push(`„${key}“ muss mit https:// beginnen.`);
  }
  if (operator.taxId && !/^\d{9}$/.test(operator.taxId.replace(/\s/g, '')))
    errors.push('„nif“ muss aus 9 Ziffern bestehen (portugiesische Steuernummer).');
  return { operator, errors };
}

/** Was vor der Veröffentlichung unter eigener Domain noch fehlt (deutsche Feldnamen). */
export function missingOperatorFields(op: Operator): string[] {
  const missing: string[] = [];
  if (!op.name) missing.push('name');
  if (!op.taxId) missing.push('nif');
  if (!op.address) missing.push('adresse');
  if (!op.email) missing.push('email');
  if (op.sellsSolar === null) missing.push('verkauftSelbstSolaranlagen');
  if (op.receivesCommissions === null) missing.push('erhaeltProvisionen');
  if (hasRelationship(op))
    for (const lang of ['de', 'en', 'pt'] as const)
      if (!op.relationship[lang]) missing.push(`verbindungZuAnbietern.${lang}`);
  if (!op.hosting.name) missing.push('hosting.name');
  if (!op.hosting.privacyUrl) missing.push('hosting.datenschutz');
  return missing;
}

/** Hat der Betreiber ein eigenes geschäftliches Interesse an den Anbietern? */
export function hasRelationship(op: Operator): boolean {
  return op.sellsSolar === true || op.receivesCommissions === true;
}

export const OPERATOR_DATA = parseOperator(raw);
export const OPERATOR = OPERATOR_DATA.operator;
