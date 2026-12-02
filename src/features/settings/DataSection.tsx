import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { CheckIcon } from '../../components/icons';
import { loadAttachment, putAttachment } from '../../data/attachments';
import type { Backup, ParseError } from '../../data/backup';
import { backupFileName, createBackup, dataUrlToBlob, parseBackup } from '../../data/backup';
import { isNativeApp, shareNativeFile } from '../../lib/native';
import { useData } from '../../store/data';

type Status =
  | { kind: 'idle' }
  | { kind: 'exported' }
  | { kind: 'confirm'; backup: Backup }
  | { kind: 'imported'; count: number }
  | { kind: 'error'; error: ParseError | 'exportFailed' };

/** Daten sichern und übertragen (CLAUDE.md 4.7): JSON-Export und -Import. */
export function DataSection() {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const offerCount = useData((s) => s.offers.length);

  const exportData = async () => {
    try {
      const { profile, offers, compareIds, calc } = useData.getState();
      const backup = await createBackup(
        { profile, offers, compareIds, calc },
        loadAttachment,
        __APP_VERSION__,
      );
      const file = new File([JSON.stringify(backup, null, 2)], backupFileName(), {
        type: 'application/json',
      });
      // Android-App: Teilen-Menü des Geräts. iPad/iPhone: Teilen-Menü („In Dateien sichern“,
      // AirDrop …). Sonst Download.
      if (isNativeApp()) {
        await shareNativeFile(file);
      } else if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: file.name }).catch(() => undefined);
      } else {
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      setStatus({ kind: 'exported' });
    } catch {
      setStatus({ kind: 'error', error: 'exportFailed' });
    }
  };

  const readFile = async (file: File) => {
    const result = parseBackup(await file.text());
    setStatus(
      result.ok
        ? { kind: 'confirm', backup: result.backup }
        : { kind: 'error', error: result.error },
    );
  };

  const applyImport = async (backup: Backup) => {
    for (const a of backup.attachments) await putAttachment(a.id, dataUrlToBlob(a.dataUrl));
    useData.getState().replaceAll(backup);
    setStatus({ kind: 'imported', count: backup.offers.length });
  };

  return (
    <section
      aria-labelledby="data-title"
      className="bg-surface divide-line divide-y overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]"
    >
      <div className="px-5 py-4">
        <h2 id="data-title" className="text-[15px] font-semibold">
          {t('backup.title')}
        </h2>
        <p className="text-ink-muted mt-1 text-[13.5px] leading-snug">{t('backup.text')}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => void exportData()}>
            {t('backup.export')}
          </Button>
          <Button variant="tertiary" chevron={false} onClick={() => input.current?.click()}>
            {t('backup.import')}
          </Button>
          <input
            ref={input}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void readFile(file);
            }}
          />
        </div>
      </div>

      {status.kind !== 'idle' && (
        <div className="px-5 py-4" role="status" aria-live="polite">
          {status.kind === 'exported' && <Ok text={t('backup.exported')} />}
          {status.kind === 'imported' && (
            <Ok text={t('backup.imported', { count: status.count })} />
          )}
          {status.kind === 'error' && (
            <p className="text-coral-ink text-[14.5px] font-medium">
              {t(`backup.error.${status.error}`)}
            </p>
          )}
          {status.kind === 'confirm' && (
            <div>
              <p className="text-[15px] leading-relaxed">
                {t('backup.confirm', { count: status.backup.offers.length, current: offerCount })}
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Button onClick={() => void applyImport(status.backup)}>
                  {t('backup.replace')}
                </Button>
                <Button variant="quiet" onClick={() => setStatus({ kind: 'idle' })}>
                  {t('common.cancel')}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function Ok({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-2 text-[14.5px]">
      <span className="bg-sun grid size-5 place-items-center rounded-full text-[#0b1b2f]">
        <CheckIcon className="size-3.5" strokeWidth={2.6} />
      </span>
      {text}
    </p>
  );
}
