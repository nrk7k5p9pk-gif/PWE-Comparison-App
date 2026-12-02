import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../app/usePreferences';
import { Button } from '../../components/Button';
import { OffersIcon, PlusIcon, TrashIcon } from '../../components/icons';
import { ACCEPTED_ATTACHMENTS, loadAttachment, storeAttachment } from '../../data/attachments';
import type { Offer } from '../../data/types';
import { formatNumber } from '../../lib/format';
import { openBlob } from '../../lib/native';
import type { UpdateOffer } from './OfferFields';

/** Foto/PDF des Angebots anhängen – bleibt lokal im Gerät (CLAUDE.md 4.2). */
export function Attachments({ offer, update }: { offer: Offer; update: UpdateOffer }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState(false);

  const size = (bytes: number) =>
    bytes >= 1_000_000
      ? `${formatNumber(bytes / 1_000_000, language, 1)} MB`
      : `${formatNumber(Math.max(1, Math.round(bytes / 1000)), language)} KB`;

  const open = async (id: string) => {
    const blob = await loadAttachment(id);
    if (!blob) return setError(true);
    const name = offer.attachments.find((a) => a.id === id)?.name ?? 'attachment';
    await openBlob(blob, name).catch(() => setError(true));
  };

  return (
    <div className="px-5 py-4">
      <p className="text-[15px] font-semibold">{t('offer.attachments')}</p>
      <p className="text-ink-muted mt-1 text-[13.5px] leading-snug">{t('offer.attachmentsHint')}</p>
      {offer.attachments.length > 0 && (
        <ul className="divide-line border-line mt-3 divide-y rounded-[16px] border">
          {offer.attachments.map((a) => (
            <li key={a.id} className="flex items-center gap-3 py-1 pr-1 pl-4">
              <OffersIcon className="text-ink-muted size-5 shrink-0" />
              <button
                type="button"
                onClick={() => void open(a.id)}
                className="min-h-11 min-w-0 flex-1 truncate text-left text-[15px] hover:underline"
              >
                {a.name}
                <span className="text-ink-muted ml-2 text-[13px]">{size(a.size)}</span>
              </button>
              <button
                type="button"
                aria-label={t('offer.removeAttachment', { name: a.name })}
                onClick={() =>
                  update((o) => ({
                    ...o,
                    attachments: o.attachments.filter((x) => x.id !== a.id),
                  }))
                }
                className="press text-ink-muted hover:text-coral grid size-11 place-items-center rounded-full"
              >
                <TrashIcon className="size-5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        ref={input}
        type="file"
        accept={ACCEPTED_ATTACHMENTS}
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={async (e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = '';
          try {
            const metas = await Promise.all(files.map(storeAttachment));
            update((o) => ({ ...o, attachments: [...o.attachments, ...metas] }));
            setError(false);
          } catch {
            setError(true);
          }
        }}
      />
      <Button
        variant="tertiary"
        chevron={false}
        className="mt-2"
        onClick={() => input.current?.click()}
      >
        <PlusIcon className="size-4" />
        {t('offer.addAttachment')}
      </Button>
      {error && <p className="text-coral-ink mt-1 text-[13.5px]">{t('offer.attachmentError')}</p>}
    </div>
  );
}
