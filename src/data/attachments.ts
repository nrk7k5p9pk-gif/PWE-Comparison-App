import { del, get, set } from 'idb-keyval';
import { newId } from './defaults';
import type { AttachmentMeta } from './types';

/**
 * Fotos/PDFs von Angeboten bleiben lokal im Gerät (IndexedDB). Im Angebot selbst stehen nur
 * Name, Typ und Größe; die Datei liegt unter „attachment:<id>“.
 */
const key = (id: string) => `attachment:${id}`;
const available = () => typeof indexedDB !== 'undefined';

export const ACCEPTED_ATTACHMENTS = 'image/*,application/pdf';

export async function storeAttachment(file: File): Promise<AttachmentMeta> {
  const meta: AttachmentMeta = { id: newId(), name: file.name, type: file.type, size: file.size };
  if (available()) await set(key(meta.id), file);
  return meta;
}

export async function loadAttachment(id: string): Promise<Blob | undefined> {
  return available() ? get<Blob>(key(id)) : undefined;
}

export async function deleteAttachment(id: string): Promise<void> {
  if (available()) await del(key(id));
}

/** Datei unter einer bestimmten ID ablegen (beim Import einer Sicherung). */
export async function putAttachment(id: string, blob: Blob): Promise<void> {
  if (available()) await set(key(id), blob);
}
