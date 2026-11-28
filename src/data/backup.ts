import { normalizeOffer } from './defaults';
import type { CalcOverrides } from './evaluate';
import { EMPTY_OVERRIDES } from './evaluate';
import type { HouseholdProfile, Offer } from './types';

/**
 * Datensicherung als JSON (CLAUDE.md 4.7): Haushalt, Angebote, Vergleichsauswahl, eigene
 * Experten-Werte und angehängte Dateien (als data-URL). Nichts verlässt das Gerät, außer der
 * Nutzer gibt die Datei selbst weiter.
 */
export const BACKUP_FORMAT = 'solarcheck-backup';
export const BACKUP_VERSION = 1;

export interface BackupAttachment {
  id: string;
  dataUrl: string;
}

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  appVersion: string;
  profile: HouseholdProfile;
  offers: Offer[];
  compareIds: string[] | null;
  calc: CalcOverrides;
  attachments: BackupAttachment[];
}

export interface BackupState {
  profile: HouseholdProfile;
  offers: Offer[];
  compareIds: string[] | null;
  calc: CalcOverrides;
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('read failed'));
    reader.readAsDataURL(blob);
  });
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const match = /^data:([^;,]*)(;base64)?,(.*)$/s.exec(dataUrl);
  if (!match) throw new Error('invalid data url');
  const [, type = '', base64, data = ''] = match;
  if (!base64) return new Blob([decodeURIComponent(data)], { type });
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type });
}

export async function createBackup(
  state: BackupState,
  loadAttachment: (id: string) => Promise<Blob | undefined>,
  appVersion: string,
  now = new Date(),
): Promise<Backup> {
  const attachments: BackupAttachment[] = [];
  for (const offer of state.offers) {
    for (const a of offer.attachments) {
      const blob = await loadAttachment(a.id);
      if (blob) attachments.push({ id: a.id, dataUrl: await blobToDataUrl(blob) });
    }
  }
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    appVersion,
    profile: state.profile,
    offers: state.offers,
    compareIds: state.compareIds,
    calc: state.calc,
    attachments,
  };
}

export function backupFileName(now = new Date()): string {
  return `solarcheck-backup-${now.toISOString().slice(0, 10)}.json`;
}

export type ParseError = 'invalidJson' | 'wrongFormat' | 'newerVersion' | 'invalidData';
export type ParseResult = { ok: true; backup: Backup } | { ok: false; error: ParseError };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Prüft eine Sicherungsdatei, bevor irgendetwas ersetzt wird. */
export function parseBackup(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'invalidJson' };
  }
  if (!isObject(raw) || raw.format !== BACKUP_FORMAT) return { ok: false, error: 'wrongFormat' };
  if (typeof raw.version !== 'number' || raw.version > BACKUP_VERSION) {
    return { ok: false, error: 'newerVersion' };
  }
  const offers = raw.offers;
  if (
    !isObject(raw.profile) ||
    !Array.isArray(offers) ||
    !offers.every((o) => isObject(o) && typeof o.id === 'string')
  ) {
    return { ok: false, error: 'invalidData' };
  }
  const compareIds = Array.isArray(raw.compareIds)
    ? raw.compareIds.filter((id): id is string => typeof id === 'string')
    : null;
  const attachments = Array.isArray(raw.attachments)
    ? raw.attachments.filter(
        (a): a is BackupAttachment =>
          isObject(a) && typeof a.id === 'string' && typeof a.dataUrl === 'string',
      )
    : [];
  return {
    ok: true,
    backup: {
      format: BACKUP_FORMAT,
      version: raw.version,
      exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : '',
      appVersion: typeof raw.appVersion === 'string' ? raw.appVersion : '',
      profile: raw.profile as unknown as HouseholdProfile,
      offers: (offers as (Partial<Offer> & { id: string })[]).map(normalizeOffer),
      compareIds,
      calc: {
        ...EMPTY_OVERRIDES,
        ...(isObject(raw.calc) ? (raw.calc as Partial<CalcOverrides>) : {}),
      },
      attachments,
    },
  };
}
