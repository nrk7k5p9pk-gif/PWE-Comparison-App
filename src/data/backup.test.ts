import { describe, expect, it } from 'vitest';
import { defaultProfile } from './defaults';
import { demoOffers } from './demoOffers';
import { EMPTY_OVERRIDES } from './evaluate';
import { backupFileName, createBackup, dataUrlToBlob, parseBackup } from './backup';

const state = {
  profile: { ...defaultProfile(), annualConsumptionKwh: 9000 },
  offers: demoOffers().map((o, i) =>
    i === 0
      ? {
          ...o,
          attachments: [{ id: 'att-1', name: 'angebot.pdf', type: 'application/pdf', size: 3 }],
        }
      : o,
  ),
  compareIds: ['demo-a', 'demo-b'],
  calc: { ...EMPTY_OVERRIDES, weights: { price: 40 } },
};

describe('Datensicherung', () => {
  it('Export → Import ergibt dieselben Daten (inkl. Anhang)', async () => {
    const files: Record<string, Blob> = { 'att-1': new Blob(['PDF'], { type: 'application/pdf' }) };
    const backup = await createBackup(
      state,
      async (id) => files[id],
      '0.5.0',
      new Date('2026-11-28T10:00:00Z'),
    );
    expect(backup.attachments).toHaveLength(1);
    const parsed = parseBackup(JSON.stringify(backup));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.backup.profile.annualConsumptionKwh).toBe(9000);
    expect(parsed.backup.offers.map((o) => o.id)).toEqual(['demo-a', 'demo-b', 'demo-c']);
    expect(parsed.backup.compareIds).toEqual(['demo-a', 'demo-b']);
    expect(parsed.backup.calc.weights).toEqual({ price: 40 });
    const blob = dataUrlToBlob(parsed.backup.attachments[0]?.dataUrl ?? '');
    expect(blob.type).toBe('application/pdf');
    expect(await blob.text()).toBe('PDF');
  });

  it('Dateiname mit Datum', () => {
    expect(backupFileName(new Date('2026-11-28T10:00:00Z'))).toBe(
      'solarcheck-backup-2026-11-28.json',
    );
  });

  it('lehnt ungültige Dateien ab, bevor etwas ersetzt wird', () => {
    expect(parseBackup('kein json')).toEqual({ ok: false, error: 'invalidJson' });
    expect(parseBackup('{"format":"etwas anderes"}')).toEqual({ ok: false, error: 'wrongFormat' });
    expect(parseBackup('{"format":"solarcheck-backup","version":99}')).toEqual({
      ok: false,
      error: 'newerVersion',
    });
    expect(
      parseBackup('{"format":"solarcheck-backup","version":1,"profile":{},"offers":[{"x":1}]}'),
    ).toEqual({ ok: false, error: 'invalidData' });
  });

  it('ergänzt fehlende Felder älterer Sicherungen', () => {
    const parsed = parseBackup(
      JSON.stringify({
        format: 'solarcheck-backup',
        version: 1,
        profile: {},
        offers: [{ id: 'x', installer: 'Alt' }],
      }),
    );
    expect(parsed.ok && parsed.backup.offers[0]?.attachments).toEqual([]);
    expect(parsed.ok && parsed.backup.calc).toEqual(EMPTY_OVERRIDES);
  });
});
